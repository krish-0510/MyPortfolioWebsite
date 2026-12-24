// Every shape on the board is generated here: turned pieces and the knight.
import {
  BufferAttribute, BufferGeometry, ExtrudeGeometry, LatheGeometry, Path, Shape,
} from 'three'
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'

const HALF = Math.PI / 2

// A lathe profile, written bottom to top. `bead` is a rounded disc, `to` a smooth curve.
class Turn extends Path {
  constructor(r) {
    super()
    this.moveTo(0, 0)
    this.lineTo(r - 0.012, 0)
    this.r = r
    this.y = 0
  }
  bead(r, height, soft = height / 2) {
    const y = this.y
    this.lineTo(r - soft, y)
    this.absarc(r - soft, y + soft, soft, -HALF, 0, false)
    this.absarc(r - soft, y + height - soft, soft, 0, HALF, false)
    this.r = r - soft
    this.y = y + height
    return this
  }
  to(r, y, c1r, c1y, c2r, c2y) {
    this.bezierCurveTo(c1r, c1y, c2r, c2y, r, y)
    this.r = r
    this.y = y
    return this
  }
  step(r) {
    this.lineTo(r, this.y)
    this.r = r
    return this
  }
  ball(radius) {
    const start = Math.asin(Math.min(1, this.r / radius))
    const cy = this.y + radius * Math.cos(start)
    this.absarc(0, cy, radius, start - HALF, HALF, false)
    this.r = 0
    this.y = cy + radius
    return this
  }
  build(shape) {
    // Thin rims need few points, balls and long curves need more.
    const detail = c => (c.isLineCurve ? 1 : !c.isEllipseCurve ? 11 : c.xRadius > 0.1 ? 18 : c.xRadius > 0.04 ? 9 : 5)
    const points = this.curves.flatMap(c => c.getPoints(detail(c))).filter((p, i, all) => !i || p.distanceTo(all[i - 1]) > 1e-4)
    for (const p of points) p.x = Math.max(0, p.x)
    const g = new LatheGeometry(points, (shape ? 64 : 48) / (innerWidth < 700 ? 2 : 1)) // small screens need fewer facets
    if (shape) {
      const pos = g.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
        const k = shape(y, Math.atan2(z, x), Math.hypot(x, z))
        pos.setXYZ(i, x * k, y, z * k)
      }
      g.computeVertexNormals()
      weldSeam(g, points.length)
    }
    g.deleteAttribute('uv')
    return g
  }
}

// computeVertexNormals leaves a visible seam where a lathe closes. Average both sides.
function weldSeam(g, rows) {
  const n = g.attributes.normal, last = n.count - rows
  for (let i = 0; i < rows; i++) {
    const v = [0, 1, 2].map(c => n.array[i * 3 + c] + n.array[(last + i) * 3 + c])
    const len = Math.hypot(...v) || 1
    for (const at of [i, last + i]) n.setXYZ(at, v[0] / len, v[1] / len, v[2] / len)
  }
}

// The shared foot: a wide plate, a thin line, a second plate. The plate stands straight on the
// board, so there is no dark rim where it touches.
const foot = r => {
  const plate = new Turn(r)
  for (const p of [[r - 0.003, 0.002], [r, 0.008], [r, 0.03], [r, 0.061]]) plate.lineTo(...p)
  plate.absarc(r - 0.034, 0.061, 0.034, 0, HALF, false)
  plate.y = 0.095
  return plate.step(r - 0.045).bead(r - 0.035, 0.028).step(r - 0.075)
}

const extrude = (shapes, depth, bevel, curveSegments = 5) => {
  const g = new ExtrudeGeometry(shapes, {
    depth: depth - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments,
  })
  g.translate(0, 0, -depth / 2 + bevel)
  const smooth = toCreasedNormals(g, 0.6)
  smooth.deleteAttribute('uv')
  return smooth
}

const merge = parts => mergeGeometries(parts.map(g => (g.index ? g.toNonIndexed() : g)))

function pawn() {
  return foot(0.29)
    .to(0.098, 0.5, 0.2, 0.2, 0.108, 0.3)
    .step(0.1).bead(0.178, 0.036).step(0.09)
    .ball(0.162)
    .build()
}

