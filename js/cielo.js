// Cielo de la agenda, igual que en agenda.solarisfractal.com salvo dónde van las figuras: estrellas y constelaciones en vector, con un parallax muy leve.
// Las figuras usan la posición real de cada estrella: ascensión recta (horas) y declinación (grados).
const FIGURAS = {
  orion: { e: [[5.919, 7.41], [5.419, 6.35], [5.533, -0.3], [5.604, -1.2], [5.679, -1.94], [5.242, -8.2], [5.796, -9.67], [5.585, 9.93]], l: [[7, 0], [7, 1], [0, 1], [0, 4], [1, 2], [2, 3], [3, 4], [4, 6], [2, 5], [5, 6]], g: [0, 5] },
  casiopea: { e: [[0.153, 59.15], [0.675, 56.54], [0.945, 60.72], [1.43, 60.24], [1.907, 63.67]], l: [[0, 1], [1, 2], [2, 3], [3, 4]], g: [1] },
  osa: { e: [[11.062, 61.75], [11.031, 56.38], [11.897, 53.69], [12.257, 57.03], [12.9, 55.96], [13.399, 54.93], [13.792, 49.31]], l: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]], g: [0, 4] },
  leo: { e: [[10.139, 11.97], [10.122, 16.76], [10.333, 19.84], [10.278, 23.42], [9.879, 26], [9.764, 23.77], [11.235, 20.52], [11.237, 15.43], [11.818, 14.57]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 8], [8, 7], [7, 6], [7, 0]], g: [0, 8] },
  cisne: { e: [[20.69, 45.28], [20.37, 40.26], [19.512, 27.96], [20.77, 33.97], [19.749, 45.13]], l: [[0, 1], [1, 2], [3, 1], [1, 4]], g: [0] },
  // El resto del zodiaco: datos de d3-celestial, (c) 2015 Olaf Frohn, licencia BSD en /licencias/d3-celestial.txt
  sagitario: { e: [[18.097, -30.42], [18.35, -29.83], [18.403, -34.38], [18.466, -25.42], [18.761, -26.99], [18.921, -26.3], [19.116, -27.67], [19.043, -29.88]], l: [[0, 1], [1, 2], [2, 0], [1, 3], [3, 4], [4, 1], [4, 5], [5, 6], [6, 7], [7, 4], [7, 2]], g: [2, 5] },
  aries: { e: [[2.833, 27.26], [2.12, 23.46], [1.911, 20.81], [1.892, 19.29]], l: [[0, 1], [1, 2], [2, 3]], g: [1] },
  tauro: { e: [[5.627, 21.14], [4.599, 16.51], [4.478, 15.87], [4.33, 15.63], [4.382, 17.54], [4.477, 19.18], [5.438, 28.61], [4.011, 12.49], [3.453, 9.73], [4.053, 5.99], [3.414, 9.03], [3.615, 0.4]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [3, 7], [7, 8], [8, 9], [8, 10], [10, 11]], g: [1, 6] },
  geminis: { e: [[6.248, 22.51], [6.383, 22.51], [6.732, 25.13], [7.186, 30.25], [7.577, 31.89], [7.755, 28.03], [7.599, 26.9], [7.335, 21.98], [7.068, 20.57], [6.629, 16.4], [6.755, 12.9], [7.302, 16.54]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [7, 11]], g: [4, 5] },
  cancer: { e: [[8.975, 11.86], [8.745, 18.15], [8.721, 21.47], [8.778, 28.77], [8.275, 9.19]], l: [[0, 1], [1, 2], [2, 3], [1, 4]], g: [4] },
  virgo: { e: [[11.764, 6.53], [11.845, 1.76], [12.332, -0.67], [12.694, -1.45], [13.166, -5.54], [13.42, -11.16], [14.267, -6.0], [14.718, -5.66], [13.036, 10.96], [12.927, 3.4], [13.578, -0.6], [14.027, 1.54], [14.771, 1.89]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [8, 9], [9, 3], [4, 10], [10, 11], [11, 12]], g: [3, 5] },
  libra: { e: [[-8.932, -25.28], [-9.152, -16.04], [-8.717, -9.38], [-8.408, -14.79], [-8.383, -28.14], [-8.356, -29.78]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [1, 3]], g: [1, 2] },
  escorpio: { e: [[-8.019, -26.11], [-7.994, -22.62], [-7.909, -19.81], [-7.647, -25.59], [-7.51, -26.43], [-7.402, -28.22], [-7.164, -34.29], [-7.135, -38.05], [-7.09, -42.36], [-6.797, -43.24], [-6.378, -43.0], [-6.207, -40.13], [-6.292, -39.03], [-6.44, -37.1]], l: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13]], g: [4, 13] },
  capricornio: { e: [[-3.706, -12.51], [-3.65, -14.78], [-3.519, -17.81], [-3.232, -25.27], [-3.136, -26.92], [-2.556, -22.41], [-2.216, -16.13], [-2.332, -16.66], [-2.629, -16.83], [-2.901, -17.23]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 0]], g: [1, 6] },
  acuario: { e: [[-3.205, -9.5], [-3.122, -8.98], [-2.474, -5.57], [-1.904, -0.32], [-1.639, -1.39], [-1.519, -0.02], [-1.411, -0.12], [-1.123, -7.58], [-0.702, -9.18], [-0.843, -21.17], [-1.893, -13.87], [-1.719, -7.78], [-1.579, 1.38], [-0.617, -20.1], [-0.304, -17.82]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [2, 10], [3, 11], [5, 12], [13, 8], [8, 14]], g: [2, 3] },
  piscis: { e: [[1.229, 24.58], [1.194, 30.09], [1.324, 27.26], [1.191, 21.03], [1.525, 15.35], [1.757, 9.16], [2.034, 2.76], [1.893, 3.19], [1.691, 5.49], [1.503, 6.14], [1.229, 7.58], [1.049, 7.89], [0.811, 7.59], [-0.011, 6.86], [-0.334, 5.63], [-0.534, 6.38], [-0.661, 5.38], [-0.714, 3.28], [-0.551, 1.26], [-0.299, 1.78], [-0.227, 3.49], [-0.935, 3.82]], l: [[0, 1], [1, 2], [2, 0], [0, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16], [16, 17], [17, 18], [18, 19], [19, 20], [20, 14], [17, 21]], g: [4, 17] },
}
const COLOR = ["#fff8e8", "#fff8e8", "#ffd98a", "#cdb8ff", "#9fd8ff"]
const quieto = matchMedia("(prefers-reduced-motion: reduce)")
const n = (v) => v.toFixed(1)

