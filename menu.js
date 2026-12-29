// En celular, el prisma abre y cierra el menú. El mismo archivo en los tres sitios de Solaris.
const boton = document.querySelector(".menu-boton")
const menu = boton.closest(".menu")
const abrir = (si) => boton.setAttribute("aria-expanded", si)

boton.addEventListener("click", () => abrir(boton.getAttribute("aria-expanded") !== "true"))
document.addEventListener("click", (e) => { if (!menu.contains(e.target)) abrir(false) })
menu.addEventListener("focusout", (e) => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) abrir(false) })
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || boton.getAttribute("aria-expanded") !== "true") return
  abrir(false)
  boton.focus()
})
// Al volver con «atrás», la página puede regresar con el menú abierto
addEventListener("pageshow", () => abrir(false))
