/**
 * A protein-DNA structure drawn live as halftone dots, without React: two
 * WebGL1 passes (no library).
 *
 * 1. Light: the structure's cartoon (spheres along the protein's backbone and
 *    the DNA's, from pdx1-dna-structure.json) is drawn as shaded sphere
 *    sprites, back to front, into a small offscreen buffer: per pixel, how
 *    much light each part (protein, recognition helix, DNA) catches.
 * 2. Dots: a square screen over the canvas. Each cell reads the light at its
 *    centre and draws one dot whose area follows it, in the colour of the
 *    part that covers the cell.
 *
 * MoleculeShader.tsx turns the structure and makes the dots swell on the
 * heartbeat; this file only knows WebGL.
 */

import { type RGB } from "./beam-renderer";

/** The structure as the data file stores it. */
export interface MoleculeData {
  /** x, y, z, radius (tenths of an angstrom; x right, y up, z towards the viewer), class (1-3), per sphere. */
  spheres: number[];
}

/** One ink per part of the structure. */
export interface MoleculeInks {
  protein: RGB;
  helix: RGB;
  dna: RGB;
}

export interface MoleculeRenderer {
  /**
   * Sizes the canvas's backing store.
   *
   * @param width - In device pixels
   * @param height - In device pixels
   * @param pitch - The dot screen's cell size, in device pixels
   */
  setSize(width: number, height: number, pitch: number): void;
  setInks(inks: MoleculeInks): void;
  /**
   * Draws one frame.
   *
   * @param turn - Rotation about the vertical axis, in radians
   * @param swell - How much bigger the dots are than at rest (0 = at rest)
   */
  draw(turn: number, swell: number): void;
  dispose(): void;
}

/** The light comes from the upper left, in front. */
const LIGHT = [-0.45, 0.55, 0.7];

const SPHERE_VS = `
attribute vec3 a_pos;     // x, y in angstrom after the turn, z for the depth fade
attribute vec2 a_rc;      // radius in angstrom, class 1..3
uniform float u_scale;    // clip-space units per angstrom
uniform float u_texels;   // buffer texels per angstrom
uniform vec2 u_aspect;    // x and y scale to keep angstroms square
uniform vec2 u_depth;     // nearest and farthest z
varying float v_class;
varying float v_fog;
void main() {
  gl_Position = vec4(a_pos.xy * u_scale * u_aspect, 0.0, 1.0);
  gl_PointSize = 2.0 * a_rc.x * u_texels;
  v_class = a_rc.y;
  v_fog = clamp((a_pos.z - u_depth.y) / max(u_depth.x - u_depth.y, 1.0), 0.0, 1.0);
}`;

const SPHERE_FS = `
precision mediump float;
uniform vec3 u_light;
varying float v_class;
varying float v_fog;
void main() {
  vec2 d = gl_PointCoord * 2.0 - 1.0;
  d.y = -d.y;
  float d2 = dot(d, d);
  if (d2 > 1.0) discard;
  vec3 n = vec3(d, sqrt(1.0 - d2));
  float lit = 0.25 + 0.75 * max(dot(n, u_light), 0.0);
  lit *= 1.0 - 0.35 * pow(1.0 - n.z, 3.0);   // a darker rim keeps each tube's edge
  lit *= 0.62 + 0.38 * v_fog;                 // the far side fades
  vec3 part = vec3(step(abs(v_class - 1.0), 0.5), step(abs(v_class - 2.0), 0.5), step(abs(v_class - 3.0), 0.5));
  gl_FragColor = vec4(part * lit, 1.0);
}`;

const DOTS_VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

const DOTS_FS = `
precision mediump float;
uniform sampler2D u_light;
uniform vec2 u_res;       // canvas size in device pixels
uniform float u_pitch;    // cell size in device pixels
uniform float u_swell;
uniform vec3 u_protein, u_helix, u_dna;
void main() {
  vec2 p = gl_FragCoord.xy;
  vec2 cell = floor(p / u_pitch);
  vec2 centre = (cell + 0.5) * u_pitch;
  vec4 s = texture2D(u_light, centre / u_res);
  float cover = s.a;
  if (cover < 0.08) discard;
  float lit = (s.r + s.g + s.b) / cover;
  float value = (0.45 + 0.55 * pow(clamp((lit - 0.1) / 0.9, 0.0, 1.0), 1.15)) * cover;
  float r = 0.5 * u_pitch * sqrt(value) * 1.16 * (1.0 + u_swell);
  float alpha = clamp(r - length(p - centre) + 0.5, 0.0, 1.0);
  if (r < 0.35 || alpha <= 0.0) discard;
  vec3 ink = s.g >= s.r && s.g >= s.b ? u_helix : (s.b > s.r ? u_dna : u_protein);
  gl_FragColor = vec4(ink * alpha, alpha);
}`;

