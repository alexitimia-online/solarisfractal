// Cielo de la agenda, igual que en agenda.solarisfractal.com salvo dónde van las figuras: estrellas y constelaciones en vector, con un parallax muy leve.
// Las figuras usan la posición real de cada estrella: ascensión recta (horas) y declinación (grados).
const FIGURAS = {
  orion: { e: [[5.919, 7.41], [5.419, 6.35], [5.533, -0.3], [5.604, -1.2], [5.679, -1.94], [5.242, -8.2], [5.796, -9.67], [5.585, 9.93]], l: [[7, 0], [7, 1], [0, 1], [0, 4], [1, 2], [2, 3], [3, 4], [4, 6], [2, 5], [5, 6]], g: [0, 5] },
  casiopea: { e: [[0.153, 59.15], [0.675, 56.54], [0.945, 60.72], [1.43, 60.24], [1.907, 63.67]], l: [[0, 1], [1, 2], [2, 3], [3, 4]], g: [1] },
  osa: { e: [[11.062, 61.75], [11.031, 56.38], [11.897, 53.69], [12.257, 57.03], [12.9, 55.96], [13.399, 54.93], [13.792, 49.31]], l: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]], g: [0, 4] },
  leo: { e: [[10.139, 11.97], [10.122, 16.76], [10.333, 19.84], [10.278, 23.42], [9.879, 26], [9.764, 23.77], [11.235, 20.52], [11.237, 15.43], [11.818, 14.57]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 8], [8, 7], [7, 6], [7, 0]], g: [0, 8] },
  cisne: { e: [[20.69, 45.28], [20.37, 40.26], [19.512, 27.96], [20.77, 33.97], [19.749, 45.13]], l: [[0, 1], [1, 2], [3, 1], [1, 4]], g: [0] },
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

// Dos figuras al pie de «Síguenos», donde no hay texto
cielo("cielo-redes", 33, (w, h) => w > 736
  ? [["osa", [w * 0.62, 80, w * 0.26, 130]], ["casiopea", [w * 0.1, h - 215, w * 0.16, 100]]]
  : [["osa", [w * 0.34, h - 165, w * 0.58, 90]]])

// Los horizontes entre secciones solo se mueven cuando se ven
document.querySelectorAll(".horizonte").forEach((h) => visibles.observe(h))
