// The board. One fixed canvas behind the page. Almost everything on it is a pure function of
// scroll position (camera, colours, which move is being played), so it runs the same forwards,
// backwards and after a jump. Only touch (wobble, hops, the tour, the last move) runs on time.
import {
  BackSide, BasicShadowMap, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, CustomBlending, DirectionalLight, DoubleSide,
  ExtrudeGeometry, HalfFloatType, HemisphereLight, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  PMREMGenerator, PerspectiveCamera, Plane, PlaneGeometry, PointLight, Quaternion, Raycaster, SRGBColorSpace,
  Scene, ShaderChunk, ShadowMaterial, Shape, ShapeGeometry, Texture, Vector2, Vector3, Vector4, WebGLRenderTarget, WebGLRenderer,
} from 'three'
import { LAST, moves, pieces } from './game.js'
import { loadShapes } from './pieces.js'
import { labelFont, nameFont, themes } from './theme.js'

const RAD = Math.PI / 180
const FOV = 24
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const mix = (a, b, t) => a + (b - a) * t
const ramp = (v, a, b) => clamp((v - a) / (b - a))
const smooth = t => t * t * (3 - 2 * t)
const backOut = t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2
const cubicOut = t => 1 - (1 - t) ** 3
const world = ([file, rank]) => [file - 3.5, 3.5 - rank]

// Where the camera stands for each part of the page.
// at: point it looks at. az, el: angle around and above the board. w, h: what must fit in view.
// side: 1 leaves room for text on the left, -1 on the right. pan: nudge sideways,
// as a share of the screen. sun: [az, el].
const base = { at: [0, 0.3, 0], az: 0, el: 40, w: 9.5, h: 7, side: 1, pan: 0, sun: [-48, 34], army: 1, clear: 0, panel: -1, drift: 7 }
const views = {
  hero: { at: [0.5, 0, 3.5], el: 14, side: 0, sun: [-104, 30], army: 0, drift: 0 }, // size and place: page.spot()
  about: { at: [0.6, 0.5, 0.4], az: -33, el: 19, w: 8.6, h: 6, pan: 0.12, sun: [-40, 33] },
  work: { at: [-0.3, 0.45, 0], az: 24, el: 32, w: 9.2, h: 7, pan: 0.06, sun: [-12, 40] },
  tour: { at: [0, 0, 0.1], az: 12, el: 46, w: 9.8, h: 8.3, pan: 0.04, sun: [-30, 36], clear: 1, drift: 0 },
  getsubmate: { at: [0, 2.15, -5], az: -9, el: 11, w: 10.4, h: 7.2, sun: [-60, 40], panel: 0 },
  projectly: { at: [0, 2.2, -5], az: 9, el: 11, w: 9.8, h: 7.2, side: -1, sun: [40, 42], panel: 1 },
  tools: { at: [0, 2.15, -5], az: -5, el: 10, w: 10.4, h: 7.2, sun: [-60, 40], panel: 2 },
  results: { at: [0, 0.5, 0], az: 152, el: 20, w: 9.6, h: 6.4, side: -1, pan: -0.075, sun: [100, 34] },
  skills: { at: [0, 0.4, 0], az: 255, el: 28, w: 8.9, h: 7.6, pan: 0.055, sun: [200, 36] },
  education: { at: [0, 0.5, 0], az: 325, el: 22, w: 9.9, h: 6.6, side: -1, pan: -0.06, sun: [274, 34] },
  music: { at: [0, 0.2, 0.8], az: 360, el: 36, w: 9.6, h: 6.6, pan: 0.02, tray: 0, sun: [300, 30], drift: 0 },
  contact: { at: [0, 0.2, 0], az: 367, el: 37, w: 9.6, h: 7.4, pan: 0.035, tray: 0, sun: [318, 38], drift: 0 },
}

// Shadows as a big soft lamp casts them: sharp at the foot of a piece, wider and paler the further
// they fall. First look how far away the piece is that stands in the light, then blur by that much.
// The samples are turned by a random angle in every pixel, which reads as a smooth gradient.
const [SEEK, TAPS] = devicePixelRatio < 1.5 ? [32, 48] : [18, 40] // fine pixels hide the grain
ShaderChunk.shadowmap_pars_fragment = ShaderChunk.shadowmap_pars_fragment
  .replace('#ifdef USE_SHADOWMAP', `#ifdef USE_SHADOWMAP
    #ifdef PHYSICAL
      #define REACH 0.012
      #define SPREAD 0.2
    #else
      #define REACH 0.036
      #define SPREAD 0.4
    #endif
    vec2 disk( int i, float count, float spin ) {
      float angle = float( i ) * 2.39996323 + spin;
      return vec2( cos( angle ), sin( angle ) ) * sqrt( float( i ) / count ); // the first one is the middle
    }
    float lamp( sampler2D map, vec3 at, float zoom ) {
      float spin = fract( sin( dot( gl_FragCoord.xy, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) * PI2;
      float sum = 0.0, blockers = 0.0, lit = 0.0;
      for ( int i = 0; i < ${SEEK}; i ++ ) {
        float depth = textureLod( map, at.xy + disk( i, ${SEEK}.0, spin ) * REACH * zoom, 0.0 ).r;
        if ( depth < at.z ) { sum += depth; blockers ++; }
      }
      if ( blockers == 0.0 ) return 1.0;
      if ( blockers == ${SEEK}.0 ) return 0.0;
      float blur = clamp( ( at.z - sum / blockers ) * SPREAD, 0.0008, REACH ) * zoom;
      for ( int i = 0; i < ${TAPS}; i ++ ) lit += step( at.z, textureLod( map, at.xy + disk( i, ${TAPS}.0, spin ) * blur, 0.0 ).r );
      return lit / ${TAPS}.0;
    }`)
  .replace('shadow = step( shadowCoord.z, depth );', 'shadow = lamp( shadowMap, shadowCoord.xyz, shadowRadius );')