function rook() {
  const top = 0.93
  const body = foot(0.335)
    .to(0.178, 0.6, 0.245, 0.24, 0.186, 0.36)
    .step(0.18).bead(0.236, 0.034).step(0.205)
    .to(0.252, 0.76, 0.206, 0.68, 0.246, 0.7)
    .bead(0.258, 0.022, 0.01)
    .step(0.17).build()
  // Six merlons around the rim.
  const merlons = Array.from({ length: 6 }, (_, i) => {
    const s = new Shape(), a = (i / 6) * Math.PI * 2, half = 0.36
    s.absarc(0, 0, 0.244, a - half, a + half, false)
    s.absarc(0, 0, 0.176, a + half * 0.92, a - half * 0.92, true)
    s.closePath()
    const g = extrude(s, top - 0.77, 0.012)
    return g.rotateX(-HALF).translate(0, 0.77 + (top - 0.77) / 2, 0)
  })
  return merge([body, ...merlons])
}

function bishop() {
  return foot(0.325)
    .to(0.095, 0.68, 0.215, 0.24, 0.118, 0.4)
    .step(0.1).bead(0.196, 0.036).step(0.1).bead(0.135, 0.028).step(0.084)
    .to(0.176, 0.91, 0.1, 0.77, 0.172, 0.82)
    .to(0.034, 1.13, 0.18, 1.0, 0.105, 1.07)
    .ball(0.052)
    .build()
}

function queen() {
  const rim = 1.24
  return foot(0.365)
    .to(0.112, 0.84, 0.245, 0.27, 0.142, 0.5)
    .step(0.115).bead(0.226, 0.038).step(0.115).bead(0.16, 0.03).step(0.104)
    .to(0.232, rim, 0.112, 1.04, 0.158, 1.16)
    .bead(0.236, 0.016, 0.007)
    .to(0.05, rim + 0.07, 0.18, rim - 0.02, 0.1, rim + 0.06)
    .ball(0.062)
    // Scallop the crown into eight points.
    .build((y, a, r) => {
      const t = Math.min(1, Math.max(0, (y - 1.08) / (rim - 1.08))) * (r > 0.15 ? 1 : 0)
      return 1 - 0.17 * t * t * Math.abs(Math.sin(a * 4)) ** 1.5
    })
}

function king() {
  const body = foot(0.375)
    .to(0.122, 0.92, 0.255, 0.28, 0.155, 0.55)
    .step(0.125).bead(0.238, 0.04).step(0.125).bead(0.172, 0.032).step(0.112)
    .to(0.217, 1.28, 0.124, 1.12, 0.163, 1.22)
    .bead(0.226, 0.02, 0.009)
    .to(0.052, 1.385, 0.19, 1.335, 0.11, 1.37)
    .bead(0.064, 0.026)
    .step(0).build()
  const s = new Shape(), a = 0.03, w = 0.088, y0 = 1.4, y1 = 1.53, y2 = 1.64
  s.moveTo(-a, y0)
  for (const [x, y] of [[a, y0], [a * 0.8, y1 - a], [w, y1 - a * 1.35], [w, y1 + a * 1.35], [a * 0.8, y1 + a], [a * 1.35, y2], [-a * 1.35, y2], [-a * 0.8, y1 + a], [-w, y1 + a * 1.35], [-w, y1 - a * 1.35], [-a * 0.8, y1 - a]]) s.lineTo(x, y)
  s.closePath()
  return merge([body, extrude(s, 0.075, 0.012)])
}

function knight(buffer) {
  const [vertices, indices] = new Uint32Array(buffer, 0, 2)
  const head = new BufferGeometry()
  const pos = Float32Array.from(new Int16Array(buffer, 8, vertices * 3), v => v / 20000)
  const nor = Float32Array.from(new Int16Array(buffer, 8 + vertices * 6, vertices * 3), v => v / 32767)
  head.setAttribute('position', new BufferAttribute(pos, 3))
  head.setAttribute('normal', new BufferAttribute(nor, 3))
  head.setIndex(new BufferAttribute(new Uint16Array(buffer, 8 + vertices * 12, indices), 1))
  const base = foot(0.335).to(0.2, 0.2, 0.262, 0.165, 0.24, 0.195).step(0).build()
  return merge([base, head])
}

export async function loadShapes() {
  const res = await fetch(`${import.meta.env.BASE_URL}knight.bin`)
  if (!res.ok) throw new Error(`knight.bin: ${res.status}`)
  return { P: pawn(), R: rook(), B: bishop(), Q: queen(), K: king(), N: knight(await res.arrayBuffer()) }
}
