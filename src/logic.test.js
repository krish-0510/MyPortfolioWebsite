import test from 'node:test'
import assert from 'node:assert/strict'
import { LAST, caption, moves, pieces, placement, square } from './game.js'
import { defaultCode, judge } from './tour.js'
import { themes } from './theme.js'

test('the replay ends in the known final position', () => {
  assert.equal(placement(0), 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR')
  assert.equal(placement(2), 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR')
  assert.equal(placement(LAST), '1n1Rkb1r/p4ppp/4q3/4p1B1/4P3/8/PPP2PPP/2K5')
})

test('white and black take turns, and every capture lands in the tray', () => {
  moves.forEach(([notation, code], n) => {
    const to = square(code.slice(2))
    const mover = pieces.find(p => String(p.at[n + 1]) === String(to))
    assert.equal(mover.white, n % 2 === 0, `half-move ${n + 1}`)
    const before = pieces.filter(p => p.at[n].tray !== undefined).length
    const after = pieces.filter(p => p.at[n + 1].tray !== undefined).length
    assert.equal(after - before, notation.includes('x') ? 1 : 0, notation)
  })
})

test('captions read like a score sheet', () => {
  assert.equal(caption(1), '1. e4')
  assert.equal(caption(18), '9. Bg5 b5')
  assert.equal(caption(LAST), '17. Rd8#')
})

test('the code in the editor solves the tour from every square', () => {
  for (let i = 0; i < 64; i++) {
    const path = []
    new Function('visit', 'start', defaultCode)(s => path.push(s), [i % 8, i >> 3])
    assert.match(judge(path), /^Solved/, `start ${i}`)
  }
})

test('the judge spots mistakes', () => {
  assert.match(judge([]), /No squares/)
  assert.match(judge([[0, 0], [1, 1]]), /not a knight/)
  assert.match(judge([[0, 0], [1, 2]]), /2 of 64 squares visited in 1 hop\./)
})

test('text can be read in every section', () => {
  const light = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)
  const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
  for (const [name, { ground, ink }] of Object.entries(themes)) assert.ok(contrast(ground, ink) >= 4.5, name)
})