export async function createScene({ canvas, page, images, reduced, on }) {
  const shapes = await loadShapes()
  await Promise.all([labelFont(40), nameFont].map(font => document.fonts.load(font))).catch(() => {})

  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = BasicShadowMap
  renderer.autoClear = false
  const scene = new Scene()
  const camera = new PerspectiveCamera(FOV, 1, 1, 90)

  // ---------- Light ----------
  const sun = new DirectionalLight()
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(Math.min(renderer.capabilities.maxTextureSize, innerWidth < 700 ? 1536 : 3072))
  Object.assign(sun.shadow.camera, { near: 4, far: 44 })
  const sky = new HemisphereLight()
  const screenGlow = new PointLight('#ffffff', 0, 16, 1.6)
  screenGlow.position.set(0, 2.4, -4.6)
  scene.add(sun, sun.target, sky, screenGlow)

  // ---------- Colour ----------
  // The top edge of a section is a line across the screen. Whatever is drawn below it already
  // wears the colours of that section, so the board is repainted exactly where the page changes.
  // `burst` does the same inside a circle once the game is won. Both are in canvas pixels.
  // `risen`: at the start there are no squares on the table, they come up with the pieces.
  const edge = { value: 0 }, burst = { value: new Vector3(0, 0, -9) }, risen = { value: 0 }
  const painted = [], color = new Color()
  // `pick` takes a theme and returns the colour of this material in it, or [colour, opacity].
  function paint(material, pick) {
    const next = { value: new Vector4() }
    material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, { edge, burst, next, risen })
      shader.vertexShader = shader.vertexShader
        .replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_COLOR\nvNextColor = nextColor;\n#endif')
        .replace('void main() {', '#ifdef USE_COLOR\nattribute vec3 nextColor;\nvarying vec3 vNextColor;\n#endif\nvoid main() {')
      shader.fragmentShader = shader.fragmentShader
        .replace('void main() {', `uniform float edge;
          uniform vec3 burst;
          uniform vec4 next;
          #ifdef USE_COLOR
          varying vec3 vNextColor;
          uniform float risen;
          #endif
          float fresh() {
            return max(smoothstep(-0.5, 0.5, edge - gl_FragCoord.y), smoothstep(-1.0, 1.0, burst.z - distance(gl_FragCoord.xy, burst.xy)));
          }
          void main() {`)
        .replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = mix( vec4( diffuse, opacity ), next, fresh() );')
        .replace('#include <color_fragment>', '#ifdef USE_COLOR\ndiffuseColor.rgb = mix( diffuseColor.rgb, mix( vColor.rgb, vNextColor, fresh() ), risen );\n#endif')
        .replace('gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );', 'gl_FragColor = mix( vec4( color, opacity ), next, fresh() );\ngl_FragColor.a *= 1.0 - getShadowMask();')
    }
    painted.push([material, material.userData.next = next.value, pick])
    return material
  }

  // ---------- Board ----------
  // The ground is unlit, so its colour matches the page exactly. Shadows are a separate layer.
  const flat = o => new MeshBasicMaterial(o)
  const lay = (geometry, material, y, order) => {
    const m = new Mesh(geometry, material)
    m.position.y = y
    m.renderOrder = order
    scene.add(m)
    return m
  }
  const floor = (w, h = w) => new PlaneGeometry(w, h).rotateX(-Math.PI / 2)

  // The table is polished: it shows once more, upside down, what stands on it.
  const mirror = new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 }), shine = { value: new Vector3() }
  const below = new PerspectiveCamera(), under = new Matrix4().makeScale(1, -1, 1), swap = new Matrix4().makeScale(-1, 1, 1)
  below.matrixWorldAutoUpdate = false
  below.layers.set(1)
  for (const light of [sun, sky, screenGlow]) light.layers.enable(1)
  const polished = material => patched(material, shader => {
    Object.assign(shader.uniforms, { mirror: { value: mirror.texture }, shine })
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'uniform sampler2D mirror;\nuniform vec3 shine;\nvoid main() {')
      .replace('#include <opaque_fragment>', `vec4 seen = texture2D( mirror, vec2( 1.0 - gl_FragCoord.x * shine.x, gl_FragCoord.y * shine.y ) ) * shine.z * diffuseColor.a;
        outgoingLight = outgoingLight * ( 1.0 - seen.a ) + seen.rgb;
        #include <opaque_fragment>`)
  })

  lay(floor(300), polished(paint(flat(), t => [t.ground, t.polish])), 0, -3)
  const squares = lay(boardSquares(), polished(paint(flat({ vertexColors: true, depthWrite: false }), t => [t.ground, t.polish])), 0.0004, -2)
  const labels = lay(floor(10), paint(flat({ map: boardLabels(), transparent: true, depthWrite: false }), t => t.ink), 0.0012, 1)
  lay(floor(30), grainy(paint(flat({ map: radial(), transparent: true, depthWrite: false }), t => ['#ffffff', t.glow])), 0.0008, 0)
  const shadows = lay(floor(60), paint(new ShadowMaterial({ transparent: true, depthWrite: false }), t => ['#000000', t.shade]), 0.003, 4)
  shadows.receiveShadow = true

  const marks = instanced(floor(1), paint(flat({ transparent: true, depthWrite: false }), t => t.ink), 64, 0.0016, 2)
  const thread = instanced(new BoxGeometry(1, 0.004, 0.035), paint(flat({ transparent: true, depthWrite: false }), t => t.ground), 64, 0.002, 3)
  const contact = instanced(floor(1), paint(flat({ map: radial(), transparent: true, depthWrite: false }), t => ['#000000', 0.5]), 48, 0.0025, 3)
  marks.frustumCulled = thread.frustumCulled = contact.frustumCulled = false

  function instanced(geometry, material, count, y, order) {
    const m = new InstancedMesh(geometry, material, count)
    m.position.y = y
    m.renderOrder = order
    for (let i = 0; i < count; i++) m.setMatrixAt(i, new Matrix4().makeScale(0, 0, 0))
    scene.add(m)
    return m
  }

  // ---------- Pieces ----------
  // White is porcelain, black is the lacquer of a piano. Bishops need their own for the cut.
  const porcelain = () => paint(new MeshPhysicalMaterial({ roughness: 0.6, specularIntensity: 0.4, clearcoat: 0.3, clearcoatRoughness: 0.35 }), t => t.white)
  const lacquer = () => paint(new MeshPhysicalMaterial({ roughness: 0.5, specularIntensity: 0.1, clearcoat: 1, clearcoatRoughness: 0.06 }), t => t.black)
  const coats = {
    white: porcelain(), black: lacquer(), whiteB: slotted(porcelain()), blackB: slotted(lacquer()),
    frame: new MeshPhysicalMaterial({ color: '#0c0c0c', roughness: 0.4 }),
  }
  // What shows in their surface: white pieces stand in a bright studio, black ones in a dark one.
  function furnish() {
    const pmrem = new PMREMGenerator(renderer)
    const bright = pmrem.fromScene(studio('#828282'), 0.03).texture, dim = pmrem.fromScene(studio('#1c1c1c'), 0.02).texture
    for (const name in coats) coats[name].envMap = name.startsWith('white') ? bright : dim
    pmrem.dispose()
    wake()
  }

  // An actor is anything standing on the board that can be nudged.
  const actors = []
  const actor = (geometry, material, x, z, extra) => {
    const mesh = new Mesh(geometry, material)
    mesh.castShadow = mesh.receiveShadow = true
    geometry.computeBoundingBox()
    const size = geometry.boundingBox.max
    const a = { mesh, x, z, y: 0, up: 1, height: size.y, r: Math.min(0.375, size.x), tilt: [0, 0], spin: [0, 0], hop: 0, lift: 0, fall: 0, ...extra }
    mesh.position.set(x, -9, z)
    mesh.layers.enable(1)
    scene.add(mesh)
    actors.push(a)
    return a
  }

  for (const [i, p] of pieces.entries()) {
    const spots = p.at.map(s => s.tray === undefined ? world(s) : [5.05 + 0.82 * (s.tray % 2), (p.white ? -3.3 : 3.3) + (p.white ? 1 : -1) * 0.86 * (s.tray >> 1)])
    const [x, z] = spots[2]
    const a = actor(shapes[p.type], coats[(p.white ? 'white' : 'black') + (p.type === 'B' ? 'B' : '')], x, z, {
      piece: p, spots,
      delay: clamp(Math.hypot(x, z * 0.8) / 6 + ((i * 7) % 5) * 0.03),
    })
    const face = p.type === 'N' ? 90 : p.type === 'B' ? 50 : 0
    a.mesh.rotation.y = ((p.white ? face : -face) + ((i * 37) % 17) - 8) * RAD
    a.turn = a.home = a.mesh.rotation.y
  }
  const find = (type, white, squareAtStart) => actors.find(a => a.piece?.type === type && a.piece.white === white && String(a.piece.at[0]) === String(squareAtStart))
  const tourKnight = find('N', true, [1, 0])
  const lastRook = find('R', true, [7, 0])
  const blackKing = find('K', false, [4, 7])
  const whiteKing = find('K', true, [4, 0]) // alone on the first screen

  // ---------- The name ----------
  // The page has the name as text. Both words are printed here once more, in the same place but
  // behind the king, and the page then hides its own. They shrink into the header on scroll.
  const name = document.querySelector('.name')
  const words = [...document.querySelectorAll('.hero h1 span')].map(el => {
    const sheet = document.createElement('canvas'), print = new CanvasTexture(sheet)
    const plate = lay(new PlaneGeometry(2, 2), patched(paint(flat({ map: print, blending: CustomBlending, depthTest: false, depthWrite: false }), t => t.ink), shader => {
      shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', 'vec4 mvPosition = modelMatrix * vec4( position, 1.0 );\ngl_Position = mvPosition;')
    }), 0, -1)
    plate.frustumCulled = false
    return { el, sheet, print, plate }
  })
  function printName() {
    const ratio = renderer.getPixelRatio(), whole = v => Math.round(v * ratio) / ratio, range = document.createRange()
    const place = (node, i) => { range.setStart(node, i); range.setEnd(node, i + 1); return range.getBoundingClientRect() }
    const small = parseFloat(getComputedStyle(name).fontSize)
    let from = 0 // where this word starts in the header
    for (const word of words) {
      const { el: { firstChild: text, lastChild: mark }, sheet, print } = word, g = sheet.getContext('2d')
      const { fontWeight, fontSize, fontFamily } = getComputedStyle(word.el), size = parseFloat(fontSize), pad = whole(size * 0.1)
      word.x = whole(place(text, 0).left)
      word.y = whole(mark.getBoundingClientRect().bottom + scrollY)
      word.rise = whole(size) // from the top edge of the sheet to the baseline
      word.pad = pad
      sheet.width = Math.ceil((mark.getBoundingClientRect().left - word.x + 2 * pad) * ratio)
      sheet.height = Math.ceil(word.rise * 1.1 * ratio)
      g.scale(ratio, ratio)
      g.fillStyle = '#fff'
      g.font = `${fontWeight} ${fontSize} ${fontFamily}`
      for (let i = 0; i < text.length; i++) g.fillText(text.data[i], place(text, i).left - word.x + pad, word.rise)
      const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = g.measureText(text.data), { left, top, height } = place(name.firstChild, from)
      const end = place(name.firstChild, from + text.length - 1).right
      word.goal = { x: left, y: top + height / 2 + (up - down) / 2 / size * small, across: (end - left) / (mark.getBoundingClientRect().left - place(text, 0).left), up: small / size }
      from += text.length + 1
      print.dispose()
      print.needsUpdate = true
    }
  }

  // ---------- Project screens ----------
  const screens = images.map(image => {
    const w = 8, h = 5, group = new Mesh(slab(w, h, 0.22), coats.frame)
    group.castShadow = true
    // On the page the picture is one pixel wide, and then it would get no smaller versions. A copy
    // outside of the page has its true size. It loads after everything the first screen needs.
    const picture = Object.assign(new Image(), { src: image.src }), map = new Texture(picture)
    map.colorSpace = SRGBColorSpace
    map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
    picture.decode().then(() => { map.needsUpdate = true; wake() }).catch(() => {})
    const face = new Mesh(glass(w - 0.24, h - 0.24, 0.12), flat({ map }))
    const haze = new Mesh(face.geometry, blurred(flat({ map })))
    face.position.set(0, h / 2, 0.115)
    haze.position.copy(face.position)
    group.add(face, haze)
    group.layers.enable(1)
    haze.layers.set(1) // only seen in the table
    group.position.set(0, -h - 0.5, -6.6)
    scene.add(group)
    return { group, h, glow: new Color(image.dataset.glow) }
  })

  // ---------- Scroll to state ----------
  let keys = [], sections = [], W = 1, H = 1, stale = true

  function resolve(name, ply, drift, free, spot) {
    const v = { ...base, ...views[name] }
    // Middle and size of the free space on the screen, as shares of its width and height.
    const [cx, cy, aw, ah] = spot ? [spot.x / W, spot.y / H] : free ? [0.5, (free[0] + free[1]) / 2 / H, 0.98, (free[1] - free[0]) / H]
      : [0.5 + v.side * 0.2 + v.pan, 0.52, 0.56, 0.9]
    const tan = Math.tan((FOV / 2) * RAD)
    return {
      x: v.at[0], y: v.at[1], z: v.at[2], az: v.az + drift * v.drift, el: v.el,
      dist: spot ? H / (2 * tan * spot.unit) : Math.max(v.w / (2 * tan * (W / H) * aw), v.h / (2 * tan * ah)),
      cx, cy, sunAz: v.sun[0], sunEl: v.sun[1], army: v.army, clear: v.clear,
      ...Object.fromEntries(images.map((_, i) => [`screen${i}`, +(v.panel === i)])),
      // Captured pieces stand to the right of the board, unless the text is there.
      tray: v.tray ?? +(v.side >= 0 || page.stacked),
      last: +(name === 'contact'), music: +(name === 'music'), ply,
    }
  }

  // Resizing clears the canvas, so it waits for the start of the next frame.
  const layout = () => { stale = true; wake() }

  function fit() {
    stale = false
    W = canvas.clientWidth
    H = canvas.clientHeight
    // Never more than six million pixels, however large and sharp the screen is.
    const sharp = Math.min(devicePixelRatio, W < 700 ? 1.75 : 2, Math.max(1, Math.sqrt(6e6 / (W * H))))
    renderer.setPixelRatio(Math.max(0.6, sharp * quality))
    renderer.setSize(W, H, false)
    mirror.setSize(canvas.width >> 1, canvas.height >> 1)
    camera.aspect = W / H
    sections = page.stops()
    printName()
    keys = sections.flatMap(({ view, ply: [a, b], start, end, free, spot }) => [
      { y: start, state: resolve(view, a, -0.5, free, spot) },
      { y: Math.max(end, start + 1), state: resolve(view, b, 0.5, free, spot) },
    ])
  }

  function stateAt(y) {
    let i = 0
    while (i < keys.length - 2 && y >= keys[i + 1].y) i++
    const a = keys[i], b = keys[i + 1]
    const t = ramp(y, a.y, b.y), moving = i % 2 === 1
    if (reduced && moving) return t < 0.5 ? a.state : b.state
    const e = moving ? smooth(t) : t, out = {}
    // The game begins once the pieces are there.
    for (const k in a.state) out[k] = mix(a.state[k], b.state[k], k !== 'ply' ? e : a.state.army ? t : ramp(t, 0.7, 1))
    return out
  }

  // ---------- Time-based state ----------
  const pointer = { x: 0, y: 0, sx: 0, sy: 0, hit: null, time: 0, touch: false, held: false, file: -1 }
  const lit = new Float32Array(64) // squares under the pointer or under a struck file
  const tour = { path: null, hop: 0, count: 0, at: null, marked: new Float32Array(64), shown: new Float32Array(64), done: null }
  const finale = { drag: null, mated: false, mate: 0, fall: 0, win: 0, hint: 0 }
  let intro = reduced || scrollY > innerHeight * 0.4 ? 1 : -0.12 // a moment for the board to appear
  let playhead = -1
  let quality = 1, steady = false, printed = -1, pace = 16, tried = 0, frames = 0, awakeUntil = 0, last = 0, shownPly = -1, state = null, s = null
  const wake = (ms = 700) => { awakeUntil = Math.max(awakeUntil, performance.now() + ms) }

  // ---------- Pointer ----------
  const ray = new Raycaster(), plane = new Plane(new Vector3(0, 1, 0), 0), ndc = new Vector2(), hit = new Vector3()
  function groundAt(clientX, clientY, height = 0) {
    ndc.set((clientX / W) * 2 - 1, 1 - (clientY / H) * 2)
    ray.setFromCamera(ndc, camera)
    plane.constant = -height
    return ray.ray.intersectPlane(plane, hit) ? [hit.x, hit.z] : null
  }
  const nearest = (p, reach) => {
    let best = null, d = reach
    for (const a of actors) {
      const q = Math.hypot(a.mesh.position.x - p[0], a.mesh.position.z - p[1])
      if (a.up > 0.9 && q < d) { best = a; d = q }
    }
    return best
  }

  function move(e) {
    pointer.x = (e.clientX / W) * 2 - 1
    pointer.y = (e.clientY / H) * 2 - 1
    const now = performance.now(), p = groundAt(e.clientX, e.clientY, 0.4)
    if (p && pointer.hit && e.pointerType !== 'touch' && !finale.drag) {
      const dt = Math.max(8, now - pointer.time) / 1000
      const vx = clamp((p[0] - pointer.hit[0]) / dt, -14, 14), vz = clamp((p[1] - pointer.hit[1]) / dt, -14, 14)
      const [ax, az] = pointer.hit, ex = p[0] - ax, ez = p[1] - az, len = ex * ex + ez * ez || 1
      for (const a of actors) {
        if (a.up < 0.9) continue
        const { x, z } = a.mesh.position
        const t = clamp(((x - ax) * ex + (z - az) * ez) / len)
        const d = Math.hypot(ax + ex * t - x, az + ez * t - z)
        if (d < 0.45) {
          const push = (1 - d / 0.45) * 0.42
          a.spin[0] += vz * push
          a.spin[1] -= vx * push
        }
      }
    }
    // The pointer inks the squares it crosses, but not through the name on the first screen.
    const under = groundAt(e.clientX, e.clientY), square = under && squareAt(under)
    if (square && onBoard(square) && e.pointerType !== 'touch' && s?.music < 0.1 && s.army > 0.9) {
      lit[square[0] + 8 * square[1]] = 1
    }
    pointer.hit = p
    pointer.time = now
    pointer.held &&= e.buttons > 0
    if (pointer.held) strikeAt(e)
    wake()
  }

  // In the music section the board is a keyboard: press a square, or drag across the files.
  function press(e) {
    pointer.touch = e.pointerType === 'touch'
    pointer.held = !pointer.touch && s?.music > 0.9
    pointer.file = -1
    if (pointer.held) strikeAt(e)
  }
  function strikeAt(e) {
    const p = groundAt(e.clientX, e.clientY), square = p && squareAt(p)
    if (!square || !onBoard(square) || square[0] === pointer.file) return
    pointer.file = square[0]
    on.strike()
    strike(square)
  }
  // The file lights up and everything standing on it jumps.
  function strike([file, rank]) {
    for (let r = 0; r < 8; r++) lit[file + 8 * r] = Math.max(lit[file + 8 * r], 1 - Math.abs(r - rank) * 0.09)
    for (const a of actors) {
      if (a.up > 0.9 && Math.abs(a.mesh.position.x + 3.5 - file) < 0.2) a.lift = Math.max(a.lift, 2.6 - Math.abs(3.5 - a.mesh.position.z - rank) * 0.2)
    }
    on.note(file, rank)
    wake(1200)
  }

  const squareAt = ([x, z]) => [Math.floor(x + 4), Math.floor(4 - z)]
  const onBoard = square => square.every(v => v >= 0 && v < 8)

  function click(e) {
    const p = s && groundAt(e.clientX, e.clientY)
    if (!p) return
    const square = squareAt(p), playing = s.last > 0.9
    if (s.music > 0.9) return pointer.touch && strikeAt(e)
    if ((playing || s.clear > 0.8) && onBoard(square) && on.square(square, playing)) return
    const a = s.army < 0.1 ? ray.intersectObject(whiteKing.mesh).length && whiteKing : nearest(groundAt(e.clientX, e.clientY, 0.35) ?? p, 0.5)
    if (a && !(a === lastRook && playing)) {
      a.lift = 3.4
      on.note(clamp(Math.round(a.mesh.position.x + 3.5), 0, 7))
      wake()
    }
  }

  // ---------- Knight's tour ----------
  function startTour(path) {
    tour.marked.fill(0)
    // The way to the first square. A knight in the middle of a hop lands before it sets off.
    const i = Math.floor(tour.hop), way = tour.path?.slice(i, i + 2) ?? [tour.at ?? [2, 2]]
    if (String(way.at(-1)) === String(path[0])) way.pop()
    tour.path = [...way, ...path]
    tour.count = way.length
    tour.hop -= i
    tour.home = false
    if (!tour.count) tour.marked[path[0][0] + 8 * path[0][1]] = 1
    wake()
    return new Promise(resolve => { tour.done?.(); tour.done = resolve })
  }

  function stepTour(dt) {
    const away = s.clear < 0.5
    if (away && tour.at && !tour.home) {
      tour.done?.()
      tour.done = null
      tour.marked.fill(0)
      tour.path = [tour.at, [2, 2]]
      tour.hop = 0
      tour.home = true
    }
    if (tour.path) {
      const before = Math.floor(tour.hop), end = tour.path.length - 1
      tour.hop = reduced ? end : Math.min(end, tour.hop + dt * (tour.home ? 3 : Math.min(9, 3.5 + tour.hop * 0.35)))
      for (let i = before + 1; i <= Math.floor(tour.hop); i++) {
        const [f, r] = tour.path[i]
        if (!tour.home && i >= tour.count) {
          tour.marked[f + 8 * r] = 1
          if (!reduced || i === end) on.note(f, r) // all hops at once would be all notes at once
        }
      }
      const i = Math.min(end, Math.floor(tour.hop))
      tour.at = tour.path[i]
      if (tour.hop >= end) {
        if (tour.home) { tour.at = null; tour.home = false }
        if (!tour.at) tour.path = null
        tour.done?.()
        tour.done = null
      } else wake()
    }
    // On an empty board the knight stands in profile, and turns to face every hop.
    let face = s.clear > 0.5 ? -0.5 : tourKnight.home
    if (tour.path && tour.hop < tour.path.length - 1) {
      const i = Math.floor(tour.hop), a = world(tour.path[i]), b = world(tour.path[i + 1])
      face = Math.atan2(a[1] - b[1], b[0] - a[0])
    }
    const turn = Math.atan2(Math.sin(face - tourKnight.turn), Math.cos(face - tourKnight.turn))
    if (Math.abs(turn) > 0.004) { tourKnight.turn += turn * (1 - Math.exp(-dt * 11)); wake() }
    // Squares fill in, the thread follows the hops.
    let busy = false
    for (let i = 0; i < 64; i++) {
      if (lit[i]) { lit[i] = lit[i] < 0.02 ? 0 : lit[i] * Math.exp(-dt * 3); busy = true }
      const d = tour.marked[i] - tour.shown[i]
      if (Math.abs(d) < 0.002) { tour.shown[i] = tour.marked[i]; continue }
      tour.shown[i] += d * (1 - Math.exp(-dt * 14))
      busy = true
    }
    if (busy) wake()
  }

  function tourPosition() {
    if (!tour.path) return null
    const i = Math.min(tour.path.length - 1, Math.floor(tour.hop)), f = tour.hop - i
    const a = world(tour.path[i]), b = world(tour.path[Math.min(tour.path.length - 1, i + 1)])
    const e = smooth(f)
    return [mix(a[0], b[0], e), mix(a[1], b[1], e), 4 * f * (1 - f) * 0.62]
  }

  // ---------- The last move ----------
  const rookHome = lastRook.spots[LAST - 1], rookGoal = lastRook.spots[LAST]
  // Without a point the rook is only picked up where it stands.
  function dragRook(clientX, clientY) {
    const p = clientX === undefined ? rookHome : groundAt(clientX, clientY, 0.35)
    if (!p || finale.mated) return
    finale.back = null
    finale.drag = [clamp(p[0], -4.4, 4.4), clamp(p[1], -4.4, 4.4)]
    wake()
  }
  // Lets go of the rook and says over which square, if any. It slides home unless playMate() follows.
  function dropRook() {
    const at = finale.drag
    if (!at) return null
    finale.back = [...at, 0]
    finale.drag = null
    wake()
    const square = squareAt(at)
    if (Math.hypot(at[0] - rookGoal[0], at[1] - rookGoal[1]) < 0.85) return [3, 7]
    return onBoard(square) ? square : null
  }
  function playMate() {
    if (finale.mated) return
    finale.mated = true
    finale.from = finale.back ?? finale.drag ?? rookHome
    finale.back = finale.drag = null
    finale.mate = 0
    wake(4000)
  }
  function stepFinale(dt) {
    const rate = reduced ? 99 : 1
    if (finale.mated && s.last < 0.4) {
      // Scrolling away: the king gets up. Once the section has left the screen, the board is
      // set for another try, so nobody sees its colours change back.
      finale.fall = Math.max(0, finale.fall - dt * 3 * rate)
      if (finale.fall) wake()
      else if (sections.at(-1).top - page.scroll() >= H) {
        Object.assign(finale, { mated: false, mate: 0, win: 0, told: false })
        on.unmate()
      }
    } else if (finale.mated) {
      const before = finale.mate
      finale.mate = Math.min(1, finale.mate + dt * 1.9 * rate)
      if (before < 1 && finale.mate === 1) on.mate()
      if (finale.mate === 1) finale.fall = Math.min(1, finale.fall + dt * 1.15 * rate)
      if (finale.fall > 0.35) finale.win = Math.min(1, finale.win + dt * 0.85 * rate)
      if (finale.win < 1) wake()
    }
    if (finale.back) {
      finale.back[2] = Math.min(1, finale.back[2] + dt * 3.2)
      if (finale.back[2] === 1) finale.back = null
      wake()
    }
  }

  // ---------- Drawing one frame ----------
  let from = null, to = null
  // Which colours are on screen, and where the line between them runs.
  function dress() {
    const y = page.scroll(), theme = ({ view }) => themes[view === 'contact' && finale.win === 1 ? 'win' : view]
    let i = 0
    while (i < sections.length - 1 && sections[i + 1].top <= y + 1) i++ // browsers may stop a pixel short
    const line = i + 1 < sections.length ? Math.min(H, sections[i + 1].top - y) : H
    if (line < H && finale.win) finale.win = 1 // scrolled away during the burst
    if (finale.win === 1 && !finale.told) { finale.told = true; on.win() }
    const winning = finale.win > 0 && finale.win < 1
    repaint(theme(sections[i]), winning ? themes.win : line < H ? theme(sections[i + 1]) : theme(sections[i]))
    const ratio = renderer.getPixelRatio()
    edge.value = (H - line) * ratio
    if (winning) {
      const at = v3.copy(blackKing.mesh.position).project(camera)
      const x = (at.x + 1) / 2 * W, y = (at.y + 1) / 2 * H, r = Math.hypot(W, H) * smooth(finale.win)
      burst.value.set(x, y, r).multiplyScalar(ratio)
      on.burst(x, H - y, r)
    } else burst.value.z = -9
    return winning ? smooth(finale.win) : 1 - line / H
  }
  function repaint(a, b) {
    if (a === from && b === to) return
    from = a
    to = b
    for (const [material, next, pick] of painted) {
      const [now, alpha = 1] = [pick(a)].flat(), [then, beta = 1] = [pick(b)].flat()
      material.color.set(now)
      material.opacity = alpha
      color.set(then)
      next.set(color.r, color.g, color.b, beta)
    }
    for (const [theme, name] of [[a, 'color'], [b, 'nextColor']]) {
      const attribute = squares.geometry.attributes[name]
      for (let i = 0; i < 64; i++) {
        color.set((i + (i >> 3)) % 2 ? theme.board : theme.ground)
        for (let v = 0; v < 6; v++) attribute.setXYZ(i * 6 + v, color.r, color.g, color.b)
      }
      attribute.needsUpdate = true
    }
  }

  // At the start the king is set down on the table: 1 is up in the air, 0 is standing.
  const aloft = () => 1 - cubicOut(ramp(intro, 0.16, 0.62))

  // Light cannot be split along a line, so it follows the section that fills more of the screen.
  function light(t) {
    const at = key => mix(from[key], to[key], t)
    sun.intensity = at('sun')
    sky.intensity = at('sky')
    sky.groundColor.set(from.ground).lerp(color.set(to.ground), t)
    coats.white.envMapIntensity = coats.whiteB.envMapIntensity = at('satin')
    coats.black.envMapIntensity = coats.blackB.envMapIntensity = at('gloss')

    // The pointer moves the sun, and the shadows swing with it.
    const rise = cubicOut(clamp(intro))
    const az = (s.sunAz + pointer.sx * 16 - (1 - rise) * 46) * RAD
    const el = clamp(s.sunEl - pointer.sy * 7 - (1 - rise) * 15, 11, 70) * RAD
    sun.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(22)
    // Alone, the king gets the whole shadow map, because he is that much larger on the screen.
    const all = Math.max(ramp(s.army, 0, 0.25), aloft()), room = mix(1.4, 8, all), lens = sun.shadow.camera
    sun.target.position.set(whiteKing.x, 0.8, whiteKing.z).multiplyScalar(1 - all)
    sun.position.add(sun.target.position)
    Object.assign(sun.shadow, { radius: 8 / room, bias: -0.00005 * room, normalBias: 0.00225 * room })
    if (lens.right !== room) {
      Object.assign(lens, { left: -room, right: room, top: room, bottom: -room })
      lens.updateProjectionMatrix()
    }
  }

  function look() {
    const open = (1 - cubicOut(clamp(intro))) * 16
    const az = (s.az + pointer.sx * 2.6) * RAD, el = clamp(s.el - pointer.sy * 1.6 + open, 6, 86) * RAD
    const d = s.dist * (1 + open * 0.008)
    camera.position.set(s.x + d * Math.sin(az) * Math.cos(el), s.y + d * Math.sin(el), s.z + d * Math.cos(az) * Math.cos(el))
    camera.lookAt(s.x, s.y, s.z)
    camera.setViewOffset(W, H, (0.5 - s.cx) * W, (0.5 - s.cy) * H, W, H)
    camera.updateMatrixWorld()
  }

  const m4 = new Matrix4(), q = new Quaternion(), v3 = new Vector3(), scale = new Vector3(), axisY = new Vector3(0, 1, 0), v4 = new Vector4(), corner = new Vector4()

  function stand(dt) {
    // Scrolling picks the move, time plays it out. So a piece never stops in mid-air.
    const target = Math.round(s.ply), gap = target - playhead
    if (playhead < 0 || reduced) playhead = target
    else if (gap) {
      playhead += Math.sign(gap) * Math.min(Math.abs(gap), dt * Math.max(1.9, Math.abs(gap) * 3))
      wake()
    }
    const ply = clamp(playhead + finale.mate * ramp(s.last, 0.4, 1), 0, LAST)
    const n = Math.min(LAST - 1, Math.floor(ply)), f = ply - n
    const knightSpot = tourPosition()
    let blobs = 0, restless = false

    for (const a of actors) {
      let { x, z } = a, y = 0
      const from = a.spots[n], to = a.spots[n + 1]
      ;[x, z] = from
      if (from[0] !== to[0] || from[1] !== to[1]) {
        const taken = a.piece.at[n + 1].tray !== undefined
        const k = taken ? smooth(ramp(f, 0.38, 1)) : smooth(ramp(f, 0, 0.82))
        const leap = taken ? 1.5 : a.piece.type === 'N' || moves[n][0].includes('x') || moves[n][0] === 'O-O-O' && a.piece.type === 'R' ? 0.85 : 0.16
        x = mix(from[0], to[0], k)
        z = mix(from[1], to[1], k)
        y = 4 * k * (1 - k) * leap
      }
      a.up = a === whiteKing ? 1 : backOut(smooth(ramp(s.army, 0.25 + a.delay * 0.4, 0.6 + a.delay * 0.4)))
      if (a.piece.at[n + (f > 0.38 ? 1 : 0)].tray !== undefined) a.up *= smooth(s.tray)
      if (a === whiteKing) {
        y += aloft() * s.cy * s.dist * 0.55 // from above the top edge of the screen
        a.turn = a.home - 0.55 * (1 - smooth(s.army)) // so that the cross catches the light
      }
      if (a !== tourKnight) a.up *= 1 - smooth(ramp(s.clear, a.delay * 0.4, 0.55 + a.delay * 0.4))
      if (a === tourKnight && knightSpot) [x, z, y] = knightSpot
      if (a === lastRook) {
        if (finale.drag) [x, z, y] = [...finale.drag, 0.28]
        else if (finale.back) {
          const k = smooth(finale.back[2])
          ;[x, z, y] = [mix(finale.back[0], rookHome[0], k), mix(finale.back[1], rookHome[1], k), 0.28 * (1 - k) + 1.2 * k * (1 - k)]
        } else if (finale.mated && finale.mate < 1) {
          const k = smooth(finale.mate)
          ;[x, z, y] = [mix(finale.from[0], rookGoal[0], k), mix(finale.from[1], rookGoal[1], k), 0.28 * (1 - k) + 0.5 * k * (1 - k)]
        }
      }

      // Weighted base: a nudge tips the piece, a spring brings it back.
      if (a.lift || a.hop) {
        a.hop += a.lift * dt
        a.lift -= 15 * dt
        if (a.hop <= 0) { a.hop = 0; a.lift = 0; a.spin[0] += 0.7 }
        restless = true
      }
      for (const i of [0, 1]) {
        if (!a.tilt[i] && !a.spin[i]) continue
        a.spin[i] += (-190 * a.tilt[i] - 6.5 * a.spin[i]) * dt
        a.tilt[i] = clamp(a.tilt[i] + a.spin[i] * dt, -0.3, 0.3)
        if (Math.abs(a.tilt[i]) < 0.0008 && Math.abs(a.spin[i]) < 0.01) a.tilt[i] = a.spin[i] = 0
        else restless = true
      }

      const visible = a.up > 0.01
      a.mesh.visible = visible
      if (!visible) continue
      const rock = a.r * Math.hypot(...a.tilt) * 0.8
      a.mesh.position.set(x, y + a.hop + rock - (1 - a.up) * (a.height + 0.06), z)
      a.mesh.rotation.set(a.tilt[0], a.turn ?? 0, a.tilt[1])

      if (a === blackKing && finale.fall) {
        // The king tips over the edge of its base towards d7, the free square, and settles.
        const t = finale.fall, bounce = t < 0.62 ? (t / 0.62) ** 2 : 1 - 0.07 * Math.sin(((t - 0.62) / 0.38) * Math.PI)
        const angle = bounce * 95 * RAD, along = a.r * (1 - Math.cos(angle)) * Math.SQRT1_2
        a.mesh.quaternion.setFromAxisAngle(v3.set(Math.SQRT1_2, 0, Math.SQRT1_2), angle)
        a.mesh.position.add(v3.set(-along, a.r * Math.sin(angle), along))
      }

      // The dark spot right under a piece. Alone on the table, the king has it only where he touches it.
      const soft = clamp(1 - (y + a.hop) * (s.army < 0.1 ? 12 : 1.1)) * clamp(a.up)
      if (soft > 0.02 && blobs < 48) {
        const w = a.r * 3.1 * soft
        contact.setMatrixAt(blobs++, m4.compose(v3.set(x, 0, z), q.identity(), scale.set(w, 1, w)))
      }
    }
    for (let i = blobs; i < contact.count; i++) contact.setMatrixAt(i, m4.makeScale(0, 0, 0))
    contact.instanceMatrix.needsUpdate = true
    if (restless) wake()

    // Move sounds and the score sheet.
    const now = Math.floor(ply + 0.2)
    if (now !== shownPly) {
      if (shownPly >= 0 && now === shownPly + 1 && s.army > 0.9) {
        const to = moves[now - 1][1]
        on.note(to.charCodeAt(2) - 97, to.charCodeAt(3) - 49)
      }
      shownPly = now
      on.ply(now)
    }
  }

  function decorate(time) {
    // Tour squares, or the target squares of the last move.
    const showTargets = s.last > 0.9 && !finale.mated
    for (let i = 0; i < 64; i++) {
      const file = i % 8, rank = i >> 3
      let size = Math.max(tour.shown[i], Math.sqrt(lit[i]))
      if (showTargets && file === 3 && rank === 7) {
        const pulse = reduced ? 1 : 0.86 + 0.14 * Math.sin(time * 0.0042)
        size = finale.drag || finale.hint ? pulse : 0
        if (size) wake()
      }
      if (finale.mated && s.last > 0.4 && file === 3 && (rank === 7 || rank === 0)) size = 1 - finale.win
      const [x, z] = world([file, rank])
      marks.setMatrixAt(i, m4.compose(v3.set(x, 0, z), q.identity(), scale.set(size, 1, size)))
    }
    marks.instanceMatrix.needsUpdate = true

    const path = tour.path && !tour.home ? tour.path : null
    for (let i = 0; i < 64; i++) {
      const k = path && i >= tour.count && i + 1 < path.length ? ramp(tour.hop, i, i + 1) : 0
      if (!k) { thread.setMatrixAt(i, m4.makeScale(0, 0, 0)); continue }
      const a = world(path[i]), b = world(path[i + 1]), dx = (b[0] - a[0]) * k, dz = (b[1] - a[1]) * k
      thread.setMatrixAt(i, m4.compose(v3.set(a[0] + dx / 2, 0, a[1] + dz / 2), q.setFromAxisAngle(axisY, -Math.atan2(dz, dx)), scale.set(Math.hypot(dx, dz), 1, 1)))
    }
    thread.instanceMatrix.needsUpdate = true

    // Scrolling takes the name into the header, and once it is there the page shows its own again.
    // Without motion it stays with the page and fades before it gets there.
    const gone = Math.max(0, reduced ? page.scroll() : state) / H, t = reduced ? 0 : smooth(ramp(gone, 0, 0.38))
    const seen = reduced ? 1 - ramp(gone, 0.1, 0.35) : +(gone < 0.38)
    for (const { plate, sheet, x, y, rise, pad, goal } of words) {
      const across = mix(1, goal.across, t), up = mix(1, goal.up, t), ratio = renderer.getPixelRatio()
      let left = mix(x, goal.x, t), base = mix(y, goal.y, t)
      // On phones the last name stands below the first. It moves out to the right, then up beside it.
      const [first] = words, below = y - first.y
      if (below > 1) {
        left = mix(first.x, first.goal.x, t) + (goal.x - first.goal.x) / goal.across * across * smooth(ramp(t, 0.1, 0.6))
        base = mix(first.y, goal.y, t) + below * up * (1 - smooth(ramp(t, 0.55, 0.95)))
      }
      if (reduced) base -= gone * H
      plate.visible = seen > 0
      plate.material.opacity = plate.material.userData.next.w = seen * mix(1, 1.6, t) // small letters need more ink
      plate.scale.set(sheet.width / ratio * across / W, sheet.height / ratio * up / H, 1)
      plate.position.x = 2 * (left - pad * across) / W - 1 + plate.scale.x
      plate.position.y = 1 - 2 * (base - rise * up) / H - plate.scale.y
    }
    if (printed !== seen) name.style.setProperty('--docked', 1 - (printed = seen))

    // The numbers along the board would run into the text of the first section.
    labels.material.opacity = labels.material.userData.next.w = 0.5 * s.army
    risen.value = smooth(ramp(s.army, 0.02, 0.25))

    // Screens rise out of the table behind the board, one at a time.
    let glow = 0
    screens.forEach(({ group, h, glow: tint }, i) => {
      const up = smooth(ramp(s[`screen${i}`], 0.45, 1))
      group.visible = up > 0.001
      group.position.y = mix(-h - 0.3, 0.02, up)
      if (up > glow) { glow = up; screenGlow.color.copy(tint) }
    })
    screenGlow.intensity = glow * 26
  }

  // The same scene from under the table. That picture is the wrong way round, so it is read from
  // right to left. What is still inside the table is cut off by tilting the near plane into it.
  function reflect() {
    const polish = Math.max(from.polish, to.polish), low = 1 - camera.position.y / camera.position.distanceTo(v3.set(s.x, 0, s.z))
    shine.value.set(1 / canvas.width, 1 / canvas.height, 0.04 + 0.96 * Math.max(0, low) ** 5)
    renderer.shadowMap.autoUpdate = true
    if (!polish) return
    below.matrixWorld.copy(under).multiply(camera.matrixWorld).multiply(swap)
    below.matrixWorldInverse.copy(below.matrixWorld).invert()
    const e = below.projectionMatrix.copy(camera.projectionMatrix).elements
    e[8] *= -1
    const cut = v4.set(0, 1, 0, 0).applyMatrix4(m4.copy(below.matrixWorld).transpose())
    cut.multiplyScalar(2 / cut.dot(corner.set((Math.sign(cut.x) + e[8]) / e[0], (Math.sign(cut.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14])))
    e[2] = cut.x; e[6] = cut.y; e[10] = cut.z + 1; e[14] = cut.w
    below.projectionMatrixInverse.copy(below.projectionMatrix).invert()

    const [line, { x, y, z }] = [edge.value, burst.value], half = mirror.height / canvas.height
    edge.value *= half
    burst.value.set(canvas.width - x, y, z).multiplyScalar(half)
    renderer.setRenderTarget(mirror)
    renderer.setClearColor(0, 0)
    renderer.clear()
    renderer.render(scene, below)
    renderer.setRenderTarget(null)
    edge.value = line
    burst.value.set(x, y, z)
    renderer.shadowMap.autoUpdate = false // done for this frame
  }

  function rookOnScreen() {
    const { x, y, z } = lastRook.mesh.position
    const low = v3.set(x, y, z).project(camera), bx = (low.x + 1) / 2 * W, by = (1 - low.y) / 2 * H
    const high = v3.set(x, y + lastRook.height, z).project(camera), ty = (1 - high.y) / 2 * H
    return { x: bx, y: (by + ty) / 2, size: Math.max(44, (by - ty) * 1.25), ready: s.last > 0.9 && !finale.mated }
  }

  // Drops the resolution on slow machines rather than stutter. If that brings no more frames,
  // the browser itself is saving power, so the picture gets sharp again and stays that way.
  function adapt(gap) {
    if (gap > 200 || steady) return
    pace += (gap - pace) * 0.04
    if (++frames < 80 || pace < 22) return
    frames = 0
    if (quality < 1 && pace > tried * 0.85) { quality = 1; steady = true }
    else { tried = pace; quality *= 0.78; steady = quality < 0.55 }
    layout()
  }

  function tick(time) {
    const dt = clamp((time - last) / 1000, 0.001, 0.05)
    const gap = time - last
    last = time
    if (document.hidden) return
    adapt(gap)
    if (stale) fit()

    const y = page.scroll()
    if (y !== state) {
      state = reduced || state === null || Math.abs(y - state) < 0.3 ? y : state + (y - state) * (1 - Math.exp(-dt * 9))
      wake()
    }
    if (intro < 1) { intro = Math.min(1, intro + Math.min(gap, 150) / 2300); wake() }
    for (const [to, now] of [['x', 'sx'], ['y', 'sy']]) {
      const target = reduced ? 0 : pointer[to]
      if (Math.abs(target - pointer[now]) > 0.001) { pointer[now] += (target - pointer[now]) * (1 - Math.exp(-dt * 5)); wake() }
    }
    if (time > awakeUntil) return

    s = stateAt(state)
    stepTour(dt)
    stepFinale(dt)
    look()
    light(dress())
    stand(dt)
    decorate(time)
    reflect()
    // Clear in two halves too: near the horizon the background shows behind the ground.
    renderer.setScissorTest(false)
    renderer.setClearColor(from.ground)
    renderer.clear()
    if (edge.value) {
      renderer.setScissorTest(true)
      renderer.setScissor(0, 0, W, edge.value / renderer.getPixelRatio())
      renderer.setClearColor(to.ground)
      renderer.clear()
      renderer.setScissorTest(false)
    }
    renderer.render(scene, camera)
    on.rook(rookOnScreen())
  }

  furnish()
  canvas.addEventListener('webglcontextrestored', furnish) // phones take the graphics away from a page in the background
  layout()
  renderer.setAnimationLoop(tick)

  return {
    layout, move, press, click, strike, startTour, dragRook, dropRook, playMate,
    hint: v => { finale.hint = v; wake() },
  }
}

