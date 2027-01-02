// Los campos de exploración como rizoma: los siete llegan al prisma y cada uno toca a sus vecinos.
// El dibujo es el mismo de agenda.solarisfractal.com. Lo que conlleva cada campo se escribe en index.html.
const CAMPOS = ["ciencia", "filosofia", "espiritualidad", "simbolos", "frecuencias", "naturaleza", "tecnologia"]
const CAMINOS = [...CAMPOS.map((c) => [c, "convergencia"]), ...CAMPOS.map((c, i) => [c, CAMPOS[(i + 1) % CAMPOS.length]])]
const caja = document.getElementById("rizoma")
const nodos = Object.fromEntries([...caja.querySelectorAll(".nodo")].map((li) => [li.dataset.nodo, { li, bola: li.querySelector(".bola"), color: li.style.getPropertyValue("--c"), grado: 0 }]))
for (const [a, b] of CAMINOS) for (const k of [a, b]) nodos[k].grado++
for (const { li, grado } of Object.values(nodos)) li.style.setProperty("--r", `${4.6 + grado * 0.95}rem`)

const n = (v) => v.toFixed(1)
function azar(s) {
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const curva = (p) => {
  let d = `M${n(p[0][0])} ${n(p[0][1])}`
  for (let i = 1; i < p.length - 1; i++) d += `Q${n(p[i][0])} ${n(p[i][1])} ${n((p[i][0] + p[i + 1][0]) / 2)} ${n((p[i][1] + p[i + 1][1]) / 2)}`
  return d + `L${n(p.at(-1)[0])} ${n(p.at(-1)[1])}`
}

// Un brote se parte en brotes más chicos, y cada punta es otro nodo: la misma forma en otra escala
function brote(x, y, ang, largo, nivel, color, r) {
  const p = [[x, y]]
  let a = ang
  for (let i = 0; i < 5; i++) {
    a += (r() - 0.5) * 0.7
    p.push([p.at(-1)[0] + (Math.cos(a) * largo) / 5, p.at(-1)[1] + (Math.sin(a) * largo) / 5])
  }
  const [fx, fy] = p.at(-1)
  let s = `<path class="hebra" pathLength="1" stroke="${color}" stroke-width="${n(0.7 + nivel * 0.55)}" opacity="${n(0.35 + nivel * 0.12)}" d="${curva(p)}"/>`
  s += `<circle cx="${n(fx)}" cy="${n(fy)}" r="${n(1 + nivel * 1.3)}" fill="${color}" opacity="0.8"/>`
  if (nivel > 0) for (const lado of [-1, 1]) s += brote(fx, fy, a + lado * (0.45 + r() * 0.4), largo * (0.5 + r() * 0.15), nivel - 1, color, r)
  return s
}

function raiz(i, a, b, angosto) {
  const r = azar(i * 97 + 5)
  const [dx, dy] = [b.x - a.x, b.y - a.y]
  const d = Math.hypot(dx, dy)
  const [ux, uy] = [dx / d, dy / d]
  const lado = i % 2 ? 1 : -1
  const comba = angosto ? Math.min(46, d * 0.16) * lado : d * (0.07 + r() * 0.09) * lado
  let s = `<linearGradient id="r${i}" gradientUnits="userSpaceOnUse" x1="${n(a.x)}" y1="${n(a.y)}" x2="${n(b.x)}" y2="${n(b.y)}"><stop offset="0.15" stop-color="${a.color}"/><stop offset="0.85" stop-color="${b.color}"/></linearGradient>`
  let principal
  for (const [ancho, op, amp] of [[4.2, 0.85, 7], [2.2, 0.7, 13], [1.2, 0.6, 19]]) {
    const [f1, f2, k] = [r() * 6.28, r() * 6.28, 1.6 + r() * 1.6]
    const pts = Array.from({ length: 17 }, (_, j) => {
      const t = j / 16
      const e = Math.sin(Math.PI * t)
      const o = e * comba + e * amp * (Math.sin(t * 6.28 * k + f1) + 0.45 * Math.sin(t * 15 + f2))
      const l = a.r * 0.6 + (d - a.r * 0.6 - b.r * 0.6) * t
      return [a.x + ux * l - uy * o, a.y + uy * l + ux * o]
    })
    const c = curva(pts)
    principal ??= c
    s += `<path class="hebra" pathLength="1" stroke="url(#r${i})" stroke-width="${ancho}" opacity="${op}" d="${c}"/>`
    // raicillas que se escapan a los lados
    for (const j of ancho > 4 ? [4, 8, 12] : [6 + Math.floor(r() * 5)]) {
      const [x, y] = pts[j]
      const g = Math.atan2(uy, ux) + (r() < 0.5 ? -1 : 1) * (0.7 + r() * 0.6)
      s += brote(x, y, g, (angosto ? 16 : 26) + r() * (angosto ? 12 : 26), 1, j < 8 ? a.color : b.color, r)
    }
  }
  return `<g class="raiz" data-a="${CAMINOS[i][0]}" data-b="${CAMINOS[i][1]}">${s}<path class="pulso" pathLength="1" d="${principal}"/></g>`
}

const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
svg.setAttribute("aria-hidden", "true")
caja.prepend(svg)
function dibujar() {
  const m = caja.getBoundingClientRect()
  const angosto = matchMedia("(max-width: 62rem)").matches
  svg.setAttribute("width", m.width)
  svg.setAttribute("height", m.height)
  const puntos = {}
  for (const [k, { li, bola, color }] of Object.entries(nodos)) {
    // medidas sin la escala del foco, para que las raíces no brinquen
    const radio = (bola.offsetWidth / 2) * (angosto ? 0.82 : 1)
    const c = li.getBoundingClientRect()
    puntos[k] = { x: c.left - m.left + bola.offsetLeft + bola.offsetWidth / 2, y: c.top - m.top + bola.offsetTop + bola.offsetHeight / 2, r: radio, color }
  }
  let s = CAMINOS.map(([a, b], i) => raiz(i, puntos[a], puntos[b], angosto)).join("")
  // cada nodo echa además raíces propias; varias se salen de la imagen
  Object.entries(puntos).forEach(([k, p], i) => {
    if (nodos[k].bola.querySelector(".fig")) return // la figura ya trae sus ramitas
    const r = azar(i * 31 + 7)
    const cuantos = angosto ? 3 : 5
    let b = ""
    for (let j = 0; j < cuantos; j++) {
      const g = (j / cuantos) * 6.28 + r() * 0.9
      b += brote(p.x + Math.cos(g) * p.r, p.y + Math.sin(g) * p.r, g, p.r * (0.45 + r() * 0.35), angosto ? 1 : 2, p.color, r)
    }
    s += `<g class="raiz" data-a="${k}" data-b="${k}">${b}</g>`
  })
  svg.innerHTML = s
  marcar()
}

let foco = null
function marcar() {
  const vivos = new Set(foco ? [foco] : [])
  for (const [a, b] of CAMINOS) if (a === foco || b === foco) vivos.add(a).add(b)
  caja.classList.toggle("con-foco", Boolean(foco))
  for (const g of svg.querySelectorAll(".raiz")) g.classList.toggle("viva", Boolean(foco) && (g.dataset.a === foco || g.dataset.b === foco))
  for (const [k, { li, bola }] of Object.entries(nodos)) {
    li.classList.toggle("vivo", vivos.has(k))
    li.classList.toggle("foco", k === foco)
    bola.setAttribute("aria-expanded", String(k === foco))
    li.querySelector(".dato ul").hidden = k !== foco
  }
}
const enfocar = (k) => { if (k !== foco) { foco = k; marcar() } }

for (const [k, { li, bola }] of Object.entries(nodos)) {
  li.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && enfocar(k))
  li.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && enfocar(null))
  let toque = "mouse"
  bola.addEventListener("pointerdown", (e) => { toque = e.pointerType })
  bola.addEventListener("click", (e) => enfocar(foco === k && (toque !== "mouse" || e.detail === 0) ? null : k))
}
addEventListener("keydown", (e) => e.key === "Escape" && enfocar(null))
marcar()
new ResizeObserver(dibujar).observe(caja)
document.fonts?.ready.then(dibujar)
new IntersectionObserver((l, o) => { if (l.some((e) => e.isIntersecting)) { caja.classList.add("brotada"); o.disconnect() } }, { threshold: 0.12 }).observe(caja)
