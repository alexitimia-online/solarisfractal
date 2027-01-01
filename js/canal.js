// El canal: los videos se ven aquí mismo, y las listas de YouTube e Instagram se ponen al día solas.
// Lo escrito en index.html es lo que se ve mientras llega la respuesta, o si /api/canal no contesta.
const EN = document.documentElement.lang === "en"
const $ = (id) => document.getElementById(id)
const crear = (tag, datos = {}, ...hijos) => {
  const e = Object.assign(document.createElement(tag), datos)
  e.append(...hijos)
  return e
}

function reproductor(id) {
  const marco = crear("iframe", {
    src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
    title: EN ? "Video player" : "Reproductor de video",
    allow: "autoplay; encrypted-media; picture-in-picture; fullscreen",
    referrerPolicy: "strict-origin-when-cross-origin",
  })
  marco.allowFullscreen = true
  return crear("div", { className: "tapa" }, marco)
}

function cine(id) {
  const cerrar = crear("button", { type: "button", textContent: EN ? "Close" : "Cerrar" })
  const d = crear("dialog", { className: "cine" }, cerrar, reproductor(id))
  cerrar.addEventListener("click", () => d.close())
  d.addEventListener("click", (e) => { if (e.target === d) d.close() })
  d.addEventListener("close", () => d.remove()) // al quitarlo también se calla
  document.body.append(d)
  d.showModal()
}

document.addEventListener("click", (e) => {
  const liga = e.target.closest?.("[data-video]")
  if (!liga || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  dispatchEvent(new Event("solaris-pausa")) // que no suenen el video y Spotify a la vez (musica.js)
  if (liga.closest("#estreno")) liga.replaceWith(reproductor(liga.dataset.video))
  else cine(liga.dataset.video)
})

// Las portadas de los videos nuevos vienen de YouTube. Si no hay versión grande, manda una gris de 120 pixeles.
function portada(img, id, grande) {
  const chica = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
  img.onload = () => { if (grande && img.naturalWidth <= 120) { img.onload = null; img.src = chica } }
  img.src = grande ? `https://i.ytimg.com/vi/${id}/maxresdefault.jpg` : chica
}

function ponerVideos(videos) {
  const [primero, ...resto] = videos
  const estreno = document.querySelector("#estreno [data-video]")
  if (estreno && estreno.dataset.video !== primero.id) { // si ya le dieron play, no se toca
    estreno.dataset.video = primero.id
    estreno.href = `https://www.youtube.com/watch?v=${primero.id}`
    portada(estreno.querySelector("img"), primero.id, true)
    document.querySelector("#estreno h3").textContent = primero.titulo
  }
  const molde = $("rejilla").children[0]
  const actuales = new Map([...$("rejilla").children].map((li) => [li.firstElementChild.dataset.video, li]))
  const lista = resto.slice(0, 6).map(({ id, titulo }) => {
    if (actuales.has(id)) return actuales.get(id)
    const li = molde.cloneNode(true)
    const a = li.firstElementChild
    a.dataset.video = id
    a.href = `https://www.youtube.com/watch?v=${id}`
    portada(a.querySelector("img"), id, false)
    a.querySelector("strong").textContent = titulo
    return li
  })
  if (lista.length >= 3) $("rejilla").replaceChildren(...lista)
}

function ponerInstagram(posts) {
  $("tira").replaceChildren(...posts.map(({ url, imagen, texto }) =>
    crear("li", {}, crear("a", { href: url, target: "_blank", rel: "noopener" }, crear("img", { src: imagen, alt: texto || "Instagram", loading: "lazy" })))))
}

const d = await fetch("/api/canal").then((r) => (r.ok ? r.json() : null)).catch(() => null)
if (d?.videos?.length) ponerVideos(d.videos)
if (d?.instagram?.length) ponerInstagram(d.instagram)
