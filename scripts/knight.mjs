// Sculpts the knight as a signed distance field and bakes it to public/knight.bin.
// Run `node scripts/knight.mjs` only if you change the shape.
//
// Layout of knight.bin (little endian):
//   u32 vertexCount, u32 indexCount,
//   i16 position[3 * vertexCount]  (value / 20000 = board squares),
//   i16 normal[3 * vertexCount]    (value / 32767),
//   u16 index[indexCount]
import { writeFileSync } from 'node:fs'

// Side profile, facing +x. One board square = 1 unit, y is up.
const profile = catmull([
  [-0.235, 0.12], [-0.262, 0.26], [-0.292, 0.44], [-0.282, 0.62], [-0.222, 0.8], [-0.132, 0.935],
  [-0.066, 0.99], [-0.042, 1.06], [-0.006, 1.135], [0.03, 1.06], [0.062, 0.98], [0.128, 0.93],
  [0.196, 0.845], [0.262, 0.745], [0.324, 0.662], [0.35, 0.6], [0.334, 0.545], [0.286, 0.512],
  [0.222, 0.522], [0.166, 0.556], [0.108, 0.566], [0.066, 0.534], [0.058, 0.478], [0.09, 0.4],
  [0.146, 0.31], [0.196, 0.22], [0.215, 0.12],
], 7)

function catmull(p, steps) {
  const out = []
  for (let i = 0; i < p.length; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map(k => p[(i + k + p.length) % p.length])
    for (let s = 0; s < steps; s++) {
      const t = s / steps, t2 = t * t, t3 = t2 * t
      out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)))
    }
  }
  return out
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const mix = (a, b, t) => a + (b - a) * t
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const smin = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return mix(b, a, h) - k * h * (1 - h) }
const smax = (a, b, k) => -smin(-a, -b, k)
const ball = (x, y, z, cx, cy, cz, r) => Math.hypot(x - cx, y - cy, z - cz) - r

// Distance to the back of the neck, from the base up to the ears.
const back = profile.slice(0, 5 * 7 + 1)
const backDistance = (x, y) => Math.sqrt(Math.min(...back.slice(1).map(([bx, by], i) => {
  const [ax, ay] = back[i], ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey), 0, 1)
  return (x - ax - ex * t) ** 2 + (y - ay - ey * t) ** 2
})))

function profileDistance(x, y) {
  let d = Infinity, inside = false
  for (let i = 0, j = profile.length - 1; i < profile.length; j = i++) {
    const [ax, ay] = profile[i], [bx, by] = profile[j]
    const ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay
    const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1)
    d = Math.min(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2)
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside
  }
  return inside ? -Math.sqrt(d) : Math.sqrt(d)
}

function capsule(x, y, z, [ax, ay, az], [bx, by, bz], ra, rb) {
  const ex = bx - ax, ey = by - ay, ez = bz - az
  const t = clamp(((x - ax) * ex + (y - ay) * ey + (z - az) * ez) / (ex * ex + ey * ey + ez * ez), 0, 1)
  return Math.hypot(x - ax - ex * t, y - ay - ey * t, z - az - ez * t) - mix(ra, rb, t)
}

function sdf(x, y, zSigned) {
  const z = Math.abs(zSigned)
  const d2 = profileDistance(x, y)

  // Half thickness: broad chest, slim throat, full cheek, narrow muzzle and ears.
  let w = mix(0.23, 0.15, smooth(0.14, 0.62, y))
  const head = smooth(-0.08, 0.06, x) * smooth(0.5, 0.6, y)
  w = mix(w, mix(0.135, 0.078, smooth(0.08, 0.33, x)), head)
  w = mix(w, 0.1, smooth(0.93, 1.04, y))
  w = mix(w, 0.085, smooth(-0.16, -0.27, x) * smooth(0.3, 0.42, y))
  // The sides swell a little. On a flat side a reflection would end in a ragged edge.
  w += 0.045 * Math.exp(-(((x + 0.04) / 0.2) ** 2) - ((y - 0.6) / 0.36) ** 2) - 0.02 * (1 - head)

  // Rounded intersection of the profile with that thickness.
  const r = mix(0.12, 0.06, head)
  const a = d2 + r, b = z - w + r
  let d = Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - r

  // Split the crest into two ears.
  d = smax(d, -capsule(x, y, z, [0.02, 1.17, 0], [-0.03, 1.0, 0], 0.046, 0.014), 0.024)
  // Cheek, brow and eye.
  d = smin(d, ball(x, y, z, 0.085, 0.69, 0.066, 0.092), 0.06)
  d = smin(d, capsule(x, y, z, [0.085, 0.895, 0.098], [0.17, 0.83, 0.088], 0.018, 0.014), 0.02)
  d = smax(d, -capsule(x, y, z, [0.108, 0.836, 0.142], [0.142, 0.822, 0.136], 0.028, 0.024), 0.016)
  d = smin(d, ball(x, y, z, 0.124, 0.832, 0.098, 0.027), 0.006)
  // Nostril and mouth.
  d = smax(d, -ball(x, y, z, 0.312, 0.622, 0.082, 0.02), 0.014)
  d = smax(d, -capsule(x, y, z, [0.35, 0.566, 0.1], [0.215, 0.582, 0.11], 0.007, 0.004), 0.01)
  // Mane: a band along the back of the neck that stands out a little.
  const mane = backDistance(x, y)
  d += 0.02 * smooth(0.075, 0.12, mane) * (1 - head) * smooth(0.2, 0.36, y)
  // Flow into a round plinth, then a flat cut where it meets the turned base.
  d = smax(d, Math.hypot(x, z) - mix(0.225, 0.4, smooth(0.13, 0.4, y)), 0.04)
  const plinth = Math.max(Math.hypot(x, z) - 0.238, Math.abs(y - 0.13) - 0.026)
  d = smin(d, plinth, 0.05)
  return Math.max(d, 0.125 - y)
}

