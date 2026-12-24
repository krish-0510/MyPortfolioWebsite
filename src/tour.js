// The knight's tour: the code shown in the editor, a sandbox to run it, and a judge.

export const defaultCode = `// Visit all 64 squares, each one once.
// Warnsdorff's rule: always hop to the
// square that has the fewest ways out.

const hops = [[1, 2], [2, 1], [2, -1], [1, -2],
  [-1, -2], [-2, -1], [-2, 1], [-1, 2]]
const seen = new Set()

const exits = ([x, y]) => hops
  .map(([dx, dy]) => [x + dx, y + dy])
  .filter(([x, y]) => x >= 0 && x < 8 && y >= 0
    && y < 8 && !seen.has(x + 8 * y))

const centre = ([x, y]) => Math.hypot(x - 3.5, y - 3.5)

let at = start
while (at) {
  visit(at)
  seen.add(at[0] + 8 * at[1])
  at = exits(at).sort((a, b) =>
    exits(a).length - exits(b).length
    || centre(b) - centre(a))[0]
}
`

const LIMIT = 256

// Runs inside a worker, so an endless loop can be stopped without freezing the page.
function sandbox() {
  onmessage = ({ data: { code, start, limit } }) => {
    const path = []
    const visit = s => {
      const [x, y] = [Number(s?.[0]), Number(s?.[1])]
      if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || x > 7 || y < 0 || y > 7)
        throw new Error('visit() needs a square like [2, 5], with both numbers from 0 to 7.')
      if (path.length >= limit) throw new Error(`Stopped after ${limit} hops.`)
      path.push([x, y])
    }
    try {
      new Function('visit', 'start', code)(visit, start)
      postMessage({ path })
    } catch (e) {
      postMessage({ path, error: String(e) })
    }
  }
}

export function run(code, start) {
  return new Promise(resolve => {
    const url = URL.createObjectURL(new Blob([`(${sandbox})()`], { type: 'text/javascript' }))
    const worker = new Worker(url)
    const finish = result => {
      clearTimeout(timer)
      worker.terminate()
      URL.revokeObjectURL(url)
      resolve(result)
    }
    const timer = setTimeout(() => finish({ path: [], error: 'Stopped: still running after 1 second. Check for an endless loop.' }), 1000)
    worker.onmessage = ({ data }) => data?.path && finish(data) // the code may send messages of its own
    worker.onerror = e => finish({ path: [], error: e.message || 'The code could not run.' })
    worker.postMessage({ code, start, limit: LIMIT })
  })
}

// One sentence about how a path did.
export function judge(path) {
  if (!path.length) return 'No squares visited. Call visit() with a square like [2, 5].'
  const bad = path.findIndex(([x, y], i) => i && Math.abs((x - path[i - 1][0]) * (y - path[i - 1][1])) !== 2)
  if (bad > 0) return `Hop ${bad} is not a knight's move.`
  const unique = new Set(path.map(([x, y]) => x + 8 * y)).size
  if (unique === 64 && path.length === 64) return 'Solved: 64 squares, each visited once.'
  return `${unique} of 64 squares visited in ${path.length - 1} ${path.length === 2 ? 'hop' : 'hops'}.`
}
