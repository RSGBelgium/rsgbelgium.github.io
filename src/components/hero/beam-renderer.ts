/**
 * The hero card's light beams, without React: a WebGL1 fragment shader (no
 * library) ported from the BenchEval demo's mesh.js and recoloured to the
 * RSG blue card.
 *
 * Three long soft beams, bent by low-frequency noise, rotate at different
 * rates around drifting offsets, so they cross, part and cross again (a full
 * sweep takes about 40 s). They beat like a resting heart, lub-dub at 62 bpm:
 * on each beat the brightest parts of the beams turn towards the pulse pink,
 * brighten a little and widen a touch, then settle back to blue. Under the
 * hero copy the beams keep their shape but drop to a darker blue, which keeps
 * the white type readable; that shade fades out as the paper rises.
 *
 * BeamShader.tsx decides when to draw; this file only knows WebGL.
 */

/** A colour in sRGB, each channel 0..1. */
export type RGB = [number, number, number];

/** The four colours the beams are made of, from the theme tokens. */
export interface BeamPalette {
  /** The card's flat blue: the ground the beams cross. */
  card: RGB;
  /** The beams' body. */
  beam: RGB;
  /** The beams' bright cores. */
  beamLight: RGB;
  /** The heartbeat: only the brightest parts of the beams, and only on the beat. */
  pulse: RGB;
}

/**
 * The area of the hero copy in card coordinates (0..1, y up): centre and
 * radii of the soft shape under which the beams turn darker.
 */
export interface Zone {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

/** Resting heart rate of the beat. */
export const BPM = 62;

/** One beat in seconds. */
export const BEAT_PERIOD = 60 / BPM;

/** The zone used when the card holds no element marked `data-beam-zone`. */
export const DEFAULT_ZONE: Zone = { cx: 0.5, cy: 0.55, rx: 0.34, ry: 0.24 };

/**
 * Parses a colour the way the site's tokens are written: bare RGB channels
 * ("0 52 125", the format of globals.css), "#RGB", "#RRGGBB" or
 * "rgb(...)"/"rgba(...)".
 *
 * @param value - A CSS custom property's value, possibly with spaces around it
 * @returns The colour in sRGB 0..1, or null when the value is empty or not one of these formats
 */
export function parseColor(value: string): RGB | null {
  const text = value.trim();
  if (!text) return null;
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text);
  if (hex) {
    const digits =
      hex[1].length === 3
        ? hex[1]
            .split("")
            .map((d) => d + d)
            .join("")
        : hex[1];
    return [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16) / 255) as RGB;
  }
  const fn = /^rgba?\((.*)\)$/i.exec(text);
  const channels = (fn ? fn[1] : text)
    .split("/")[0]
    .split(/[\s,]+/)
    .filter(Boolean);
  if (channels.length !== 3) return null;
  const rgb = channels.map((c) => (c.endsWith("%") ? parseFloat(c) * 2.55 : parseFloat(c)));
  if (rgb.some((c) => !Number.isFinite(c) || c < 0 || c > 255)) return null;
  return rgb.map((c) => c / 255) as RGB;
}

/** sRGB 0..1 from "#RRGGBB". */
function hex(value: string): RGB {
  return parseColor(value) as RGB;
}

/** The Direction C colours, used until the theme defines its tokens. */
export const FALLBACK_PALETTE: BeamPalette = {
  card: hex("#00347D"),
  beam: hex("#4F86E0"),
  beamLight: hex("#BBD3FF"),
  pulse: hex("#E385EC"),
};

/** Token names per colour, in the order they are tried. */
const TOKENS: Record<keyof BeamPalette, string[]> = {
  card: ["--color-card", "--card"],
  beam: ["--color-beam", "--beam"],
  beamLight: ["--color-beam-light", "--beam-light"],
  pulse: ["--color-pulse", "--pulse"],
};

/**
 * Reads the beam colours from the theme's CSS custom properties.
 *
 * @param style - Computed style of an element that sees the tokens, e.g. `<html>`
 * @returns Each colour from its token, or from {@link FALLBACK_PALETTE} when the token is missing
 */
export function readPalette(style: Pick<CSSStyleDeclaration, "getPropertyValue">): BeamPalette {
  const palette = { ...FALLBACK_PALETTE };
  for (const key of Object.keys(TOKENS) as (keyof BeamPalette)[]) {
    for (const name of TOKENS[key]) {
      const colour = parseColor(style.getPropertyValue(name));
      if (colour) {
        palette[key] = colour;
        break;
      }
    }
  }
  return palette;
}

