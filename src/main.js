import Lenis from 'lenis'
import './style.css'
import { caption, moves } from './game.js'
import { note, setSound } from './piano.js'
import { themes } from './theme.js'
import { defaultCode, judge, run } from './tour.js'

const $ = selector => document.querySelector(selector)
const root = document.documentElement
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
// Board above the text instead of beside it. The same rule is in style.css.
const stacked = matchMedia('(max-width: 639px), (orientation: portrait)')
let scene = null

// ---------- Scrolling ----------
const lenis = new Lenis({
  autoRaf: true,
  lerp: 0.12,
  smoothWheel: !reduced,
  anchors: reduced ? { immediate: true } : true,
  // The code box takes the wheel only while it is being edited, so it never traps the page.
  prevent: node => node.className === 'editor-code' && document.activeElement === code,
})
const stops = [...document.querySelectorAll('.stop')]
const [intro, ...bodies] = stops.map(el => el.querySelector('.body'))

// Each section wears its own colours. The header wears those of the section behind it, and
// while the edge of the next section passes, it changes along that edge.
const bar = $('.bar'), themeColor = $('meta[name=theme-color]')
let won = false, worn = null
const themeOf = ({ dataset: { view } }) => themes[won && view === 'contact' ? 'win' : view]
function dress(el, { ground, ink }) {
  el.style.setProperty('--ground', ground)
  el.style.setProperty('--ink', ink)
}
function dressHeader() {
  const i = Math.max(0, stops.findLastIndex(el => el.offsetTop <= scrollY + 1)), theme = themeOf(stops[i])
  const cut = stops[i + 1] ? stops[i + 1].offsetTop - scrollY : Infinity, split = cut < bar.offsetHeight * 1.6
  bar.classList.toggle('split', split)
  if (split) {
    const next = themeOf(stops[i + 1])
    bar.style.setProperty('--cut', `${cut}px`)
    root.style.setProperty('--ground-2', next.ground)
    root.style.setProperty('--ink-2', next.ink)
  }
  if (theme === worn) return
  dress(root, worn = theme)
  themeColor.content = theme.ground
}
stops.forEach(el => dress(el, themeOf(el)))

function follow() {
  dressHeader()
  root.classList.toggle('moved', scrollY > 0)
  root.classList.toggle('scrolled', scrollY > innerHeight * 0.45)
  // The first text is gone before it reaches the king. A small window shows all of it first.
  const past = scrollY - Math.max(0, stops[0].offsetHeight - innerHeight)
  const gone = Math.min(1, Math.max(0, past / innerHeight - 0.01) / 0.11)
  intro.style.opacity = 1 - gone
  intro.style.visibility = gone === 1 ? 'hidden' : ''
  for (const el of bodies) {
    const above = `${Math.max(0, -Math.round(el.getBoundingClientRect().top))}px`
    if (el.above !== above) el.style.setProperty('--above', el.above = above)
  }
}
follow() // the browser may open the page halfway down
lenis.on('scroll', follow)
addEventListener('resize', follow)
const seen = new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting) { e.target.closest('.stop').classList.add('seen'); seen.unobserve(e.target) }
}, { rootMargin: '0px 0px -12% 0px' })
document.querySelectorAll('h2 + *').forEach(el => seen.observe(el))

const page = {
  // After a click on a link the browser jumps there first, then the page glides from where it was.
  // The board must not see that jump.
  scroll: () => (lenis.isScrolling === 'smooth' ? lenis.animatedScroll : scrollY),
  get stacked() { return stacked.matches },
  // Where the king stands: behind the first name. unit: pixels for one square of the board.
  spot() {
    const first = $('.hero h1 span'), size = parseFloat(getComputedStyle(first).fontSize), { left, bottom } = first.lastChild.getBoundingClientRect()
    return { x: left + size * 0.3175, y: bottom + scrollY + size * 0.035, unit: size * 0.9 }
  },
  // Scroll range in which each section is being read. The scene holds its camera there.
  // free: top and bottom of the room for the board, where the text is not beside it.
  stops() {
    const vh = innerHeight, side = !this.stacked
    const ranges = stops.map(el => {
      const body = el.querySelector('.body'), top = el.offsetTop
      const view = el.dataset.view, ply = el.dataset.ply.split(' ').map(Number)
      if (view === 'hero') return { view, ply, top, start: 0, end: vh * 0.08, spot: this.spot() }
      el.classList.toggle('tall', side && body.offsetHeight > vh + 1)
      if (side) return { view, ply, top, start: top, end: top + el.offsetHeight - vh }
      const bodyTop = top + body.offsetTop
      return { view, ply, top, start: bodyTop - vh * 0.62, end: bodyTop + body.offsetHeight - vh * 0.75, free: [bar.offsetHeight * 1.2, vh * 0.56] }
    })
    follow() // a section that has become too tall no longer sticks
    return ranges
  },
}