/**
 * Creates the renderer, or returns null when the browser has no WebGL or a
 * shader doesn't compile (the page then keeps the still picture).
 *
 * @param maxTurn - The largest turn that will be drawn, in radians: the structure is sized to fit the frame up to it
 */
export function createMoleculeRenderer(
  canvas: HTMLCanvasElement,
  data: MoleculeData,
  maxTurn = 0,
): MoleculeRenderer | null {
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
  const g = gl;

  const program = (vsSource: string, fsSource: string) => {
    const shader = (type: number, source: string) => {
      const s = g.createShader(type);
      if (!s) return null;
      g.shaderSource(s, source);
      g.compileShader(s);
      return g.getShaderParameter(s, g.COMPILE_STATUS) ? s : null;
    };
    const vs = shader(g.VERTEX_SHADER, vsSource);
    const fs = shader(g.FRAGMENT_SHADER, fsSource);
    const p = g.createProgram();
    if (!vs || !fs || !p) return null;
    g.attachShader(p, vs);
    g.attachShader(p, fs);
    g.linkProgram(p);
    return g.getProgramParameter(p, g.LINK_STATUS) ? p : null;
  };
  const spheresProgram = program(SPHERE_VS, SPHERE_FS);
  const dotsProgram = program(DOTS_VS, DOTS_FS);
  if (!spheresProgram || !dotsProgram) return null;

  // the spheres, in angstrom
  const count = Math.floor(data.spheres.length / 5);
  const base = new Float32Array(count * 5);
  for (let i = 0; i < count * 5; i++) base[i] = data.spheres[i] / (i % 5 === 4 ? 1 : 10);
  // the widest the structure gets sideways at any turn up to maxTurn, and its height
  let reach = 0;
  let height = 0;
  for (let step = 0; step <= 8; step++) {
    const a = -maxTurn + (2 * maxTurn * step) / 8;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    for (let i = 0; i < count; i++) {
      const r = base[i * 5 + 3];
      reach = Math.max(reach, Math.abs(base[i * 5] * c + base[i * 5 + 2] * s) + r);
    }
  }
  for (let i = 0; i < count; i++)
    height = Math.max(height, Math.abs(base[i * 5 + 1]) + base[i * 5 + 3]);
  const order = Array.from({ length: count }, (_, i) => i);
  const turned = new Float32Array(count * 3);
  const vertices = new Float32Array(count * 5);

  const sphereBuffer = g.createBuffer();
  const sphereLoc = {
    pos: g.getAttribLocation(spheresProgram, "a_pos"),
    rc: g.getAttribLocation(spheresProgram, "a_rc"),
    scale: g.getUniformLocation(spheresProgram, "u_scale"),
    texels: g.getUniformLocation(spheresProgram, "u_texels"),
    aspect: g.getUniformLocation(spheresProgram, "u_aspect"),
    depth: g.getUniformLocation(spheresProgram, "u_depth"),
    light: g.getUniformLocation(spheresProgram, "u_light"),
  };

  const quadBuffer = g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER, quadBuffer);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const dotsLoc = {
    a: g.getAttribLocation(dotsProgram, "a"),
    light: g.getUniformLocation(dotsProgram, "u_light"),
    res: g.getUniformLocation(dotsProgram, "u_res"),
    pitch: g.getUniformLocation(dotsProgram, "u_pitch"),
    swell: g.getUniformLocation(dotsProgram, "u_swell"),
    protein: g.getUniformLocation(dotsProgram, "u_protein"),
    helix: g.getUniformLocation(dotsProgram, "u_helix"),
    dna: g.getUniformLocation(dotsProgram, "u_dna"),
  };

  // the light buffer: two texels per dot cell each way, read with linear filtering
  const texture = g.createTexture();
  const framebuffer = g.createFramebuffer();
  let bufferWidth = 0;
  let bufferHeight = 0;
  let width = 0;
  let heightPx = 0;
  let pitch = 4;
  let inks: MoleculeInks = { protein: [1, 1, 1], helix: [1, 1, 0], dna: [1, 0, 0] };

  const setSize = (w: number, h: number, cellPx: number) => {
    width = w;
    heightPx = h;
    pitch = cellPx;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    bufferWidth = Math.max(2, Math.round((w / cellPx) * 2));
    bufferHeight = Math.max(2, Math.round((h / cellPx) * 2));
    g.bindTexture(g.TEXTURE_2D, texture);
    g.texImage2D(
      g.TEXTURE_2D,
      0,
      g.RGBA,
      bufferWidth,
      bufferHeight,
      0,
      g.RGBA,
      g.UNSIGNED_BYTE,
      null,
    );
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.bindFramebuffer(g.FRAMEBUFFER, framebuffer);
    g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, texture, 0);
    g.bindFramebuffer(g.FRAMEBUFFER, null);
  };

  const draw = (turn: number, swell: number) => {
    if (!width || !heightPx) return;
    // turn the structure about the vertical axis, then sort it back to front
    const c = Math.cos(turn);
    const s = Math.sin(turn);
    let near = -Infinity;
    let far = Infinity;
    for (let i = 0; i < count; i++) {
      const x = base[i * 5];
      const z = base[i * 5 + 2];
      turned[i * 3] = x * c + z * s;
      turned[i * 3 + 1] = base[i * 5 + 1];
      turned[i * 3 + 2] = -x * s + z * c;
      near = Math.max(near, turned[i * 3 + 2]);
      far = Math.min(far, turned[i * 3 + 2]);
    }
    order.sort((a, b) => turned[a * 3 + 2] - turned[b * 3 + 2]);
    for (let k = 0; k < count; k++) {
      const i = order[k];
      vertices[k * 5] = turned[i * 3];
      vertices[k * 5 + 1] = turned[i * 3 + 1];
      vertices[k * 5 + 2] = turned[i * 3 + 2];
      vertices[k * 5 + 3] = base[i * 5 + 3];
      vertices[k * 5 + 4] = base[i * 5 + 4];
    }

    // clip units per angstrom along x, so that the widest reach at any turn fits across the
    // frame and the height fits down it, with a margin; y is scaled to keep angstroms square
    const scale = Math.min(0.94 / reach, (0.94 * heightPx) / (height * width));
    const aspect = [1, width / heightPx];

    // pass 1: the light buffer
    g.bindFramebuffer(g.FRAMEBUFFER, framebuffer);
    g.viewport(0, 0, bufferWidth, bufferHeight);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT);
    g.disable(g.BLEND);
    g.useProgram(spheresProgram);
    g.bindBuffer(g.ARRAY_BUFFER, sphereBuffer);
    g.bufferData(g.ARRAY_BUFFER, vertices, g.DYNAMIC_DRAW);
    g.enableVertexAttribArray(sphereLoc.pos);
    g.vertexAttribPointer(sphereLoc.pos, 3, g.FLOAT, false, 20, 0);
    g.enableVertexAttribArray(sphereLoc.rc);
    g.vertexAttribPointer(sphereLoc.rc, 2, g.FLOAT, false, 20, 12);
    g.uniform1f(sphereLoc.scale, scale);
    g.uniform1f(sphereLoc.texels, (scale * bufferWidth) / 2);
    g.uniform2f(sphereLoc.aspect, aspect[0], aspect[1]);
    g.uniform2f(sphereLoc.depth, near, far);
    const l = Math.hypot(LIGHT[0], LIGHT[1], LIGHT[2]);
    g.uniform3f(sphereLoc.light, LIGHT[0] / l, LIGHT[1] / l, LIGHT[2] / l);
    g.drawArrays(g.POINTS, 0, count);
    g.disableVertexAttribArray(sphereLoc.pos);
    g.disableVertexAttribArray(sphereLoc.rc);

    // pass 2: the dots
    g.bindFramebuffer(g.FRAMEBUFFER, null);
    g.viewport(0, 0, width, heightPx);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT);
    g.useProgram(dotsProgram);
    g.bindBuffer(g.ARRAY_BUFFER, quadBuffer);
    g.enableVertexAttribArray(dotsLoc.a);
    g.vertexAttribPointer(dotsLoc.a, 2, g.FLOAT, false, 0, 0);
    g.activeTexture(g.TEXTURE0);
    g.bindTexture(g.TEXTURE_2D, texture);
    g.uniform1i(dotsLoc.light, 0);
    g.uniform2f(dotsLoc.res, width, heightPx);
    g.uniform1f(dotsLoc.pitch, pitch);
    g.uniform1f(dotsLoc.swell, swell);
    g.uniform3fv(dotsLoc.protein, inks.protein);
    g.uniform3fv(dotsLoc.helix, inks.helix);
    g.uniform3fv(dotsLoc.dna, inks.dna);
    g.drawArrays(g.TRIANGLES, 0, 3);
    g.disableVertexAttribArray(dotsLoc.a);
  };

  return {
    setSize,
    setInks(next) {
      inks = next;
    },
    draw,
    dispose() {
      g.deleteBuffer(sphereBuffer);
      g.deleteBuffer(quadBuffer);
      g.deleteTexture(texture);
      g.deleteFramebuffer(framebuffer);
      g.deleteProgram(spheresProgram);
      g.deleteProgram(dotsProgram);
      g.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
