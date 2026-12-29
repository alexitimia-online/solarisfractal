// El anillo del logo gira. Sobre las letras se dibujan el prisma y su anillo con las medidas del logo final.
// Si algo no carga, o la persona pidió menos movimiento, se queda el logo de siempre.
const marca = document.querySelector(".marca")
const VUELTA = 9000 // milisegundos por giro
const RAMAS = 96
const [CX, CY, A, B, GIRO] = [515, 538, 461, 131, 0.357] // en pixeles del prisma original (1024 x 1024)
const rgb = (l) => l.split(" ").map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)))
const ORO = rgb("#ff9d00 #ffc400 #ffe45c #fffdf0 #ffe45c #ffc400 #ff9d00")
const ARCOIRIS = rgb("#ff2a2a #ff9a00 #fff04a #3be24a #19d3f0 #2f6bff #e61aff")

const grosor = (a) => 12 + 58 * (0.5 + 0.5 * Math.sin(a)) ** 0.7 + 14 * Math.max(0, Math.cos(a))
const punto = (a, d) => {
  const [x, y] = [A * Math.cos(a), B * Math.sin(a)]
  const [nx, ny] = [B * Math.cos(a), A * Math.sin(a)]
  const k = d / Math.hypot(nx, ny)
  return [x + nx * k, y + ny * k]
}

function mitad(c, giro, delante) {
  const inicio = delante ? 0 : Math.PI
  const n = RAMAS / 2
  const raya = (i, d, ancho, color) => {
    const [a, b] = [inicio + (i / n) * Math.PI, inicio + ((i + 1.25) / n) * Math.PI]
    c.beginPath()
    c.moveTo(...punto(a, d(a)))
    c.lineTo(...punto(b, d(b)))
    c.lineWidth = ancho((a + b) / 2)
    c.strokeStyle = color(a)
    c.stroke()
  }
  for (let i = 0; i < n; i++) raya(i, () => 0, (a) => grosor(a) + 9, () => "#5a1a2c")
  const extra = delante ? 1 : 0 // tapa la unión con la mitad de atrás
  for (let j = 0; j < 7; j++) {
    for (let i = -extra; i < n + extra; i++) {
      raya(i, (a) => ((j - 3) / 7) * grosor(a), (a) => grosor(a) / 7 + 1.6, (a) => {
        const f = a - giro
        const m = 0.5 + 0.5 * Math.cos(f)
        const brillo = Math.max(0, Math.cos(f - 2.2)) ** 40 * 0.8
        return `rgb(${ORO[j].map((v, q) => { const w = v + (ARCOIRIS[j][q] - v) * m; return Math.round(w + (255 - w) * brillo) }).join(" ")})`
      })
    }
  }
}

function pintar(c, lado, prisma, giro) {
  c.setTransform(lado / 1024, 0, 0, lado / 1024, 0, 0)
  c.clearRect(0, 0, 1024, 1024)
  const anillo = (delante) => {
    c.save()
    c.translate(CX, CY)
    c.rotate(GIRO)
    mitad(c, giro, delante)
    c.restore()
  }
  anillo(false)
  c.drawImage(prisma, 150, 216, 724, 592)
  anillo(true)
}

async function iniciar() {
  const cargar = async (src) => {
    const i = new Image()
    i.src = src
    await i.decode()
    return i
  }
  const [prisma, letras] = await Promise.all([cargar("/assets/prisma-grande.webp"), cargar("/assets/logo-letras.webp")])
  marca.querySelector("img").src = letras.src
  girar(marca, prisma)
  const centro = document.querySelector(".n-convergencia .bola") // el prisma donde convergen los campos
  if (centro) {
    centro.querySelector("img").remove()
    girar(centro, prisma)
  }
}

function girar(lugar, prisma) {
  const lienzo = document.createElement("canvas")
  lienzo.setAttribute("aria-hidden", "true")
  const c = lienzo.getContext("2d")
  lugar.append(lienzo)
  const medir = () => { lienzo.width = lienzo.height = Math.round(lienzo.clientWidth * Math.min(3, Math.max(2, devicePixelRatio))) }
  medir()
  pintar(c, lienzo.width, prisma, 0)
  new ResizeObserver(() => { medir(); pintar(c, lienzo.width, prisma, (performance.now() / VUELTA) * Math.PI * 2) }).observe(lienzo)

  let cuadro = 0
  const paso = (t) => {
    pintar(c, lienzo.width, prisma, (t / VUELTA) * Math.PI * 2)
    cuadro = requestAnimationFrame(paso)
  }
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(cuadro)
    if (e.isIntersecting) cuadro = requestAnimationFrame(paso)
  }).observe(lugar)
}

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) iniciar().catch(() => {})
