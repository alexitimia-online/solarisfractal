// El reproductor fijo de Spotify. El mismo archivo en los tres sitios de Solaris; lo pone construye.py junto al pie.
// Un reproductor se calla si su página se va. Por eso, con la música puesta, la página siguiente se abre en un marco
// encima de esta y el reproductor se queda donde está: así sigue sonando entre inicio, blog, agenda y tarot.
const ARTISTA = "7yPh4PJylpsFY5pio0n7DA"
const SITIOS = { inicio: "https://solarisfractal.com", agenda: "https://agenda.solarisfractal.com", tarot: "https://tarot.solarisfractal.com" }
const EN = document.documentElement.lang === "en"
const t = (es, en) => (EN ? en : es)
const raiz = document.documentElement
const crear = (tag, datos = {}, ...hijos) => {
  const e = Object.assign(document.createElement(tag), datos)
  e.append(...hijos)
  return e
}
// Los otros sitios solo aceptan el marco desde las direcciones de Solaris, no desde una vista previa
const cabe = (url) => url.origin === location.origin || (Object.values(SITIOS).includes(location.origin) && Object.values(SITIOS).includes(url.origin))

// La liga que se tocó, si lleva a otra página en esta misma pestaña
function destino(e) {
  const a = e.target.closest?.("a[href]")
  if (e.defaultPrevented || !a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.hasAttribute("download") || (a.target && a.target !== "_self")) return null
  const url = new URL(a.href)
  if (!/^https?:$/.test(url.protocol) || url.pathname.startsWith("/api/")) return null
  if (url.origin === location.origin && url.pathname === location.pathname && url.search === location.search && url.hash) return null
  return { a, url }
}
const afuera = (a) => Object.assign(a, { target: "_blank", rel: "noopener" })

if (window.parent !== window) dentro()
else afueraDelMarco()

// ---- La página que va dentro del marco
function dentro() {
  raiz.classList.add("en-marco")
  const decir = (datos) => parent.postMessage({ solaris: true, ...datos }, "*")
  const aqui = () => decir({ tipo: "pagina", url: location.origin + location.pathname + location.hash, titulo: document.title })
  aqui()
  addEventListener("hashchange", aqui)
  addEventListener("solaris-pausa", () => decir({ tipo: "pausa" }))
  document.addEventListener("click", (e) => {
    const d = destino(e)
    if (d && !cabe(d.url)) afuera(d.a)
  })
}

