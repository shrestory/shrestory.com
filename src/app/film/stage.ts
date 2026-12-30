/**
 * Draws the pieces with WebGL 2, without a library. Every piece is a box; the graphics card moves each one from its place in one
 * shape to its place in the next. A first pass looks from the sun and finds what lies in the shade.
 */
import { COUNT, dice, NUMBERS, SHAPES, VIEWS, type Shape } from './shapes.ts';

/** A shape in the colors of its part of the page. `side` moves it out of the way of the text, `lit` is 1 in the evening. */
export type Scene = { shape: Shape; side: number; lit: number; colors: Float32Array };
export type Look = { from: Scene; to: Scene; way: number; turn: number; tilt: number };

const COLORS = 7;

const MOVE = `
layout(location=0) in vec3 corner;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 placeA;
layout(location=3) in vec4 sizeA;
layout(location=4) in vec4 turnA;
layout(location=5) in vec4 placeB;
layout(location=6) in vec4 sizeB;
layout(location=7) in vec4 turnB;
layout(location=8) in vec4 chance;
uniform float way;

vec3 turned(vec3 v, vec4 q) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }

// What is low lands first, so that everything is built from the ground up.
float progress() {
  float wait = 0.62 * (sizeB.w * 0.75 + chance.x * 0.25);
  float t = clamp((way - wait) / 0.38, 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

vec3 moved(float t, out vec3 facing) {
  vec4 q = normalize(mix(turnA, dot(turnA, turnB) < 0.0 ? -turnB : turnB, t));
  facing = turned(normal, q);
  float lift = sin(t * 3.14159265);
  // Pieces travel as if on a crane: up, across and down.
  vec3 away = vec3(chance.y - 0.5, 0.45 + chance.z, chance.w - 0.5) * vec3(3.2, 2.6, 3.2) * lift;
  return turned(corner * mix(sizeA.xyz, sizeB.xyz, t), q) + mix(placeA.xyz, placeB.xyz, t) + away;
}`;

const VERTEX = `#version 300 es
precision highp float;
${MOVE}
uniform mat4 view, sun;
uniform vec2 offset;
uniform vec3 colorsA[${COLORS}];
uniform vec3 colorsB[${COLORS}];
uniform float litA, litB;
out vec3 color;
out vec3 facing;
out vec4 shade;
out float glow;
void main() {
  float t = progress();
  vec3 at = moved(t, facing);
  int a = int(placeA.w + 0.5), b = int(placeB.w + 0.5);
  color = mix(colorsA[a], colorsB[b], t) * (0.94 + 0.12 * chance.x);
  glow = mix(a == 4 ? litA : 0.0, b == 4 ? litB : 0.0, t);
  shade = sun * vec4(at + facing * 0.045, 1.0);
  gl_Position = view * vec4(at, 1.0);
  gl_Position.xy += offset * gl_Position.w;
}`;

const LIGHT = 'const vec3 LIGHT = vec3(-0.46, 0.74, 0.49);';
/** How much of the sun reaches a point, from four soft samples. */
const SUNNY = `
uniform highp sampler2DShadow shadows;
uniform float texel;
uniform bool hasShadows;
float sunny(vec4 at) {
  if (!hasShadows) return 1.0;
  vec3 p = at.xyz / at.w * 0.5 + 0.5;
  if (any(lessThan(p.xy, vec2(0.0))) || any(greaterThan(p.xy, vec2(1.0)))) return 1.0;
  p.z -= 0.0012;
  float sum = 0.0;
  for (int i = 0; i < 4; i++) sum += texture(shadows, vec3(p.xy + (vec2(i & 1, i >> 1) - 0.5) * texel * 1.7, p.z));
  return sum * 0.25;
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec3 color;
in vec3 facing;
in vec4 shade;
in float glow;
uniform float evening;
out vec4 result;
${LIGHT}
${SUNNY}
void main() {
  vec3 n = normalize(facing);
  float direct = max(dot(n, LIGHT), 0.0) * sunny(shade);
  vec3 day = vec3(0.4 + 0.14 * n.y) + vec3(1.0, 0.97, 0.9) * direct * 0.78;
  vec3 night = vec3(0.17, 0.2, 0.25) * (1.0 + 0.4 * n.y) + vec3(0.42, 0.5, 0.62) * direct * 0.55;
  vec3 seen = color * mix(day, night, evening);
  seen = mix(seen, color * 1.25, glow);
  result = vec4(pow(min(seen, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;

/** The ground is the page itself. Only the shadow on it is drawn. */
const GROUND_VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec3 corner;
uniform mat4 view, sun;
uniform vec2 offset;
out vec4 shade;
out vec2 spot;
void main() {
  vec3 at = vec3(corner.x * 34.0, -0.19, corner.z * 34.0);
  spot = at.xz;
  shade = sun * vec4(at, 1.0);
  gl_Position = view * vec4(at, 1.0);
  gl_Position.xy += offset * gl_Position.w;
}`;
const GROUND_FRAGMENT = `#version 300 es
precision highp float;
in vec4 shade;
in vec2 spot;
out vec4 result;
${SUNNY}
void main() {
  float fade = 1.0 - smoothstep(8.0, 15.0, length(spot));
  result = vec4(0.0, 0.0, 0.0, (1.0 - sunny(shade)) * 0.24 * fade);
}`;

