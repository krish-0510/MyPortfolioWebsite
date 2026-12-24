// The game the board replays while you scroll: Paul Morphy against the Duke of Brunswick
// and Count Isouard, Paris, 1858. Pure data and functions, no rendering.

// [notation, from square + to square]
export const moves = [
  ['e4', 'e2e4'], ['e5', 'e7e5'], ['Nf3', 'g1f3'], ['d6', 'd7d6'], ['d4', 'd2d4'], ['Bg4', 'c8g4'],
  ['dxe5', 'd4e5'], ['Bxf3', 'g4f3'], ['Qxf3', 'd1f3'], ['dxe5', 'd6e5'], ['Bc4', 'f1c4'], ['Nf6', 'g8f6'],
  ['Qb3', 'f3b3'], ['Qe7', 'd8e7'], ['Nc3', 'b1c3'], ['c6', 'c7c6'], ['Bg5', 'c1g5'], ['b5', 'b7b5'],
  ['Nxb5', 'c3b5'], ['cxb5', 'c6b5'], ['Bxb5+', 'c4b5'], ['Nbd7', 'b8d7'], ['O-O-O', 'e1c1'], ['Rd8', 'a8d8'],
  ['Rxd7', 'd1d7'], ['Rxd7', 'd8d7'], ['Rd1', 'h1d1'], ['Qe6', 'e7e6'], ['Bxd7+', 'b5d7'], ['Nxd7', 'f6d7'],
  ['Qb8+', 'b3b8'], ['Nxb8', 'd7b8'], ['Rd8#', 'd1d8'],
]

export const LAST = moves.length // number of half-moves, the final one is the visitor's

// Squares are [file, rank], both 0 to 7, so a1 is [0, 0].
export const square = name => [name.charCodeAt(0) - 97, name.charCodeAt(1) - 49]
export const squareName = ([file, rank]) => 'abcdefgh'[file] + (rank + 1)

// All 32 pieces. `at[n]` is where the piece stands after n half-moves: a square,
// or { tray } once it has been captured (tray counts captures per side).
export const pieces = [...'RNBQKBNR'].flatMap((type, file) => [
  { type, white: true, at: [[file, 0]] },
  { type: 'P', white: true, at: [[file, 1]] },
  { type: 'P', white: false, at: [[file, 6]] },
  { type, white: false, at: [[file, 7]] },
])

const same = (a, b) => a && a[0] === b[0] && a[1] === b[1]
const captured = { true: 0, false: 0 }

moves.forEach(([notation, code], n) => {
  const from = square(code.slice(0, 2)), to = square(code.slice(2))
  const mover = pieces.find(p => same(p.at[n], from))
  const victim = pieces.find(p => same(p.at[n], to))
  for (const p of pieces) p.at[n + 1] = p.at[n]
  if (victim) victim.at[n + 1] = { tray: captured[victim.white]++ }
  mover.at[n + 1] = to
  if (notation === 'O-O-O') pieces.find(p => same(p.at[n], [0, from[1]])).at[n + 1] = [3, from[1]]
})

// "9. Bg5 b5" for the position after `ply` half-moves.
export function caption(ply) {
  if (ply < 1) return ''
  const first = (ply - 1) & ~1
  return `${first / 2 + 1}. ${moves[first][0]}${ply > first + 1 ? ` ${moves[first + 1][0]}` : ''}`
}

// First part of a FEN string, used by the test to check the replay.
export function placement(ply) {
  const rows = []
  for (let rank = 7; rank >= 0; rank--) {
    let row = ''
    for (let file = 0; file < 8; file++) {
      const p = pieces.find(q => same(q.at[ply], [file, rank]))
      row += p ? (p.white ? p.type : p.type.toLowerCase()) : '1'
    }
    rows.push(row.replace(/1+/g, run => run.length))
  }
  return rows.join('/')
}