// ---------- Helpers that only build things ----------

// A small photo studio, seen only in reflections: soft boxes in a room with walls of this colour.
function studio(walls) {
  const s = new Scene()
  s.background = new Color(walls)
  const box = (color, power, w, h, x, y, z) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: DoubleSide }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  box('#ffffff', 11, 5, 3, -5, 7, 4)
  box('#ffffff', 8, 0.9, 9, 8, 3, 3)
  box('#ffffff', 5, 0.8, 8, -8, 2, -4)
  box('#ffffff', 5, 7, 1, 1, 4, -9)
  box('#2a2a2a', 1, 40, 40, 0, -6, 0)
  box('#ffffff', 2.4, 16, 2.5, 0, -2.2, 9)
  return s
}

// 64 loose squares, a1 first. Their colours are filled in for each section.
function boardSquares() {
  const p = []
  for (let i = 0; i < 64; i++) {
    const x = (i % 8) - 4, z = 3 - (i >> 3)
    p.push(x, 0, z, x, 0, z + 1, x + 1, 0, z + 1, x, 0, z, x + 1, 0, z + 1, x + 1, 0, z)
  }
  const g = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(p), 3))
  return g.setAttribute('color', new BufferAttribute(new Float32Array(p.length), 3)).setAttribute('nextColor', new BufferAttribute(new Float32Array(p.length), 3))
}