// ---------- Sound ----------
const soundButton = $('.sound'), play = $('.play')
let sound = false, tune = 0

function switchSound(on) {
  if (on === sound) return
  sound = on
  setSound(on)
  soundButton.lastElementChild.textContent = on ? 'on' : 'off'
  soundButton.setAttribute('aria-pressed', on)
  if (!on) stopTune()
}
function stopTune() {
  clearTimeout(tune)
  tune = 0
  play.textContent = 'Play the game'
}
// Every move of the game, one after the other, with a light swing.
function playTune(ply = 0) {
  const { top } = play.getBoundingClientRect()
  if (ply === moves.length || top < 0 || top > innerHeight) return stopTune()
  const to = moves[ply][1], target = [to.charCodeAt(2) - 97, to.charCodeAt(3) - 49]
  scene ? scene.strike(target) : note(...target)
  tune = setTimeout(playTune, ply % 2 ? 175 : 265, ply + 1)
}
soundButton.addEventListener('click', () => {
  switchSound(!sound)
  if (sound) [0, 2, 4, 7].forEach((file, i) => setTimeout(note, 40 + i * 110, file))
})
play.addEventListener('click', () => {
  if (tune) return stopTune()
  switchSound(true)
  play.textContent = 'Stop'
  playTune()
})

// ---------- Editor ----------
const form = $('.editor'), code = $('#code'), paper = form.querySelector('pre')
const output = form.querySelector('output'), reset = $('.reset')
let start = [2, 2], runs = 0

const escape = s => s.replace(/[&<]/g, c => (c === '&' ? '&amp;' : '&lt;'))
const tokens = /(\/\/[^\n]*)|('[^'\n]*'|"[^"\n]*"|`[^`]*`)|\b(const|let|var|while|for|of|in|if|else|return|new|function|break|continue|true|false|null)\b|\b(\d+(?:\.\d+)?)\b|\b([a-zA-Z_]\w*)(?=\()/g
const highlight = text => {
  let html = '', at = 0
  for (const m of text.matchAll(tokens)) {
    const kind = 'csknf'[m.slice(1).findIndex(Boolean)]
    html += `${escape(text.slice(at, m.index))}<span class="tok-${kind}">${escape(m[0])}</span>`
    at = m.index + m[0].length
  }
  return html + escape(text.slice(at))
}
const redraw = () => {
  paper.innerHTML = `${highlight(code.value)}\n`
  reset.hidden = code.value === defaultCode
}
const restore = () => {
  code.value = defaultCode
  code.setSelectionRange(0, 0) // the cursor starts at the top
  redraw()
}
restore()
code.addEventListener('input', redraw)
reset.addEventListener('click', () => { restore(); code.focus() })
code.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); form.requestSubmit() }
})

form.addEventListener('submit', async e => {
  e.preventDefault()
  const id = ++runs, name = 'abcdefgh'[start[0]] + (start[1] + 1)
  output.textContent = `Running from ${name}…`
  // On a phone the board is above the code. Show it.
  if (scene && stacked.matches) lenis.scrollTo(form.closest('.stop'), { immediate: reduced })
  const { path, error } = await run(code.value, start)
  if (id !== runs) return
  if (path.length && scene) await scene.startTour(path)
  if (id === runs) output.textContent = error || judge(path)
})

// ---------- The last move ----------
const rook = $('#rook'), puzzle = $('#puzzle'), ask = puzzle.textContent
let grab = null, picked = false, hintTimer = 0

