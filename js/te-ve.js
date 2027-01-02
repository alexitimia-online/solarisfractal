// Solaris Te Ve. MUESTRA sin publicar.
// Canal 1: los videos de YouTube en fila, a la misma hora para todo el mundo: la posición sale del reloj, no de un servidor.
// Canal 2: el reproductor de Spotify del sitio (musica.js). Canal 3: Twitch, cuando haya cuenta.
const EN = document.documentElement.lang === "en"
const t = (es, en) => (EN ? en : es)
const $ = (s) => document.querySelector(s)
const crear = (tag, datos = {}, ...hijos) => { const e = Object.assign(document.createElement(tag), datos); e.append(...hijos); return e }
const VIDEOS = [ // id, título, segundos
  ["3BWcJBKNTvQ", "La Princesa y la Bruja", 274], ["DMll0PgW_I8", "Comunicación Animal", 262], ["QQaM_S1O5g8", "Meditar, activa modo jugador", 202],
  ["OJ02iV-9ULg", "Suelta al Avatar", 209], ["smCrZBg-iQo", "Hashem, nada me faltará", 217], ["3sIQnOLZ2nU", "Oveja negra 432 Hz", 222], ["bBPNL12ieaU", "Djembe Metaphor", 481],
]
const VUELTA = VIDEOS.reduce((s, v) => s + v[2], 0)
const tapa = (id) => `/assets/canal/${id}.webp`
function alAire(ms = Date.now()) {
  let s = (ms / 1000) % VUELTA
  const i = VIDEOS.findIndex((v) => (s < v[2] ? true : ((s -= v[2]), false)))
  return { i, s, empezo: ms - s * 1000 }
}

const pantalla = $("#pantalla"), cuadro = $("#cuadro"), luz = $("#luz-tele"), lista = $("#guia-lista"), pie = $("#guia-pie"), tituloGuia = $("#guia h2")
const secciones = { 1: $("#canal-1"), 2: $("#canal-2"), 3: $("#canal-3") }
let canal = 1, encendida = false, player, apiLista, aparte = null, vivo = false, pintado = -1

function nieve() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const c = crear("canvas", { className: "nieve", width: 160, height: 90 }), g = c.getContext("2d"), d = g.createImageData(160, 90)
  cuadro.append(c)
  const fin = performance.now() + 320
  const paso = (n) => {
    if (n > fin) return c.remove()
    for (let k = 0; k < d.data.length; k += 4) { const r = Math.random(); d.data[k] = r * 255; d.data[k + 1] = r * 205; d.data[k + 2] = 90 + r * 165; d.data[k + 3] = 235 }
    g.putImageData(d, 0, 0)
    requestAnimationFrame(paso)
  }
  requestAnimationFrame(paso)
}

// ---- Canal 1
const api = () => (apiLista ??= new Promise((ok) => { window.onYouTubeIframeAPIReady = () => ok(window.YT); document.head.append(crear("script", { src: "https://www.youtube.com/iframe_api" })) }))
async function poner(id, desde) {
  const YT = await api()
  if (canal !== 1) return
  if (player?.loadVideoById) return player.loadVideoById(id, desde)
  const hueco = crear("div")
  $("#video").replaceChildren(hueco)
  player = new YT.Player(hueco, {
    host: "https://www.youtube-nocookie.com", videoId: id, width: "100%", height: "100%",
    playerVars: { autoplay: 1, start: Math.floor(desde), rel: 0, playsinline: 1 },
    events: { onStateChange: ({ data }) => { if (data === YT.PlayerState.ENDED) sintonizar() } },
  })
}
function sintonizar() { // lo que está al aire, en el segundo en que va
  aparte = null
  const a = alAire(Date.now() + 2000)
  poner(VIDEOS[a.i][0], a.s)
  pintar(true)
}
function encender() {
  encendida = true
  dispatchEvent(new Event("solaris-pausa"))
  $("#apagada").hidden = true
  $("#video").hidden = false
  nieve()
}
$("#encender").addEventListener("click", () => { encender(); sintonizar() })

// ---- La guía
const hora = (ms) => new Date(ms).toLocaleTimeString(EN ? "en-US" : "es-MX", { hour: "numeric", minute: "2-digit" })
function pintar(forzar) {
  const a = alAire()
  if (canal !== 1) return
  const barra = lista.querySelector("progress")
  if (!forzar && a.i === pintado && barra) return void (barra.value = a.s)
  pintado = a.i
  const [id, nombre] = VIDEOS[a.i]
  if (!encendida) { $("#apagada > img").src = tapa(id); $("#apagada h2").textContent = nombre }
  luz.src = tapa(aparte ?? id)
  let cuando = a.empezo
  lista.className = ""
  lista.replaceChildren(...VIDEOS.map((_, k) => {
    const [vid, tit, dura] = VIDEOS[(a.i + k) % VIDEOS.length]
    const b = crear("button", { type: "button" }, crear("img", { src: tapa(vid), alt: "", width: 640, height: 360 }),
      crear("span", {}, k ? crear("time", { textContent: hora(cuando) }) : crear("span", { className: "ahora", textContent: t("Al aire ahora", "On now") }), tit))
    if (!k) { b.append(crear("progress", { max: dura, value: a.s, ariaLabel: t("Cuánto va del video", "Video progress") })) }
    if (vid === (aparte ?? id)) b.setAttribute("aria-current", "true")
    b.addEventListener("click", () => {
      encender()
      if (!k) return sintonizar()
      aparte = vid
      poner(vid, 0)
      pintar(true)
    })
    cuando += dura * 1000
    return crear("li", {}, b)
  }))
  tituloGuia.textContent = t("Qué sigue", "Up next")
  pie.replaceChildren(aparte ? t("Lo estás viendo desde el principio.", "You’re watching this one from the start.") : t("Todo el mundo ve lo mismo a la misma hora. Toca otro para verlo desde el principio.", "Everyone sees the same thing at the same time. Tap another to watch it from the start."))
  if (aparte) { const b = crear("button", { type: "button", textContent: t("Volver a lo que está al aire", "Back to what’s on now") }); b.addEventListener("click", sintonizar); pie.append(b) }
}
setInterval(pintar, 1000)