function radial() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (let i = 0; i <= 8; i++) r.addColorStop(i / 8, `rgba(255,255,255,${(1 - i / 8) ** 1.7})`)
  g.fillStyle = r
  g.fillRect(0, 0, 128, 128)
  return new CanvasTexture(c)
}

// Files and ranks printed along the edge, as on a tournament board.
function boardLabels() {
  const c = document.createElement('canvas'), unit = 204.8
  c.width = c.height = unit * 10
  const g = c.getContext('2d')
  g.fillStyle = '#fff'
  g.font = labelFont(unit * 0.26)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (let i = 0; i < 8; i++) {
    g.fillText('abcdefgh'[i], (i + 1.5) * unit, 9.27 * unit)
    g.fillText(String(8 - i), 0.72 * unit, (i + 1.5) * unit)
  }
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  return t
}

// One more change to the shader of a material. The key keeps three from mixing up the results.
function patched(material, change) {
  const before = material.onBeforeCompile
  material.onBeforeCompile = shader => { before(shader); change(shader) }
  material.customProgramCacheKey = () => change.toString()
  return material
}

// A gradient this dark shows its steps. A little noise hides them.
const grainy = material => patched(material, shader => {
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <dithering_fragment>', 'gl_FragColor.a += ( rand( gl_FragCoord.xy ) - 0.5 ) / 255.0 * step( 0.001, gl_FragColor.a );')
})