// Azar con semilla: el cielo es el mismo cada vez que se redibuja
function azar(s) {
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const destello = (x, y, r) => `M${n(x)} ${n(y - r)}Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y + r)}Q${n(x)} ${n(y)} ${n(x - r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y - r)}Z`

// Encaja la figura en una caja [x, y, ancho, alto] en pixeles
function constelacion(nombre, [x, y, w, h]) {
  const { e, l, g } = FIGURAS[nombre]
  const dec = e.reduce((s, p) => s + p[1], 0) / e.length
  const p = e.map(([ar, d]) => [-ar * 15 * Math.cos((dec * Math.PI) / 180), -d])
  const [xs, ys] = [p.map((q) => q[0]), p.map((q) => q[1])]
  const [x0, y0, pw, ph] = [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]
  const k = Math.min(w / pw, h / ph)
  const q = p.map(([a, b]) => [x + (w - pw * k) / 2 + (a - x0) * k, y + (h - ph * k) / 2 + (b - y0) * k])
  return `<path class="trazo" pathLength="1" d="${l.map(([a, b]) => `M${n(q[a][0])} ${n(q[a][1])}L${n(q[b][0])} ${n(q[b][1])}`).join("")}"/>` +
    q.map(([a, b], i) => g.includes(i) ? `<path fill="#ffe2a0" d="${destello(a, b, 11)}"/><circle cx="${n(a)}" cy="${n(b)}" r="2.6" fill="#fff"/>` : `<circle cx="${n(a)}" cy="${n(b)}" r="2.6" fill="#ffe2a0"/>`).join("")
}

function capa(w, h, cuantas, tam, r, titilan) {
  let s = ""
  for (let i = 0; i < cuantas; i++) {
    const c = COLOR[Math.floor(r() * COLOR.length)]
    const [x, y, o] = [r() * w, r() * h, 0.35 + r() * 0.55]
    s += i < titilan
      ? `<path class="titila" style="animation-delay:-${n(r() * 7)}s" fill="${c}" d="${destello(x, y, 5 + r() * 3)}"/>`
      : `<circle cx="${n(x)}" cy="${n(y)}" r="${(tam * (0.6 + r() * 0.8)).toFixed(2)}" fill="${c}" opacity="${o.toFixed(2)}"/>`
  }
  return s
}

const cielos = []
const visibles = new IntersectionObserver((lista) => {
  for (const { target, isIntersecting } of lista) {
    target.classList.toggle("a-la-vista", isIntersecting)
    if (isIntersecting) target.classList.add("vista")
  }
  mover()
})

function dibujar(cielo) {
  const { nodo, semilla, figuras } = cielo
  const [w, h] = [nodo.clientWidth, nodo.clientHeight]
  if (!w || (w === cielo.w && h === cielo.h)) return
  Object.assign(cielo, { w, h })
  const r = azar(semilla)
  const total = Math.min(230, Math.round((w * h) / 6200))
  const svg = (clase, dentro) => `<svg class="${clase}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${dentro}</svg>`
  nodo.innerHTML =
    svg("lejos", capa(w, h, Math.round(total * 0.7), 0.8, r, 0)) +
    svg("figuras", figuras(w, h).map(([f, caja]) => constelacion(f, caja)).join("")) +
    svg("cerca", capa(w, h, Math.round(total * 0.3), 1.4, r, Math.max(5, Math.round(total * 0.06))))
}

// Parallax: cada capa se corre unos pocos pixeles con la página y, con ratón, un poquito con el puntero
let [px, py, ax, ay, cuadro] = [0, 0, 0, 0, 0]
function mover() {
  if (!cuadro && !quieto.matches) cuadro = requestAnimationFrame(paso)
}
function paso() {
  cuadro = 0
  ax += (px - ax) * 0.08
  ay += (py - ay) * 0.08
  for (const { nodo } of cielos) {
    if (!nodo.classList.contains("a-la-vista")) continue
    const caja = nodo.getBoundingClientRect()
    const t = Math.max(-1, Math.min(1, (caja.top + caja.height / 2 - innerHeight / 2) / innerHeight))
    ;[[4, 14], [8, 26], [14, 44]].forEach(([mx, my], i) => {
      nodo.children[i].style.transform = `translate3d(${n(-ax * mx)}px, ${n(t * my - ay * mx)}px, 0)`
    })
  }
  if (Math.abs(px - ax) + Math.abs(py - ay) > 0.004) mover()
}
addEventListener("scroll", mover, { passive: true })
addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return
  px = (e.clientX / innerWidth) * 2 - 1
  py = (e.clientY / innerHeight) * 2 - 1
  mover()
}, { passive: true })