const SHADOW_VERTEX = `#version 300 es
precision highp float;
${MOVE}
uniform mat4 sun;
void main() {
  vec3 facing;
  gl_Position = sun * vec4(moved(progress(), facing), 1.0);
}`;
const SHADOW_FRAGMENT = `#version 300 es
precision mediump float;
void main() {}`;

/** The 36 corners of a box, each with the direction of its side. */
function boxCorners(): Float32Array {
  const all: number[] = [];
  const square = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]] as const;
  for (let axis = 0; axis < 3; axis++) {
    for (const sign of [1, -1]) {
      for (const [u, v] of square) {
        const corner = [0, 0, 0];
        const normal = [0, 0, 0];
        corner[axis] = sign / 2;
        corner[(axis + 1) % 3] = u * sign;
        corner[(axis + 2) % 3] = v;
        normal[axis] = sign;
        all.push(...corner, ...normal);
      }
    }
  }
  return new Float32Array(all);
}

type Matrix = Float32Array;
function times(a: Matrix, b: Matrix): Matrix {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) out[c * 4 + r]! += a[k * 4 + r]! * b[c * 4 + k]!;
  return out;
}
/** Turns the world so that the eye looks along the z axis, from `far` away. */
function eye(turn: number, tilt: number, x: number, y: number, far: number): Matrix {
  const [ct, st, cp, sp] = [Math.cos(turn), Math.sin(turn), Math.cos(tilt), Math.sin(tilt)];
  // Columns: where the axes x, y and z of the world go.
  const m = [ct, st * sp, -st * cp, 0, 0, cp, sp, 0, st, -ct * sp, ct * cp, 0, 0, 0, 0, 1];
  m[12] = -(m[0]! * x + m[4]! * y);
  m[13] = -(m[1]! * x + m[5]! * y);
  m[14] = -(m[2]! * x + m[6]! * y) - far;
  return new Float32Array(m);
}
const LENS = 1 / Math.tan(0.25);
const lens = (aspect: number, near: number, far: number): Matrix =>
  new Float32Array([LENS / aspect, 0, 0, 0, 0, LENS, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]);

/** What the sun sees: a square of 19 units around the lot. */
function fromSun(): Matrix {
  const [lx, ly, lz] = [-0.46, 0.74, 0.49];
  const flat = new Float32Array([1 / 9.5, 0, 0, 0, 0, 1 / 9.5, 0, 0, 0, 0, -1 / 16, 0, 0, 0, -20 / 16, 1]);
  return times(flat, eye(-Math.atan2(lx, lz), Math.asin(ly / Math.hypot(lx, ly, lz)), 0.4, 1.4, 20));
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

class Program {
  readonly program: WebGLProgram;
  private readonly places = new Map<string, WebGLUniformLocation | null>();

  constructor(
    private readonly gl: WebGL2RenderingContext,
    vertex: string,
    fragment: string,
  ) {
    this.program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
      gl.attachShader(this.program, shader);
    }
    gl.linkProgram(this.program);
    if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(this.program) ?? 'program');
  }

  use(): this {
    this.gl.useProgram(this.program);
    return this;
  }

  at(name: string): WebGLUniformLocation | null {
    if (!this.places.has(name)) this.places.set(name, this.gl.getUniformLocation(this.program, name));
    return this.places.get(name)!;
  }
}

export class Stage {
  private readonly gl: WebGL2RenderingContext;
  private readonly pieces: Program;
  private readonly ground: Program;
  private readonly shadow: Program;
  private readonly corners: WebGLVertexArrayObject;
  private readonly buffers = new Map<Shape, WebGLBuffer>();
  private readonly target: WebGLFramebuffer;
  private readonly wide: number;
  private readonly sun = fromSun();
  /** Both are lowered when the graphics card is too slow, see film.ts. */
  sharpness = 2;
  hasShadows = true;

