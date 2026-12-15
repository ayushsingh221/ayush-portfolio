import { BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, Float32BufferAttribute, MathUtils, RepeatWrapping, SphereGeometry, SRGBColorSpace, Vector3 } from 'three'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

/**
 * Procedural sculpting for the stylised 3D character: the head shape, hair clumps,
 * tapered tubes (brows, mouth, strings) and the painted eye texture.
 * Head-local space: origin at the skull centre, +z towards the viewer, 1 unit ≈ face width.
 */
export const HEAD = { x: .6, y: .69, z: .6 }

function widths(y: number, z: number): [number, number] {
  let wx = HEAD.x, wz = HEAD.z
  if (y < 0) { const k = Math.pow(-y, 2.5); wx *= 1 - .24 * k; wz *= 1 - .1 * k } // tapered jaw and chin
  else wx *= 1 - .06 * y * y
  const cheek = Math.exp(-(((y + .4) / .28) ** 2)) * Math.max(0, z) // full, round cheeks
  wx *= 1 + .07 * cheek; wz *= 1 + .04 * cheek
  if (z < 0) wz *= .94
  return [wx, wz]
}

/** Unit-sphere direction → point on the sculpted skull. */
export function sculpt(x: number, y: number, z: number, out = new Vector3()) {
  const [wx, wz] = widths(y, z)
  return out.set(x * wx, y * HEAD.y, z * wz)
}

/** Depth of the face surface at (x, y) in head-local units; used to seat features on the skin. */
export function faceZ(x: number, y: number) {
  const uy = MathUtils.clamp(y / HEAD.y, -.999, .999)
  let uz = Math.sqrt(1 - uy * uy), w = widths(uy, uz)
  for (let i = 0; i < 5; i++) {
    const ux = x / w[0]
    uz = Math.sqrt(Math.max(0, 1 - ux * ux - uy * uy))
    w = widths(uy, uz)
  }
  return uz * w[1]
}

function smoothed(g: BufferGeometry) {
  g.deleteAttribute('uv')
  g.deleteAttribute('normal')
  const m = mergeVertices(g, 1e-5)
  m.computeVertexNormals()
  return m
}

/** The head, with cheek blush and an optional light stubble shadow (jaw, chin, upper lip) baked into vertex colours. */
export function headGeometry(skin: string, blush: string, stubble?: string) {
  const g = new SphereGeometry(1, 128, 96)
  const p = g.attributes.position, v = new Vector3(), c = new Color(), base = new Color(skin), warm = new Color(blush)
  const beard = stubble ? new Color(stubble) : null
  const col = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    sculpt(x, y, z, v)
    p.setXYZ(i, v.x, v.y, v.z)
    const b = Math.max(0, z) * Math.exp(-((Math.abs(x) - .56) ** 2 + (y + .3) ** 2) / .03)
    c.copy(base).lerp(warm, Math.min(1, b * .8))
    if (beard) {
      // Jaw and chin below the mouth, fading out up the cheeks and towards the back of the head.
      const jaw = MathUtils.smoothstep(-y, .34, .56) * MathUtils.smoothstep(z, -.35, .15)
      // A soft moustache band on the upper lip.
      const lip = Math.exp(-((y + .385) ** 2) / .0016) * MathUtils.smoothstep(.24 - Math.abs(x), 0, .1) * MathUtils.smoothstep(z, .5, .8)
      c.lerp(beard, Math.min(1, Math.max(jaw, lip)) * .62)
    }
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b
  }
  g.setAttribute('color', new Float32BufferAttribute(col, 3))
  return smoothed(g)
}

/** Hair shell: covers the crown, sides and back; the front edge sits at the hairline. */
export function capGeometry() {
  const g = new SphereGeometry(1, 96, 48, 0, Math.PI * 2, 0, 1.32)
  g.rotateX(-.5)
  const p = g.attributes.position, v = new Vector3()
  for (let i = 0; i < p.count; i++) {
    sculpt(p.getX(i), p.getY(i), p.getZ(i), v).multiplyScalar(1.07)
    p.setXYZ(i, v.x, v.y, v.z)
  }
  return smoothed(g)
}

/** A tube along a smooth curve whose radius follows `radius(t)`; the start is capped, the end may taper to a point. */
export function tube(points: Vector3[], radius: (t: number) => number, segments = 28, radial = 10) {
  const curve = new CatmullRomCurve3(points, false, 'centripetal')
  const { normals, binormals } = curve.computeFrenetFrames(segments, false)
  const pos: number[] = [], idx: number[] = [], pt = new Vector3()
  for (let i = 0; i <= segments; i++) {
    const t = i / segments, r = radius(t)
    curve.getPointAt(t, pt)
    const n = normals[i], b = binormals[i]
    for (let j = 0; j < radial; j++) {
      const a = j / radial * Math.PI * 2, ca = Math.cos(a) * r, sa = Math.sin(a) * r
      pos.push(pt.x + ca * n.x + sa * b.x, pt.y + ca * n.y + sa * b.y, pt.z + ca * n.z + sa * b.z)
    }
  }
  for (let i = 0; i < segments; i++) for (let j = 0; j < radial; j++) {
    const a = i * radial + j, b = i * radial + (j + 1) % radial, c = a + radial, d = b + radial
    idx.push(a, b, c, b, d, c)
  }
  curve.getPointAt(0, pt)
  const centre = pos.length / 3
  pos.push(pt.x, pt.y, pt.z)
  for (let j = 0; j < radial; j++) idx.push(centre, (j + 1) % radial, j)
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function rng(seed: number) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
}