/**
 * The heartbeat envelope: a strong beat and a weaker one 30% of a period
 * later (lub-dub), each rising fast and decaying slowly.
 *
 * @param t - Time in seconds
 * @returns 0 (at rest) to 1 (the peak of the first beat)
 */
export function heartbeat(t: number): number {
  const phase = ((t % BEAT_PERIOD) + BEAT_PERIOD) % BEAT_PERIOD;
  const pulse = (at: number, amp: number, rise: number, tau: number) => {
    const x = phase - at;
    if (x < 0) return 0;
    if (x < rise) return amp * (x / rise);
    return amp * Math.exp(-(x - rise) / tau);
  };
  return Math.min(1, pulse(0, 1, 0.05, 0.22) + pulse(BEAT_PERIOD * 0.3, 0.55, 0.04, 0.18));
}

const VERTEX_SHADER = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_res;      // backing store size in px
uniform float u_t;       // seconds
uniform float u_beat;    // heartbeat envelope, 0..1
uniform vec4 u_zone;     // the copy's zone: centre xy, radii zw (card uv, y up)
uniform float u_zk;      // how much the zone applies (fades out as the paper rises)
uniform vec3 u_top, u_card, u_floor, u_beam, u_light, u_peak, u_pulse;   // linear RGB

float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y);
}
float fbm(vec2 p){ float v=0., a=.5; mat2 m=mat2(1.6,1.2,-1.2,1.6); for(int i=0;i<3;i++){ v+=a*noise(p); p=m*p; a*=.5; } return v; }

// one beam: a soft band at angle ang, offset off from the centre, bent along its length by
// low-frequency noise, its brightness varying along it so it reads as a lobe, not a bar
float beam(vec2 p, float ang, float off, float w, float seed, float t){
  vec2 n = vec2(cos(ang), sin(ang));
  vec2 a = vec2(-n.y, n.x);
  float along = dot(p, a), across = dot(p, n) - off;
  across += (fbm(vec2(along * .7 + seed, t * .06 + seed)) - .5) * .5;
  float d = across / w;
  float core = exp(-d * d * 2.2);
  float halo = exp(-d * d * .35);
  float len = .55 + .45 * fbm(vec2(along * .5 + seed * 3., t * .05));
  return (core * .8 + halo * .45) * len;
}
vec3 srgb(vec3 c){ return pow(max(c,0.), vec3(1./2.2)); }