function attempt([file, rank]) {
  picked = false
  if (file === 3 && rank === 7) return scene.playMate()
  scene.dropRook()
  scene.hint(1)
  const legal = (file === 3 && rank > 0) || (rank === 0 && file > 3 && file < 8)
  puzzle.textContent = legal ? 'Legal, but the king gets away. Look for mate.' : 'The rook can’t go there. Try another square.'
}
rook.addEventListener('pointerdown', e => {
  if (e.button) return
  rook.setPointerCapture(e.pointerId)
  grab = { x: e.clientX, y: e.clientY, down: true, moved: false }
})
rook.addEventListener('pointermove', e => {
  if (!grab?.down) return
  grab.moved ||= Math.hypot(e.clientX - grab.x, e.clientY - grab.y) > 5
  if (grab.moved) scene.dragRook(e.clientX, e.clientY)
})
const release = () => {
  if (!grab?.down) return
  grab.down = false
  const target = grab.moved && scene.dropRook()
  if (target) attempt(target)
}
rook.addEventListener('pointerup', release)
rook.addEventListener('pointercancel', release)
rook.addEventListener('click', e => {
  if (grab?.moved && e.detail) return // the end of a drag
  if (e.detail === 0 || picked) return scene.playMate() // keyboard, screen reader or a second click
  picked = true
  scene.dragRook()
  scene.hint(1)
  puzzle.textContent = 'Rook picked up. Now click the square where it mates.'
})

// ---------- The board ----------
const canvas = $('#board'), score = $('.score')
const finale = stops.at(-1), touched = [...finale.querySelectorAll('.body, .body > *'), ...bar.querySelectorAll('a, .sound, .score')]
function crown(yes) {
  won = yes
  root.classList.remove('burst')
  dress(finale, themeOf(finale))
  dressHeader()
}
const on = {
  note,
  strike: () => switchSound(true),
  ply: n => { score.textContent = caption(n) },
  // Says whether the click on this square was used.
  square(target, playing) {
    if (playing) return picked && (attempt(target), true)
    start = target
    form.requestSubmit()
    return true
  },
  rook({ x, y, size, ready }) {
    if (rook.hidden === ready) {
      if (document.activeElement === rook) $('.mail').focus({ preventScroll: true })
      rook.hidden = !ready
      clearTimeout(hintTimer)
      picked = false
      if (ready) hintTimer = setTimeout(() => scene?.hint(1), 7000)
      else {
        grab = null
        scene?.hint(0)
        if (scene?.dropRook()) puzzle.textContent = ask // scrolled away with the rook in hand
      }
    }
    if (ready) {
      rook.style.width = `${size * 0.8}px`
      rook.style.height = `${size}px`
      rook.style.transform = `translate(${x - size * 0.4}px, ${y - size / 2}px)`
    }
  },
  mate() {
    puzzle.textContent = 'Checkmate. Well played. Now let’s talk.'
    ;[[2, 3], [4, 3], [6, 3], [2, 6]].forEach((square, i) => setTimeout(note, 250 + i * 120, ...square))
  },
  // The winning colours spread in a circle and repaint the text on their way.
  burst(x, y, r) {
    if (!root.classList.contains('burst')) {
      root.classList.add('burst')
      root.style.setProperty('--ground-2', themes.win.ground)
      root.style.setProperty('--ink-2', themes.win.ink)
    }
    root.style.setProperty('--r', `${r}px`)
    for (const el of touched) {
      const { left, top } = el.getBoundingClientRect()
      el.style.setProperty('--x', `${x - left}px`)
      el.style.setProperty('--y', `${y - top}px`)
    }
  },
  win: () => crown(true),
  unmate() {
    puzzle.textContent = ask
    crown(false)
  },
}

async function begin() {
  const { createScene } = await import('./scene.js')
  scene = await createScene({ canvas, page, images: [...document.querySelectorAll('.shot')], reduced, on })
  root.classList.add('gl')
  scene.layout()
  addEventListener('pointermove', scene.move, { passive: true })
  canvas.addEventListener('pointerdown', scene.press)
  canvas.addEventListener('click', scene.click)
  new ResizeObserver(() => scene.layout()).observe(document.body)
  addEventListener('resize', scene.layout)
}
// Without WebGL the page keeps its plain layout: big type, screenshots in the text.
begin().catch(error => { root.classList.add('flat'); console.warn('3D board not available:', error) })
