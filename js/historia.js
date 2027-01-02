// El hilo rojo que une los capítulos: pasa por detrás de las láminas y se jala al bajar. MUESTRA sin publicar.
const zona = document.querySelector(".historia")
const linea = zona.querySelector(".hilo path")
const quieto = matchMedia("(prefers-reduced-motion: reduce)")
let largo = 0
function trazar() {
  const z = zona.getBoundingClientRect()
  const puntos = [[z.width * 0.5, -10], ...[...zona.querySelectorAll(".lamina")].map((l) => { const r = l.getBoundingClientRect(); return [r.left - z.left + r.width / 2, r.top - z.top + r.height / 2] }), [z.width * 0.5, z.height + 40]]
  linea.setAttribute("d", puntos.slice(1).reduce((d, [x, y], i) => { const [a, b] = puntos[i]; const m = (y - b) * 0.55; return `${d}C${a} ${b + m} ${x} ${y - m} ${x} ${y}` }, `M${puntos[0]}`))
  largo = linea.getTotalLength()
  linea.style.strokeDasharray = quieto.matches ? "" : largo
  jalar()
}
function jalar() {
  if (quieto.matches) return
  const z = zona.getBoundingClientRect()
  linea.style.strokeDashoffset = largo * (1 - Math.max(0, Math.min(1, (innerHeight * 0.75 - z.top) / z.height)))
}
new ResizeObserver(trazar).observe(zona)
addEventListener("scroll", jalar, { passive: true })