// In the polished table a screen is only a glow: the higher up, the softer and the darker.
// It is read from the small copies of the picture, smoothed so that their pixels never show.
const blurred = material => patched(material, shader => {
  shader.fragmentShader = shader.fragmentShader
    .replace('void main() {', `vec3 soft( vec2 at, float level ) {
      vec2 size = vec2( textureSize( map, int( level ) ) ), p = at * size - 0.5, f = fract( p );
      vec2 a = ( 1.0 - f ) * ( 1.0 - f ) * ( 1.0 - f ) / 6.0, b = ( 4.0 - 6.0 * f * f + 3.0 * f * f * f ) / 6.0, d = f * f * f / 6.0;
      vec2 near = a + b, far = 1.0 - near, u = ( p - f - 0.5 + b / near ) / size, v = ( p - f + 1.5 + d / far ) / size;
      return near.y * ( near.x * textureLod( map, u, level ).rgb + far.x * textureLod( map, vec2( v.x, u.y ), level ).rgb )
        + far.y * ( near.x * textureLod( map, vec2( u.x, v.y ), level ).rgb + far.x * textureLod( map, v, level ).rgb );
    }
    void main() {`)
    .replace('#include <map_fragment>', `
      float high = clamp( vMapUv.y, 0.0, 1.0 ), level = 4.0 + 3.0 * sqrt( high );
      diffuseColor.rgb *= mix( soft( vMapUv, floor( level ) ), soft( vMapUv, ceil( level ) ), fract( level ) ) * pow( 1.0 - high, 1.2 );`)
})

// The slanted cut in a bishop's mitre.
function slotted(material) {
  material.side = DoubleSide
  material.shadowSide = BackSide
  return patched(material, shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vAt;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vAt;')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        if (vAt.x > 0.015 && abs(dot(vAt.xy - vec2(0.05, 0.945), vec2(-0.57, 0.82))) < 0.0145) discard;`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb *= 0.12;')
  })
}

function rounded(w, h, r) {
  const s = new Shape(), x = w / 2, y = h / 2
  s.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r).lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y)
    .lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r).lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y)
  return s
}

const slab = (w, h, depth) => new ExtrudeGeometry(rounded(w, h, 0.16), { depth: depth - 0.04, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3 })
  .translate(0, h / 2, -depth / 2)

function glass(w, h, r) {
  const g = new ShapeGeometry(rounded(w, h, r)), p = g.attributes.position, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5)
  return g
}
