// Removes the flat teal studio background of the kings' dance clips in real time.
const background = [15 / 255, 59 / 255, 54 / 255] as const
const keyLow = 0.11
const keyHigh = 0.235
const edgeFade = 0.02
const strayFeather = 14

export type StrayBox = [number, number, number, number]
const noStray: StrayBox = [-9999, -9999, -9998, -9998]

const vertexSource = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`

const fragmentSource = `
precision mediump float;
uniform sampler2D u_frame;
uniform vec3 u_bg;
uniform vec4 u_strays[2];
uniform vec2 u_size;
uniform float u_strayMask;
varying vec2 v_uv;
float inside(vec2 p, vec4 r) {
  vec2 lo = smoothstep(r.xy - ${strayFeather}.0, r.xy, p);
  vec2 hi = 1.0 - smoothstep(r.zw, r.zw + ${strayFeather}.0, p);
  return lo.x * lo.y * hi.x * hi.y;
}
void main() {
  vec3 c = texture2D(u_frame, v_uv).rgb;
  float a = smoothstep(${keyLow}, ${keyHigh}, distance(c, u_bg));
  a *= clamp(min(v_uv.x, 1.0 - v_uv.x) / ${edgeFade}, 0.0, 1.0);
  vec2 px = vec2(v_uv.x, 1.0 - v_uv.y) * u_size;
  a *= 1.0 - u_strayMask * max(inside(px, u_strays[0]), inside(px, u_strays[1]));
  vec3 col = clamp((c - (1.0 - a) * u_bg) / max(a, 0.01), 0.0, 1.0);
  gl_FragColor = vec4(col * a, a);
}`

export interface ChromaKeyRenderer {
  /** strayMask 0..1 fades out the configured stray boxes. */
  draw(video: HTMLVideoElement, strayMask: number): void
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null
}

function createWebGLRenderer(canvas: HTMLCanvasElement, strays: StrayBox[]): ChromaKeyRenderer | null {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false })
  if (!gl) return null
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource)
  const program = gl.createProgram()
  if (!vertex || !fragment || !program) return null
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'a_pos')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
  gl.uniform3f(gl.getUniformLocation(program, 'u_bg'), ...background)
  gl.uniform2f(gl.getUniformLocation(program, 'u_size'), canvas.width, canvas.height)
  gl.uniform4fv(
    gl.getUniformLocation(program, 'u_strays'),
    new Float32Array([...(strays[0] ?? noStray), ...(strays[1] ?? noStray)]),
  )
  const strayMaskLocation = gl.getUniformLocation(program, 'u_strayMask')

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.viewport(0, 0, canvas.width, canvas.height)
  gl.clearColor(0, 0, 0, 0)

  return {
    draw(video, strayMask) {
      gl.uniform1f(strayMaskLocation, strayMask)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    },
  }
}

function smoothstep(x: number) {
  const t = Math.min(1, Math.max(0, (x - keyLow) / (keyHigh - keyLow)))
  return t * t * (3 - 2 * t)
}

function create2DRenderer(canvas: HTMLCanvasElement, strays: StrayBox[]): ChromaKeyRenderer | null {
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return null
  const { width, height } = canvas
  const fade = new Float32Array(width)
  for (let x = 0; x < width; x += 1) {
    const u = (x + 0.5) / width
    fade[x] = Math.min(1, Math.min(u, 1 - u) / edgeFade)
  }
  const [br, bg, bb] = background
  return {
    draw(video, strayMask) {
      context.drawImage(video, 0, 0, width, height)
      const frame = context.getImageData(0, 0, width, height)
      const data = frame.data
      const hidden = strayMask > 0.5 ? strays : []
      for (let i = 0, p = 0; i < data.length; i += 4, p += 1) {
        const r = data[i] / 255
        const g = data[i + 1] / 255
        const b = data[i + 2] / 255
        const x = p % width
        const y = (p - x) / width
        const stray = hidden.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1)
        const a = stray ? 0 : smoothstep(Math.hypot(r - br, g - bg, b - bb)) * fade[x]
        const k = 1 / Math.max(a, 0.01)
        data[i] = Math.min(1, Math.max(0, (r - (1 - a) * br) * k)) * 255
        data[i + 1] = Math.min(1, Math.max(0, (g - (1 - a) * bg) * k)) * 255
        data[i + 2] = Math.min(1, Math.max(0, (b - (1 - a) * bb) * k)) * 255
        data[i + 3] = a * 255
      }
      context.putImageData(frame, 0, 0)
    },
  }
}

export function createChromaKeyRenderer(
  canvas: HTMLCanvasElement,
  strays: StrayBox[] = [],
): ChromaKeyRenderer | null {
  try {
    return createWebGLRenderer(canvas, strays) ?? create2DRenderer(canvas, strays)
  } catch {
    return null
  }
}