/** Point on (or above) the scalp: polar angle from the crown, azimuth from the front, radial scale. */
function scalp(polar: number, azimuth: number, radial: number) {
  return sculpt(Math.sin(polar) * Math.sin(azimuth), Math.cos(polar), Math.sin(polar) * Math.cos(azimuth)).multiplyScalar(radial)
}

const lock = (r: number) => (t: number) => r * (t < .12 ? .75 + .25 * t / .12 : 1) * Math.pow(1 - t, .75) + .002

/** Chunky, sculpted hair clumps: swept back with volume, a curl at the front and messy tufts over the ears. */
export function hairGeometry() {
  const rand = rng(7), parts: BufferGeometry[] = []
  const j = (s: number) => (rand() - .5) * s
  // Top: rises from the hairline into a soft quiff, then sweeps over the crown to the back.
  for (let i = 0; i < 40; i++) {
    const a = -1.25 + 2.5 * (i / 39) + j(.08), s = Math.sign(a) || 1, w = Math.abs(a) / 1.25
    const back = Math.PI * (1 - w)
    parts.push(tube([
      scalp(.8 + .14 * w, a, .98),
      scalp(.56 + .2 * w, a * 1.02, 1.36 - .12 * w + j(.05)),
      scalp(.3 + .42 * w, a + s * .45 * w + .12, 1.42 - .16 * w + j(.05)),
      scalp(.5 + .42 * w, a + s * (1.15 * w + back * .7) + .15, 1.26 - .08 * w),
      scalp(1.0 + .25 * w, a + s * (1.55 * w + back * .9), 1.08),
    ], lock(.15 + j(.04)), 34, 10))
  }
  // Back of the head.
  for (let i = 0; i < 16; i++) {
    const a = Math.PI * (.55 + .9 * (i / 15)) + j(.1)
    parts.push(tube([scalp(.45, a, 1.08), scalp(1.15, a + j(.2), 1.1), scalp(1.75, a + j(.2), 1.06)], lock(.11 + j(.03)), 20, 9))
  }
  // Messy tufts above the ears, flicking out and back.
  for (const side of [-1, 1]) for (let i = 0; i < 7; i++) {
    const a = side * (1.25 + i * .14 + j(.08))
    parts.push(tube([scalp(.85, a, 1.06), scalp(1.12, a + side * .12, 1.13), scalp(1.32 + j(.08), a + side * .3, 1.2 + j(.05))], lock(.075 + j(.02)), 18, 8))
  }
  // Signature front curl (viewer's left) and a fringe flick over the right temple.
  const path = (pts: number[][]) => pts.map(([p, a, r]) => scalp(p, a, r))
  // Signature curl at the front-left of the quiff…
  parts.push(tube(path([[.78, -.12, 1.04], [.5, -.28, 1.46], [.38, -.58, 1.6], [.56, -.82, 1.54], [.7, -.64, 1.44], [.6, -.48, 1.52], [.52, -.56, 1.57]]),
    t => .085 * Math.pow(1 - t, .5) + .01, 56, 12))
  // …and a fringe that sweeps across and down over the right temple.
  parts.push(tube(path([[.8, .05, 1.04], [.6, .45, 1.36], [.82, .85, 1.3], [1.08, .98, 1.2]]), lock(.12), 28, 10))
  parts.push(tube(path([[.8, .35, 1.04], [.68, .7, 1.3], [.95, 1.0, 1.24], [1.2, 1.08, 1.16]]), lock(.09), 26, 9))
  const g = mergeGeometries(parts)
  parts.forEach(p => p.dispose())
  return g
}

/** Freckles scattered over both cheeks and the nose bridge. */

/** Painted iris for a sphere whose +y pole faces forward (equirectangular: row 0 = pupil centre). */
export function eyeTexture() {
  const W = 512, H = 256, cv = document.createElement('canvas')
  cv.width = W; cv.height = H
  const cx = cv.getContext('2d')!, img = cx.createImageData(W, H), d = img.data
  const PUPIL = .062, IRIS = .148
  const mix = (a: number[], b: number[], t: number) => a.map((v, k) => v + (b[k] - v) * t)
  for (let y = 0; y < H; y++) {
    const v = (y + .5) / H
    for (let x = 0; x < W; x++) {
      const u = x / W
      let c: number[]
      if (v < PUPIL) c = [10, 7, 6]
      else if (v < IRIS) {
        const t = (v - PUPIL) / (IRIS - PUPIL)
        c = t < .55 ? mix([34, 16, 8], [104, 56, 26], t / .55) : mix([104, 56, 26], [40, 18, 8], ((t - .55) / .45) ** 1.6)
        const fibre = .86 + .14 * Math.sin(u * Math.PI * 2 * 46 + Math.sin(u * Math.PI * 2 * 9) * 2.5) * Math.sin(u * Math.PI * 2 * 13)
        c = c.map(k => k * fibre)
        if (t > .9) c = mix(c, [30, 12, 6], (t - .9) / .1)
      } else {
        c = mix([250, 246, 242], [226, 206, 200], MathUtils.smoothstep(v, .4, .75))
        c = mix([40, 16, 8], c, MathUtils.smoothstep(v, IRIS, IRIS + .012))
      }
      const i = (y * W + x) * 4
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255
    }
  }
  cx.putImageData(img, 0, 0)
  const tex = new CanvasTexture(cv)
  tex.colorSpace = SRGBColorSpace
  tex.wrapS = RepeatWrapping
  tex.anisotropy = 4
  return tex
}
