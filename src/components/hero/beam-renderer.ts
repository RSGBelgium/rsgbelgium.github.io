/**
 * The hero card's light beams, without React: a WebGL1 fragment shader (no
 * library) in the colours of the RSG blue card.
 *
 * Three long soft beams, bent by low-frequency noise, rotate at different
 * rates around drifting offsets, so they cross, part and cross again (a full
 * sweep takes about 40 s). The heartbeat lives in the molecule's dots, not
 * here: the beams only drift. Under the hero copy they keep their shape but
 * drop to a darker blue, which keeps the white type readable.
 *
 * BeamShader.tsx decides when to draw; this file only knows WebGL.
 */

/** A colour in sRGB, each channel 0..1. */
export type RGB = [number, number, number];

/** The colours the beams are made of, from the theme tokens. */
export interface BeamPalette {
  /** The card's flat blue: the ground the beams cross. */
  card: RGB;
  /** The beams' body. */
  beam: RGB;
  /** The beams' bright cores. */
  beamLight: RGB;
  /** The hero ground's three bands, left to right: the flag's black, yellow and red, as pale tints. */
  flag: [RGB, RGB, RGB];
}

/**
 * The area of the hero copy in canvas coordinates (0..1, y up): centre and
 * radii of the soft shape under which the beams turn darker.
 */
export interface Zone {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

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

/**
 * Reads one colour from the first of `names` that holds a valid colour.
 *
 * @param style - Computed style of an element that sees the tokens, e.g. `<html>`
 * @param names - Custom property names, tried in order
 * @param fallback - Used when none of them is set
 */
export function readColor(
  style: Pick<CSSStyleDeclaration, "getPropertyValue">,
  names: string[],
  fallback: RGB,
): RGB {
  for (const name of names) {
    const colour = parseColor(style.getPropertyValue(name));
    if (colour) return colour;
  }
  return fallback;
}

/** sRGB 0..1 from "#RRGGBB". */
export function hex(value: string): RGB {
  return parseColor(value) as RGB;
}

/** The tokens' colours, used when the theme's custom properties can't be read. */
export const FALLBACK_PALETTE: BeamPalette = {
  card: hex("#00347D"),
  beam: hex("#868686"),
  beamLight: hex("#D1D1D1"),
  flag: [hex("#B3B3B3"), hex("#FFF1C2"), hex("#FBDCD8")],
};

/**
 * Reads the beam colours from the theme's CSS custom properties: the
 * site's `--color-*` tokens first, then the short names.
 */
export function readPalette(style: Pick<CSSStyleDeclaration, "getPropertyValue">): BeamPalette {
  return {
    card: readColor(style, ["--color-card", "--card"], FALLBACK_PALETTE.card),
    beam: readColor(style, ["--color-beam", "--beam"], FALLBACK_PALETTE.beam),
    beamLight: readColor(style, ["--color-beam-light", "--beam-light"], FALLBACK_PALETTE.beamLight),
    flag: [
      readColor(style, ["--color-flag-black"], FALLBACK_PALETTE.flag[0]),
      readColor(style, ["--color-flag-yellow"], FALLBACK_PALETTE.flag[1]),
      readColor(style, ["--color-flag-red"], FALLBACK_PALETTE.flag[2]),
    ],
  };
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
uniform vec4 u_zone;     // the copy's zone: centre xy, radii zw (canvas uv, y up)
uniform vec3 u_flag0, u_flag1, u_flag2, u_beam, u_light;   // linear RGB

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

  // three beams turning at different rates around drifting offsets
  float om = 6.2831853 / 40.;
  float b1 = beam(p, t * om + .6,           .12 * sin(t * .05),        .19, 0.0, t);
  float b2 = beam(p, -t * om * .62 + 2.1,   .22 * sin(t * .037 + 2.),  .16, 4.7, t);
  float b3 = beam(p, t * om * .41 + 3.9,    .30 * cos(t * .043 + 1.),  .27, 9.1, t);
  float f = b1 + b2 + .7 * b3;

  // the flag's three bands, their edges rippling slowly
  float x = uv.x + (fbm(vec2(uv.y * 1.6, t * .04)) - .5) * .07;
  vec3 ground = mix(u_flag0, u_flag1, smoothstep(.24, .42, x));
  ground = mix(ground, u_flag2, smoothstep(.6, .78, x));

  // the copy's zone: a soft superellipse over the headline and the intro, no edge to see
  vec2 dz = (uv - u_zone.xy) / u_zone.zw; dz *= dz;
  float zone = 1. - smoothstep(.12, 1.45, dot(dz, dz));

  vec3 col = mix(ground, u_beam, smoothstep(0., 1.0, f * .72) * .4);
  col = mix(col, u_light, smoothstep(.9, 1.9, f) * .45);
  col = mix(col, ground, zone * .7);

  gl_FragColor = vec4(srgb(col), 1.);
}`;

/** Draws the beams on one canvas. */
export interface BeamRenderer {
  /** Sets the canvas's backing store size in pixels (this clears it: draw again). */
  setSize(width: number, height: number): void;
  setZone(zone: Zone): void;
  setPalette(palette: BeamPalette): void;
  /**
   * Draws one frame.
   *
   * @param t - Time in seconds
   */
  draw(t: number): void;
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
 * writes opaque pixels: Firefox can move an opaque WebGL canvas onto its own
 * compositor layer, which ignores the card's rounded clip and squares the
 * corners. A non-opaque canvas stays in the normal paint path, clipped.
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
    zone: uniform("u_zone"),
    flag0: uniform("u_flag0"),
    flag1: uniform("u_flag1"),
    flag2: uniform("u_flag2"),
    beam: uniform("u_beam"),
    light: uniform("u_light"),
  };

  const setPalette = (palette: BeamPalette) => {
    const light = toLinear(palette.beamLight);
    context.uniform3fv(u.flag0, toLinear(palette.flag[0]));
    context.uniform3fv(u.flag1, toLinear(palette.flag[1]));
    context.uniform3fv(u.flag2, toLinear(palette.flag[2]));
    context.uniform3fv(u.beam, light);
    context.uniform3fv(u.light, mixRGB(light, WHITE, 0.6));
  };

  setPalette(FALLBACK_PALETTE);
  context.uniform4f(u.zone, DEFAULT_ZONE.cx, DEFAULT_ZONE.cy, DEFAULT_ZONE.rx, DEFAULT_ZONE.ry);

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
    setPalette,
    draw(t) {
      context.uniform1f(u.t, t);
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