void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = (uv - .5) * vec2(u_res.x / u_res.y, 1.);
  float t = u_t;
  float w0 = 1.0 + .06 * u_beat * 2.5;

  // three beams turning at different rates around drifting offsets
  float om = 6.2831853 / 40.;
  float b1 = beam(p, t * om + .6,           .12 * sin(t * .05),        .19 * w0, 0.0, t);
  float b2 = beam(p, -t * om * .62 + 2.1,   .22 * sin(t * .037 + 2.),  .16 * w0, 4.7, t);
  float b3 = beam(p, t * om * .41 + 3.9,    .30 * cos(t * .043 + 1.),  .27 * w0, 9.1, t);
  float f = b1 + b2 + .7 * b3;

  // the card's blue, darkest at the top so the nav and the headline keep their floor
  float top = smoothstep(.30, 1.0, uv.y);
  vec3 ground = mix(u_floor, u_top, top);
  ground = mix(ground, u_card, .35);

  // the copy's zone: a soft superellipse over the headline and the intro, no edge to see
  vec2 dz = (uv - u_zone.xy) / u_zone.zw; dz *= dz;
  float zone = (1. - smoothstep(.12, 1.45, dot(dz, dz))) * u_zk;

  float gain = 1. + .25 * u_beat;
  float lift = f * (1. - top * .55);
  vec3 col = mix(ground, u_beam, smoothstep(0., 1.0, lift * .8));
  col = mix(col, u_light, smoothstep(.7, 1.7, lift) * min(gain, 1.3));
  col = mix(col, u_peak, smoothstep(1.35, 2.05, lift) * .45 * gain);
  // the heartbeat: the brightest cores of the beams take a tint of the pulse pink, then let it go
  col = mix(col, u_pulse, smoothstep(1.05, 1.9, lift) * u_beat * .34);
  vec3 dim = mix(ground, mix(u_card, u_beam, .40), smoothstep(0., 1.0, lift * .8));
  col = mix(col, dim, zone);
  col *= 1. + .04 * u_beat;

  gl_FragColor = vec4(srgb(col), 1.);
}`;

/** Draws the beams on one canvas. */
export interface BeamRenderer {
  /** Sets the canvas's backing store size in pixels (this clears it: draw again). */
  setSize(width: number, height: number): void;
  setZone(zone: Zone): void;
  /** 1: the copy's zone is fully shaded; 0: no shade. */
  setZoneStrength(strength: number): void;
  setPalette(palette: BeamPalette): void;
  /**
   * Draws one frame.
   *
   * @param t - Time in seconds
   * @param beat - The heartbeat envelope at that time, 0..1
   */
  draw(t: number, beat: number): void;
  /** Frees the GPU resources. The renderer can't draw after this. */
  dispose(): void;
}

const toLinear = (c: RGB): RGB => c.map((v) => Math.pow(v, 2.2)) as RGB;
const mixRGB = (a: RGB, b: RGB, k: number): RGB => a.map((v, i) => v + (b[i] - v) * k) as RGB;
const WHITE: RGB = [1, 1, 1];

/**
 * Creates the renderer, or returns null when the browser has no WebGL or
 * the shader doesn't compile, in which case the card keeps its CSS ground.
 *
 * The context is created with `alpha: true` on purpose, although the shader
 * writes opaque pixels: Firefox moves an opaque WebGL canvas onto its own
 * compositor layer, which ignores the card's rounded clip, so the corners
 * went square in the BenchEval demo. A non-opaque canvas stays clipped.
 */
export function createBeamRenderer(canvas: HTMLCanvasElement): BeamRenderer | null {
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: "low-power",
    });
  } catch {
    gl = null;
  }
  if (!gl) return null;
  const context = gl;

  const compile = (type: number, source: string) => {
    const shader = context.createShader(type);
    if (!shader) return null;
    context.shaderSource(shader, source);
    context.compileShader(shader);
    if (!context.getShaderParameter(shader, context.COMPILE_STATUS)) {
      context.deleteShader(shader);
      return null;
    }
    return shader;
  };
  const vs = compile(context.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compile(context.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = context.createProgram();
  if (!vs || !fs || !program) return null;
  context.attachShader(program, vs);
  context.attachShader(program, fs);
  context.linkProgram(program);
  if (!context.getProgramParameter(program, context.LINK_STATUS)) return null;
  context.useProgram(program);

  // one triangle that covers the whole viewport
  const buffer = context.createBuffer();
  context.bindBuffer(context.ARRAY_BUFFER, buffer);
  context.bufferData(
    context.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    context.STATIC_DRAW,
  );
  const position = context.getAttribLocation(program, "a");
  context.enableVertexAttribArray(position);
  context.vertexAttribPointer(position, 2, context.FLOAT, false, 0, 0);

  const uniform = (name: string) => context.getUniformLocation(program, name);
  const u = {
    res: uniform("u_res"),
    t: uniform("u_t"),
    beat: uniform("u_beat"),
    zone: uniform("u_zone"),
    zk: uniform("u_zk"),
    top: uniform("u_top"),
    card: uniform("u_card"),
    floor: uniform("u_floor"),
    beam: uniform("u_beam"),
    light: uniform("u_light"),
    peak: uniform("u_peak"),
    pulse: uniform("u_pulse"),
  };

  const setPalette = (palette: BeamPalette) => {
    const card = toLinear(palette.card);
    const beam = toLinear(palette.beam);
    const light = toLinear(palette.beamLight);
    context.uniform3fv(
      u.top,
      card.map((v) => v * 0.5),
    );
    context.uniform3fv(u.card, card);
    context.uniform3fv(u.floor, mixRGB(card, beam, 0.08));
    context.uniform3fv(u.beam, mixRGB(card, beam, 0.85));
    context.uniform3fv(u.light, light);
    context.uniform3fv(u.peak, mixRGB(light, WHITE, 0.25));
    context.uniform3fv(u.pulse, toLinear(palette.pulse));
  };

  setPalette(FALLBACK_PALETTE);
  context.uniform4f(u.zone, DEFAULT_ZONE.cx, DEFAULT_ZONE.cy, DEFAULT_ZONE.rx, DEFAULT_ZONE.ry);
  context.uniform1f(u.zk, 1);

  return {
    setSize(width, height) {
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      context.viewport(0, 0, width, height);
      context.uniform2f(u.res, width, height);
    },
    setZone(zone) {
      context.uniform4f(u.zone, zone.cx, zone.cy, zone.rx, zone.ry);
    },
    setZoneStrength(strength) {
      context.uniform1f(u.zk, strength);
    },
    setPalette,
    draw(t, beat) {
      context.uniform1f(u.t, t);
      context.uniform1f(u.beat, beat);
      context.drawArrays(context.TRIANGLES, 0, 3);
    },
    dispose() {
      context.deleteBuffer(buffer);
      context.deleteProgram(program);
      context.deleteShader(vs);
      context.deleteShader(fs);
      context.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