// Surface nets: one vertex per crossing cell, one quad per crossing edge.
const h = 0.0205
const min = [-0.34, 0.11, -0.28], size = [0.74, 1.08, 0.56].map(v => Math.ceil(v / h))
const [nx, ny, nz] = size
const at = (i, j, k) => i + (nx + 1) * (j + (ny + 1) * k)
const field = new Float32Array((nx + 1) * (ny + 1) * (nz + 1))
for (let k = 0; k <= nz; k++) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++)
  field[at(i, j, k)] = sdf(min[0] + i * h, min[1] + j * h, min[2] + k * h)

const pos = [], nor = [], idx = [], cell = new Int32Array(field.length).fill(-1)
const corners = [0, 1, 2, 3, 4, 5, 6, 7].map(c => [c & 1, (c >> 1) & 1, (c >> 2) & 1])
const edges = []
for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) if (!(a & bit)) edges.push([a, a | bit])

for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
  const v = corners.map(([x, y, z]) => field[at(i + x, j + y, k + z)])
  if (v.every(s => s > 0) || v.every(s => s <= 0)) continue
  const p = [0, 0, 0]
  let n = 0
  for (const [a, b] of edges) {
    if (v[a] > 0 === v[b] > 0) continue
    const t = v[a] / (v[a] - v[b])
    for (let q = 0; q < 3; q++) p[q] += mix(corners[a][q], corners[b][q], t)
    n++
  }
  const w = [i, j, k].map((c, q) => min[q] + (c + p[q] / n) * h)
  const e = 0.004
  let g = [0, 1, 2].map(q => { const u = [...w], l = [...w]; u[q] += e; l[q] -= e; return sdf(...u) - sdf(...l) })
  const len = Math.hypot(...g) || 1
  g = g.map(c => c / len)
  const d = sdf(...w)
  cell[at(i, j, k)] = pos.length / 3
  pos.push(...w.map((c, q) => c - g[q] * d)) // one Newton step back onto the surface
  nor.push(...g)
}

const quad = (a, b, c, d, flip) => idx.push(...(flip ? [a, c, b, a, d, c] : [a, b, c, a, c, d]))
for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) {
  const s = field[at(i, j, k)] <= 0
  if (s !== field[at(i + 1, j, k)] <= 0) quad(cell[at(i, j - 1, k - 1)], cell[at(i, j, k - 1)], cell[at(i, j, k)], cell[at(i, j - 1, k)], !s)
  if (s !== field[at(i, j + 1, k)] <= 0) quad(cell[at(i - 1, j, k - 1)], cell[at(i - 1, j, k)], cell[at(i, j, k)], cell[at(i, j, k - 1)], !s)
  if (s !== field[at(i, j, k + 1)] <= 0) quad(cell[at(i - 1, j - 1, k)], cell[at(i, j - 1, k)], cell[at(i, j, k)], cell[at(i - 1, j, k)], !s)
}

const vertices = pos.length / 3
if (vertices > 65535) throw new Error('Too many vertices for 16-bit indices')
const buf = new ArrayBuffer(8 + vertices * 12 + idx.length * 2)
new Uint32Array(buf, 0, 2).set([vertices, idx.length])
new Int16Array(buf, 8, vertices * 3).set(pos.map(v => Math.round(v * 20000)))
new Int16Array(buf, 8 + vertices * 6, vertices * 3).set(nor.map(v => Math.round(v * 32767)))
new Uint16Array(buf, 8 + vertices * 12, idx.length).set(idx)
writeFileSync(new URL('../public/knight.bin', import.meta.url), new Uint8Array(buf))
console.log(`knight.bin: ${vertices} vertices, ${idx.length / 3} triangles, ${(buf.byteLength / 1024).toFixed(0)} KB`)