const alCambiar = new ResizeObserver((lista) => {
  for (const { target } of lista) dibujar(cielos.find((c) => c.nodo === target))
})
function cielo(id, semilla, figuras) {
  const nodo = document.getElementById(id)
  if (!nodo) return
  cielos.push({ nodo, semilla, figuras })
  alCambiar.observe(nodo)
  visibles.observe(nodo)
}

// Dos figuras al pie de «Síguenos», donde no hay texto. Son distintas en cada página: Leo, Orión y el resto del zodiaco.
const ruta = location.pathname.replace(/^\/en(?=\/|$)/, "")
const es = (s) => location.hostname.startsWith(`${s}.`) || ruta.startsWith(`/${s}`)
const ENTRADAS = [["leo", "cancer"], ["virgo", "orion"], ["leo", "libra"], ["piscis", "orion"], ["leo", "aries"], ["geminis", "orion"]]
const [ancha, chica] = es("agenda") ? ["acuario", "capricornio"]
  : es("tarot") ? ["escorpio", "sagitario"]
  : es("tv") ? ["geminis", "tauro"]
  : ruta.startsWith("/blog/") && ruta.length > 6 ? ENTRADAS[[...ruta].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7) % ENTRADAS.length]
  : es("blog") ? ["piscis", "aries"]
  : ["leo", "orion"]
cielo("cielo-redes", 33, (w, h) => w > 736
  ? [[ancha, [w * 0.62, 80, w * 0.26, 130]], [chica, [w * 0.1, h - 215, w * 0.16, 100]]]
  : [[ancha, [w * 0.34, h - 165, w * 0.58, 90]]])

// Los horizontes entre secciones solo se mueven cuando se ven
document.querySelectorAll(".horizonte").forEach((h) => visibles.observe(h))
