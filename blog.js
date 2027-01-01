// Botón «Copiar enlace» de las entradas
const boton = document.querySelector(".pasa button")
boton?.addEventListener("click", async () => {
  const antes = boton.textContent
  try { await navigator.clipboard.writeText(boton.dataset.enlace); boton.textContent = boton.dataset.listo } catch { boton.textContent = boton.dataset.enlace }
  setTimeout(() => (boton.textContent = antes), 2500)
})