// ---- Canal 3
function pintarVivo() {
  $("#guia").classList.toggle("con-gato", !vivo)
  $("#sin-senal").hidden = vivo
  $("#con-senal").hidden = !vivo
  tituloGuia.textContent = vivo ? "Chat" : t("Cuando haya señal", "When we go live")
  lista.className = "chat"
  const pasos = [t("Este canal se enciende solo y pasa al frente.", "This channel switches on by itself and moves to the front."), t("Aquí, en lugar de la guía, sale el chat de Twitch.", "The Twitch chat takes the place of the guide, right here."), t("Al terminar, la transmisión se queda en Tele para quien no llegó.", "Afterwards, the stream stays on TV for anyone who missed it.")]
  const charla = [["s", "Solaris", t("¿Se escucha? ¿Se ve? ¿Existo?", "Can you hear me? See me? Do I exist?")], ["l", "Lestat", t("Las primeras dos, sí.", "The first two, yes.")], ["s", "Solaris", t("Hoy abrimos una carta entre todos. Escriban un número del 0 al 21.", "Today we open a card together. Type a number from 0 to 21.")], ["l", "Lestat", t("Yo digo 22. Soy un gato, no sigo instrucciones.", "I say 22. I’m a cat, I don’t follow instructions.")]]
  lista.replaceChildren(...(vivo ? charla.map(([c, n, x]) => crear("li", { className: c }, crear("b", { textContent: `${n}: ` }), x)) : pasos.map((x) => crear("li", { textContent: x }))))
  pie.replaceChildren(vivo ? t("Chat de ejemplo.", "Sample chat.") : "")
  $("#simular").textContent = vivo ? t("Quitar el ejemplo", "Remove the example") : t("Ver un ejemplo en vivo", "See a live example")
}
$("#simular").addEventListener("click", () => { vivo = !vivo; if (canal !== 3) cambiar(3); else { nieve(); pintarVivo() } })

function cambiar(n) {
  if (n === canal) return
  if (canal === 1) { player?.destroy?.(); player = null; encendida = false; aparte = null; $("#video").hidden = true; $("#video").replaceChildren(); $("#apagada").hidden = false }
  canal = n
  pantalla.classList.toggle("alta", n !== 1)
  for (const [k, s] of Object.entries(secciones)) s.hidden = +k !== n
  for (const b of document.querySelectorAll("[data-canal]")) b.setAttribute("aria-pressed", String(+b.dataset.canal === n))
  nieve()
  $("#guia").classList.toggle("con-gato", n !== 1)
  if (n === 1) pintar(true)
  if (n === 2) {
    luz.src = "/assets/first-resonance.webp"
    tituloGuia.textContent = t("Mientras suena", "While it plays")
    lista.className = "chat"
    lista.replaceChildren(...[t("Dale play y vete a donde quieras: la música te sigue por el blog, el tarot y la agenda.", "Press play and go anywhere: the music follows you through the blog, the tarot and the planner."), t("Si inicias sesión en Spotify, se escuchan completas.", "Sign in to Spotify to hear the full songs.")].map((x) => crear("li", { textContent: x })))
    pie.replaceChildren(crear("a", { className: "liga", href: "https://open.spotify.com/artist/7yPh4PJylpsFY5pio0n7DA", target: "_blank", rel: "noopener", textContent: t("Seguir en Spotify", "Follow on Spotify") }))
  }
  if (n === 3) { luz.src = "/assets/canal/app.webp"; pintarVivo() }
}
for (const b of document.querySelectorAll("[data-canal]")) b.addEventListener("click", () => cambiar(+b.dataset.canal))

// ---- Lestat te ve: sigue el cursor, y si lo tocas se esconde un momento
const gato = $("#lestat")
addEventListener("pointermove", (e) => {
  const r = gato.getBoundingClientRect()
  if (!r.width) return
  const lim = (x) => Math.max(-1, Math.min(1, x))
  gato.style.setProperty("--x", lim((e.clientX - r.left - r.width / 2) / (innerWidth / 2)).toFixed(2))
  gato.style.setProperty("--y", lim((e.clientY - r.top - r.height / 2) / (innerHeight / 2)).toFixed(2))
}, { passive: true })
gato.addEventListener("click", () => { gato.classList.add("escondido"); setTimeout(() => gato.classList.remove("escondido"), 1500) })
pintar(true)
