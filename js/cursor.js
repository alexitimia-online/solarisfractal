// El cursor: el prisma de Solaris con su anillo girando y una estela de chispas, como en el 2000.
// Solo con ratón. Sin ratón, o si la persona pidió menos movimiento, se queda el cursor de siempre.
const LADO = 100 // tamaño del lienzo; la punta del prisma es la que apunta
const PUNTA = [36, 20]
const FLECHA = -0.7 // inclinado como la flecha de siempre: la punta mira arriba a la izquierda
const ANILLO = ["#ffb300", "#ffd21f", "#fff3a0", "#ffd21f", "#ff8a00", "#ff2d55", "#ff1fd0", "#8a3cff", "#2f6bff", "#19d3f0", "#2ee06a", "#e9f02a"]
const CHISPAS = ["#ffd21f", "#ff4fb0", "#a566ff", "#35cbe0", "#fff8e8"]
const raiz = document.documentElement

const color = (() => {
  const rgb = ANILLO.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)))
  return (f) => {
    const p = (((f % 1) + 1) % 1) * rgb.length
    const [a, b, k] = [rgb[Math.floor(p) % rgb.length], rgb[(Math.floor(p) + 1) % rgb.length], p % 1]
    return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(" ")})`
  }
})()

function iniciar(prisma) {
  const lienzo = document.createElement("canvas")
  const escala = Math.min(3, Math.max(2, devicePixelRatio))
  lienzo.width = lienzo.height = LADO * escala
  lienzo.className = "prisma-cursor"
  lienzo.setAttribute("aria-hidden", "true")
  document.body.append(lienzo)
  const c = lienzo.getContext("2d")
  let [x, y, antesX, giro, tam, meta, visible, cuadro, ultimaX, ultimaY] = [0, 0, 0, 0, 1, 1, false, 0, 0, 0]

  function media(t, delante) {
    const pasos = 26
    for (let i = 0; i < pasos; i++) {
      const [a, b] = [(i / pasos) * Math.PI + (delante ? 0 : Math.PI), ((i + 1.15) / pasos) * Math.PI + (delante ? 0 : Math.PI)]
      c.beginPath()
      c.ellipse(0, 0, 25, 8.5, 0, a, b)
      c.lineWidth = 2.2 + 2.6 * Math.max(0, Math.sin((a + b) / 2)) + 0.5
      c.strokeStyle = color(a / (Math.PI * 2) - t / 2600)
      c.stroke()
    }
    // el brillo que da la vuelta
    const b = (t / 1300) % (Math.PI * 2)
    if (b < Math.PI === delante) {
      c.beginPath()
      c.ellipse(0, 0, 25, 8.5, 0, b - 0.28, b + 0.28)
      c.lineWidth = 1.5
      c.lineCap = "round"
      c.strokeStyle = "#fff"
      c.stroke()
      c.lineCap = "butt"
    }
  }

  function pintar(t) {
    cuadro = visible ? requestAnimationFrame(pintar) : 0
    const v = Math.max(-1, Math.min(1, (x - antesX) / 40))
    antesX = x
    giro += (v * 0.22 - giro) * 0.12
    tam += (meta - tam) * 0.2
    c.setTransform(escala, 0, 0, escala, 0, 0)
    c.clearRect(0, 0, LADO, LADO)
    c.translate(...PUNTA)
    c.rotate(FLECHA + giro)
    c.scale(tam, tam)
    const anillo = (delante) => {
      c.save()
      c.translate(0, 25)
      c.rotate(0.14 + Math.sin(t / 900) * 0.12)
      media(t, delante)
      c.restore()
    }
    anillo(false)
    c.drawImage(prisma, -15.5, 0, 31, 38) // más esbelto que en el logo, para que se lea como flecha
    anillo(true)
  }

  function chispa(px, py, fuerza = 1) {
    const s = document.createElement("i")
    s.className = "chispa"
    s.style.cssText = `left:${px}px;top:${py}px;color:${CHISPAS[Math.floor(Math.random() * CHISPAS.length)]};--t:${6 + Math.random() * 8}px`
    document.body.append(s)
    const [dx, dy] = [(Math.random() - 0.5) * 34 * fuerza, 14 + Math.random() * 30 - (fuerza - 1) * 26]
    s.animate([{ transform: "translate(-50%, -50%) scale(1)", opacity: 1 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0) rotate(90deg)`, opacity: 0 }], { duration: 650 + Math.random() * 350, easing: "ease-out" }).finished.finally(() => s.remove())
  }

  function mostrar(si) {
    visible = si
    lienzo.style.opacity = si ? 1 : 0
    if (si && !cuadro) cuadro = requestAnimationFrame(pintar)
  }

  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") {
      raiz.classList.remove("con-prisma")
      return mostrar(false)
    }
    raiz.classList.add("con-prisma")
    ;[x, y] = [e.clientX, e.clientY]
    lienzo.style.transform = `translate3d(${x - PUNTA[0]}px, ${y - PUNTA[1]}px, 0)`
    const sobre = e.target instanceof Element ? e.target : null
    const escribe = Boolean(sobre?.closest("input, iframe"))
    if (escribe === visible) mostrar(!escribe)
    meta = sobre?.closest("a, button, summary, label") ? 1.18 : 1
    if (!escribe && Math.hypot(x - ultimaX, y - ultimaY) > 22) {
      ;[ultimaX, ultimaY] = [x, y]
      chispa(x + 18, y + 22)
    }
  }, { passive: true })
  addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && visible) for (let i = 0; i < 9; i++) chispa(x + 4, y + 8, 2.4)
  })
  raiz.addEventListener("mouseleave", () => mostrar(false))
  // Dentro de un marco (Spotify, YouTube) el ratón ya no avisa: se esconde al entrar
  addEventListener("pointerover", (e) => { if (e.target.tagName === "IFRAME") mostrar(false) })
}

if (matchMedia("(any-hover: hover) and (any-pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const prisma = new Image()
  prisma.onload = () => iniciar(prisma)
  prisma.src = "/assets/prisma.webp"
}