  /** Fails when there is no WebGL 2. The page is complete without the film. */
  constructor(private readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
    if (!gl) throw new Error('WebGL 2 is missing');
    this.gl = gl;
    this.pieces = new Program(gl, VERTEX, FRAGMENT);
    this.ground = new Program(gl, GROUND_VERTEX, GROUND_FRAGMENT);
    this.shadow = new Program(gl, SHADOW_VERTEX, SHADOW_FRAGMENT);
    this.wide = Math.min(innerWidth < 900 ? 1024 : 2048, gl.getParameter(gl.MAX_TEXTURE_SIZE) as number);

    this.corners = gl.createVertexArray()!;
    gl.bindVertexArray(this.corners);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, boxCorners(), gl.STATIC_DRAW);
    for (const i of [0, 1]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12);
    }
    const roll = dice(5);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: COUNT * 4 }, roll), gl.STATIC_DRAW);
    gl.vertexAttribPointer(8, 4, gl.FLOAT, false, 0, 0);
    for (let i = 2; i <= 8; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribDivisor(i, 1);
    }

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, this.wide, this.wide);
    for (const [name, value] of [
      [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ] as const) gl.texParameteri(gl.TEXTURE_2D, name, value);
    this.target = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, gl.getParameter(gl.TEXTURE_BINDING_2D) as WebGLTexture, 0);
    gl.drawBuffers([gl.NONE]);
    gl.enable(gl.DEPTH_TEST);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  /** A shape is worked out when it is first needed: its pieces, each at a random place in the list. */
  private buffer(name: Shape): WebGLBuffer {
    const known = this.buffers.get(name);
    if (known) return known;
    const pieces = SHAPES[name]().slice(0, COUNT);
    const roll = dice(name.length + 40);
    const order = Array.from({ length: COUNT }, (_, i) => i);
    for (let i = COUNT - 1; i > 0; i--) {
      const other = Math.floor(roll() * (i + 1));
      [order[i], order[other]] = [order[other]!, order[i]!];
    }
    const top = pieces.reduce((high, piece) => Math.max(high, piece[1]), 0.1);
    const data = new Float32Array(COUNT * (NUMBERS + 1));
    order.forEach((spot, i) => {
      const isSpare = i >= pieces.length;
      const [x, y, z, color, w, h, d, ...turn] = pieces[isSpare ? (i * 31) % pieces.length : i]!;
      const size = isSpare ? 0 : 1;
      data.set([x, y, z, color, w * size, h * size, d * size, Math.max(0, y) / top, ...turn], spot * (NUMBERS + 1));
    });
    const { gl } = this;
    const buffer = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    this.buffers.set(name, buffer);
    return buffer;
  }

  /** Works out a shape before it is needed, so that scrolling does not stop for it. */
  prepare(name: Shape): void {
    this.buffer(name);
  }

  draw({ from, to, way, turn, tilt }: Look): void {
    const { gl, canvas, pieces, ground, shadow } = this;
    const sharp = Math.min(devicePixelRatio, this.sharpness);
    const [width, height] = [Math.round(canvas.clientWidth * sharp), Math.round(canvas.clientHeight * sharp)];
    if (!width || !height || gl.isContextLost()) return;
    if (canvas.width !== width || canvas.height !== height) [canvas.width, canvas.height] = [width, height];

    for (const [n, name] of [from.shape, to.shape].entries()) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer(name));
      for (const part of [0, 1, 2]) gl.vertexAttribPointer(2 + n * 3 + part, 4, gl.FLOAT, false, (NUMBERS + 1) * 4, part * 16);
    }

    const [a, b, t] = [VIEWS[from.shape], VIEWS[to.shape], ease(way)];
    const aspect = width / height;
    // On an upright screen the shape is above the text instead of beside it, as in styles.scss.
    const isUpright = matchMedia('(max-aspect-ratio: 1/1)').matches;
    const room = isUpright ? Math.max(1.25, 1.2 / aspect) : 1.13 * Math.max(1, 1.72 / aspect);
    const view = times(
      lens(aspect, 2, 120),
      eye(mix(a.turn, b.turn, t) + turn, mix(a.tilt, b.tilt, t) + tilt, mix(a.x, b.x, t), mix(a.y, b.y, t), mix(a.far, b.far, t) * room),
    );
    const offset = isUpright ? ([0, 0.5] as const) : ([mix(from.side, to.side, t), 0] as const);

    if (this.hasShadows) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.target);
      gl.viewport(0, 0, this.wide, this.wide);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      shadow.use();
      gl.uniformMatrix4fv(shadow.at('sun'), false, this.sun);
      gl.uniform1f(shadow.at('way'), way);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, COUNT);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    for (const program of [ground, pieces]) {
      program.use();
      gl.uniformMatrix4fv(program.at('view'), false, view);
      gl.uniformMatrix4fv(program.at('sun'), false, this.sun);
      gl.uniform2f(program.at('offset'), offset[0], offset[1]);
      gl.uniform1i(program.at('shadows'), 0);
      gl.uniform1f(program.at('texel'), 1 / this.wide);
      gl.uniform1i(program.at('hasShadows'), Number(this.hasShadows));
      if (program === ground) {
        if (!this.hasShadows) continue;
        // Two of the box's triangles, laid flat, are enough for the ground: its upper side.
        gl.enable(gl.BLEND);
        gl.depthMask(false);
        gl.drawArrays(gl.TRIANGLES, 12, 6);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
        continue;
      }
      gl.uniform1f(program.at('way'), way);
      gl.uniform3fv(program.at('colorsA'), from.colors);
      gl.uniform3fv(program.at('colorsB'), to.colors);
      gl.uniform1f(program.at('litA'), from.lit);
      gl.uniform1f(program.at('litB'), to.lit);
      gl.uniform1f(program.at('evening'), mix(from.lit, to.lit, t));
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, COUNT);
    }
  }

  end(): void {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
