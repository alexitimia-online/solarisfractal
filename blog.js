// Instagram no acepta enlaces desde la web: en el teléfono abre el menú de compartir y en la computadora copia el enlace
export const pasaInstagram = async (b) => {
  const aviso = b.closest(".pasa").querySelector(".pasa-aviso"), url = b.dataset.enlace
  if (navigator.share && matchMedia("(pointer: coarse)").matches) {
    try { return await navigator.share({ url, title: document.title }) } catch (e) { if (e.name === "AbortError") return }
  }
  try { await navigator.clipboard.writeText(url); aviso.textContent = aviso.dataset.listo } catch { aviso.textContent = url }
}
document.addEventListener("click", (e) => { const b = e.target.closest(".pasa button"); if (b) pasaInstagram(b) })