// ---- La página que tiene el reproductor
function afueraDelMarco() {
  let caja, control, marco, lugar, aLaVista = false, activa = false, listo = false, tocarAlEstar = false
  const boton = crear("button", { type: "button", className: "musica-boton" })
  boton.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18.2a3 3 0 1 1-2-2.83V5l12-2.5v12.7a3 3 0 1 1-2-2.83V7.1L9 8.75z" /></svg>`
  boton.append(t("Música", "Music"))
  boton.addEventListener("click", () => {
    activa = true
    armar()
    if (listo) control?.play()
    else tocarAlEstar = true
    acomodar()
  })
  lugar = document.getElementById("musica-lugar")
  document.body.append(boton)

  function armar() {
    if (caja) return
    const hueco = crear("div")
    const lista = crear("button", { type: "button", textContent: t("Lista", "List"), ariaExpanded: "false" })
    const cerrar = crear("button", { type: "button", ariaLabel: t("Cerrar la música", "Close the music"), textContent: "×" })
    caja = crear("section", { className: "musica", ariaLabel: t("Música de Solaris Fractal", "Music by Solaris Fractal") }, crear("div", { className: "musica-disco" }, hueco), crear("div", { className: "musica-mandos" }, cerrar, lista))
    lista.addEventListener("click", () => { lista.ariaExpanded = String(caja.classList.toggle("abierta")) })
    cerrar.addEventListener("click", () => {
      control?.pause()
      if (!control) caja.querySelector("iframe")?.remove()
      activa = false
      acomodar()
    })
    document.body.append(caja)
    const simple = () => { // sin la ayuda de Spotify se pone su marco normal, y se da por encendido al tocarlo
      if (listo) return
      listo = true
      caja.querySelector(".musica-disco").replaceChildren(crear("iframe", { src: `https://open.spotify.com/embed/artist/${ARTISTA}?theme=0`, title: "Spotify", allow: "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" }))
      addEventListener("blur", () => { if (caja.contains(document.activeElement)) encender() })
    }
    const reloj = setTimeout(simple, 9000)
    window.onSpotifyIframeApiReady = (api) => api.createController(hueco, { uri: `spotify:artist:${ARTISTA}`, theme: "dark" }, (c) => {
      c.addListener("ready", () => {
        if (listo) return
        clearTimeout(reloj)
        listo = true
        control = c
        caja.querySelector("iframe").title = t("Solaris Fractal en Spotify", "Solaris Fractal on Spotify")
        if (tocarAlEstar) c.play()
      })
      c.addListener("playback_update", ({ data }) => { if (data && !data.isPaused && data.playingURI) encender() })
    })
    document.head.append(crear("script", { src: "https://open.spotify.com/embed/iframe-api/v1", async: true, onerror: simple }))
    acomodar() // si el lugar ya estaba a la vista, nadie más lo avisa
  }
  function encender() {
    if (activa) return
    activa = true
    acomodar()
  }

  // En el inicio el reproductor vive en «Dale play»; cuando ese lugar sale de la pantalla, baja a la esquina
  function acomodar() {
    const enLugar = Boolean(lugar && aLaVista && !marco)
    boton.hidden = activa || enLugar || Boolean(marco)
    raiz.classList.toggle("con-musica", activa)
    if (!caja) return
    caja.classList.toggle("fija", !enLugar)
    caja.hidden = !enLugar && !activa
    if (enLugar) {
      const r = lugar.getBoundingClientRect()
      caja.style.cssText = `left:${r.left + scrollX}px;top:${r.top + scrollY}px;width:${r.width}px;height:${r.height}px`
    } else caja.style.cssText = ""
  }
  if (lugar) {
    new IntersectionObserver(([x]) => { if (x.isIntersecting) armar() }, { rootMargin: "700px" }).observe(lugar)
    new IntersectionObserver((l) => { aLaVista = l.at(-1).isIntersecting; acomodar() }, { rootMargin: "-56px 0px 0px" }).observe(lugar)
    const medir = new ResizeObserver(acomodar)
    medir.observe(lugar)
    medir.observe(document.body)
  }
  acomodar()
  addEventListener("solaris-pausa", () => control?.pause())

  // ---- El marco
  // En la barra de direcciones queda una dirección que también funciona sola: /agenda y /tarot mandan a su sitio (_redirects)
  function direccion(url) {
    if (url.origin === location.origin) return url.pathname + url.hash
    const sitio = Object.keys(SITIOS).find((k) => SITIOS[k] === url.origin)
    return `/${sitio}${url.pathname === "/" ? "" : url.pathname}${url.hash}`
  }
  const titulo = document.title
  const demas = () => [...document.body.children].filter((e) => e !== caja && e !== marco && !e.matches("script, .prisma-cursor, .chispa"))
  function abrir(url) {
    marco = crear("iframe", { className: "musica-marco", src: url.href, title: t("Página de Solaris Fractal", "Solaris Fractal page"), allow: "autoplay; encrypted-media; fullscreen; picture-in-picture; clipboard-write; web-share" })
    marco.allowFullscreen = true
    document.body.append(marco)
    for (const e of demas()) e.inert = true
    raiz.classList.add("con-marco")
    acomodar()
  }
  function quitar() {
    marco.remove()
    marco = null
    for (const e of demas()) e.inert = false
    raiz.classList.remove("con-marco")
    document.title = titulo
    acomodar()
  }
  document.addEventListener("click", (e) => {
    const d = activa && !marco && destino(e)
    if (!d) return
    if (!cabe(d.url)) return void afuera(d.a)
    e.preventDefault()
    history.pushState({ marco: d.url.href }, "", direccion(d.url))
    abrir(d.url)
  })
  addEventListener("popstate", (e) => {
    const a = e.state?.marco
    if (!a && marco) quitar()
    else if (a && !marco) abrir(new URL(a))
  })
  // Al recargar, el marco ya no está: que quede la página que dice la dirección
  if (history.state?.marco) history.replaceState(null, "")
  addEventListener("message", ({ source, origin, data }) => {
    if (!marco || source !== marco.contentWindow || !data?.solaris) return
    if (data.tipo === "pausa") return control?.pause()
    if (data.tipo !== "pagina") return
    const url = new URL(data.url)
    if (url.origin !== origin || !cabe(url)) return
    if (!activa) return location.replace(url.href) // ya cerraron la música: se vuelve a navegar normal
    history.replaceState({ marco: url.href }, "", direccion(url))
    document.title = String(data.titulo)
  })
}
