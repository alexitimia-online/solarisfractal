// Instagram no acepta enlaces desde la web: en el teléfono abre el menú de compartir y en la computadora copia el enlace
export const pasaInstagram = async (b) => {
  const aviso = b.closest(".pasa").querySelector(".pasa-aviso"), url = b.dataset.enlace
  if (navigator.share && matchMedia("(pointer: coarse)").matches) {
    try { return await navigator.share({ url, title: document.title }) } catch (e) { if (e.name === "AbortError") return }
  }
  try { await navigator.clipboard.writeText(url); aviso.textContent = aviso.dataset.listo } catch { aviso.textContent = url }
}
document.addEventListener("click", (e) => { const b = e.target.closest(".pasa button"); if (b) pasaInstagram(b) })

// Filtro de la portada por #: la etiqueta elegida queda en la dirección para poder compartirla (/blog#tarot)
const filtro = document.querySelector(".filtro")
if (filtro) {
  const botones = [...filtro.querySelectorAll("button")], fichas = [...document.querySelectorAll(".mas [data-temas]")], dice = filtro.querySelector("p")
  const filtra = () => {
    const pide = decodeURIComponent(location.hash.slice(1)), tema = botones.some((b) => b.dataset.tema === pide) ? pide : ""
    botones.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tema === tema)))
    fichas.forEach((f) => { f.hidden = Boolean(tema) && !f.dataset.temas.split(" ").includes(tema) })
    const n = fichas.filter((f) => !f.hidden).length
    dice.textContent = `${n} ${n === 1 ? dice.dataset.uno : dice.dataset.varias}`
  }
  filtro.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return
    history.replaceState(history.state, "", b.dataset.tema && b.getAttribute("aria-pressed") !== "true" ? "#" + b.dataset.tema : location.pathname + location.search)
    filtra()
  })
  addEventListener("hashchange", filtra)
  filtro.hidden = false
  filtra()
}
