// Instagram no acepta enlaces desde la web: en el teléfono abre el menú de compartir y en la computadora copia el enlace
export const pasaInstagram = async (b) => {
  const aviso = b.closest(".pasa").querySelector(".pasa-aviso"), url = b.dataset.enlace
  if (navigator.share && matchMedia("(pointer: coarse)").matches) {
    try { return await navigator.share({ url, title: document.title }) } catch (e) { if (e.name === "AbortError") return }
  }
  try { await navigator.clipboard.writeText(url); aviso.textContent = aviso.dataset.listo } catch { aviso.textContent = url }
}
document.addEventListener("click", (e) => { const b = e.target.closest(".pasa button"); if (b) pasaInstagram(b) })

// Filtro de la portada por #: se pueden encender varias etiquetas y salen las entradas que tengan cualquiera de ellas. Quedan en la dirección para compartirlas (/blog#tarot,familia)
const filtro = document.querySelector(".filtro")
if (filtro) {
  const botones = [...filtro.querySelectorAll("[data-tema]")], fichas = [...document.querySelectorAll(".mas [data-temas]")], dice = filtro.querySelector("p")
  const mesas = document.querySelector(".mas.barajas"), barajas = mesas && ponBarajas(mesas, filtro)
  const filtra = () => {
    const pide = decodeURIComponent(location.hash.slice(1)).split(","), puestos = botones.filter((b) => b.dataset.tema && pide.includes(b.dataset.tema)), temas = puestos.map((b) => b.dataset.tema)
    botones.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tema ? temas.includes(b.dataset.tema) : !temas.length)))
    filtro.querySelector(".limpia").setAttribute("aria-disabled", String(!temas.length))
    fichas.forEach((f) => { f.hidden = temas.length > 0 && !f.dataset.temas.split(" ").some((t) => temas.includes(t)) })
    const quedan = fichas.filter((f) => !f.hidden), n = quedan.length
    barajas?.(quedan)
    dice.textContent = `${n} ${n === 1 ? dice.dataset.uno : dice.dataset.varias}${puestos.length ? dice.dataset.con + puestos.map((b) => b.textContent).join(dice.dataset.o) : ""}`
  }
  filtro.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tema], .limpia"); if (!b || b.getAttribute("aria-disabled") === "true") return
    const temas = b.dataset.tema ? botones.filter((x) => x.dataset.tema && (x.getAttribute("aria-pressed") === "true") !== (x === b)).map((x) => x.dataset.tema) : []
    history.replaceState(history.state, "", temas.length ? "#" + temas.join(",") : location.pathname + location.search)
    filtra()
  })
  addEventListener("hashchange", filtra)
  filtro.hidden = false
  filtra()
}

// Las barajas: las entradas se reparten en dos franjas de cartas que se deslizan con el dedo, el ratón, la rueda o las flechas.
// Si hay cartas suficientes, la franja da la vuelta. Se mueve sola, despacio, hasta que alguien la toca o la pausa.
function ponBarajas(caja, filtro) {
  const es = document.documentElement.lang.startsWith("es"), t = (a, b) => (es ? a : b)
  const quieto = matchMedia("(prefers-reduced-motion: reduce)")
  const crea = (e, props = {}, ...hijos) => { const n = Object.assign(document.createElement(e), props); n.append(...hijos); return n }
  const flecha = (d, nombre) => { const b = crea("button", { type: "button", innerHTML: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" /></svg>` }); b.setAttribute("aria-label", nombre); return b }
  let pausa = false
  const boton = crea("button", { type: "button", className: "pausa" }), dice = filtro.querySelector("p"), cuenta = crea("div", { className: "cuenta" })
  const rotula = () => { boton.textContent = pausa ? t("Mover las cartas", "Move the cards") : t("Detener las cartas", "Stop the cards") }
  boton.addEventListener("click", () => { pausa = !pausa; rotula(); franjas.forEach((f) => f.despierta()) })
  rotula(); dice.before(cuenta); cuenta.append(dice, boton)

  const franja = (sentido) => {
    const mesa = crea("div", { className: "mesa" }), pie = crea("p"), menos = flecha("M15 5l-7 7 7 7", t("Carta anterior", "Previous card")), mas = flecha("M9 5l7 7-7 7", t("Carta siguiente", "Next card"))
    pie.setAttribute("aria-hidden", "true")
    const el = crea("section", { className: "baraja" }, mesa, crea("div", { className: "pie-baraja" }, menos, pie, mas))
    el.setAttribute("aria-label", sentido < 0 ? t("Primera baraja de entradas", "First deck of posts") : t("Segunda baraja de entradas", "Second deck of posts"))
    let cartas = [], reales = 0, x = 0, meta = null, v = 0, abre = 1, paso = 1, W = 1, da = false, suelta = 0, visible = false, cuadro = 0, antes = 0, dedo = null, movio = false, encima = null, puesta = null, reloj = 0
    const largo = () => cartas.length * paso
    const vuelta = (p) => { if (!da) return p; const L = largo(); return ((p % L) + L * 1.5) % L - L / 2 }
    const tope = (p) => (da ? p : Math.max(-(cartas.length - 1) * paso / 2, Math.min((cartas.length - 1) * paso / 2, p)))
    const lugar = (k) => vuelta((da ? k : k - (cartas.length - 1) / 2) * paso + x)
    const centro = () => cartas.reduce((m, c, k) => (Math.abs(lugar(k)) < Math.abs(lugar(m)) ? k : m), 0)
    const dibuja = () => {
      if (!cartas.length) return
      const s = 1 - (1 - abre) ** 3
      cartas.forEach((c, k) => {
        const p = lugar(k), d = Math.max(-1.3, Math.min(1.3, p / (W / 2))), cerca = Math.max(0, 1 - Math.abs(p) / paso), alza = c === encima ? 1 : cerca
        c.style.transform = `translate3d(${(p * s).toFixed(1)}px,${(d * d * paso * 0.17 * s - alza * paso * 0.05).toFixed(1)}px,0) rotate(${(d * 8 * s + (1 - s) * ((k % 5) - 2) * 3).toFixed(2)}deg) scale(${(1 + alza * 0.1).toFixed(3)})`
        c.style.zIndex = c === encima ? 99 : 50 - Math.round(Math.abs(p) / paso)
        c.style.opacity = Math.abs(p * s) > W / 2 + paso ? 0 : 1 // no con visibility, para que el teclado llegue a todas
      })
      const c = encima || cartas[centro()]
      if (c !== puesta) {
        puesta?.classList.remove("elegida"); c.classList.add("elegida"); puesta = c
        pie.replaceChildren(crea("small", { textContent: c.querySelector(".cuando").textContent }), c.querySelector("h2").textContent)
      }
    }
    const sola = (ahora) => da && !pausa && !quieto.matches && !dedo && !encima && !el.contains(document.activeElement) && ahora > suelta
    const anda = (ahora) => {
      cuadro = 0
      const dt = Math.min(50, ahora - antes || 16); antes = ahora
      if (abre < 1) abre = quieto.matches ? 1 : Math.min(1, abre + dt / 900)
      if (!dedo) {
        if (meta !== null) { const falta = meta - x; x += quieto.matches ? falta : falta * (1 - Math.exp(-dt / 110)); if (Math.abs(meta - x) < 0.4) { x = meta; meta = null } }
        else if (Math.abs(v) > 0.02) { x = tope(x + v * dt); v *= Math.exp(-dt / 320); if (Math.abs(v) <= 0.02) { v = 0; acomoda() } }
        else if (sola(ahora)) x += sentido * dt * 0.016
      }
      dibuja()
      // sin movimiento pendiente la franja descansa; un reloj la despierta cuando le toca andar sola
      clearTimeout(reloj)
      if (dedo || meta !== null || v || abre < 1 || sola(ahora)) despierta()
      else if (sola(Infinity)) reloj = setTimeout(despierta, Math.max(50, suelta - ahora + 20))
    }
    const despierta = () => { if (!cuadro && visible && cartas.length) cuadro = requestAnimationFrame(anda) }
    const acomoda = () => { meta = x - lugar(centro()) }
    const toca = () => { suelta = performance.now() + 5000 }
    const lleva = (k) => { v = 0; meta = tope(x - lugar(k)); toca(); despierta() }
    const mueve = (n) => { const c = centro(); let k = c + n; if (da) { v = 0; meta = (meta ?? x - lugar(c)) - n * paso; toca(); despierta() } else if (k >= 0 && k < cartas.length) lleva(k) }
    menos.addEventListener("click", () => mueve(-1)); mas.addEventListener("click", () => mueve(1))
    mesa.addEventListener("pointerdown", (e) => { if (e.button) return; dedo = { id: e.pointerId, x0: e.clientX, x: e.clientX, t: e.timeStamp }; movio = false; v = 0; meta = null; despierta() })
    mesa.addEventListener("pointermove", (e) => {
      if (!dedo || e.pointerId !== dedo.id) return
      if (!movio && Math.abs(e.clientX - dedo.x0) < 6) return
      if (!movio) { movio = true; mesa.setPointerCapture(dedo.id); mesa.classList.add("agarrada"); encima = null }
      const dx = e.clientX - dedo.x, dt = Math.max(1, e.timeStamp - dedo.t)
      x = tope(x + dx); v = v * 0.6 + (dx / dt) * 0.4; dedo.x = e.clientX; dedo.t = e.timeStamp
    })
    const deja = (e) => {
      if (!dedo || e.pointerId !== dedo.id) return
      if (e.timeStamp - dedo.t > 90 || quieto.matches) v = 0
      v = Math.max(-2.6, Math.min(2.6, v)); dedo = null; mesa.classList.remove("agarrada"); toca()
      if (movio && Math.abs(v) <= 0.02) acomoda()
      despierta()
    }
    mesa.addEventListener("pointerup", deja); mesa.addEventListener("pointercancel", deja)
    mesa.addEventListener("click", (e) => { if (movio) { e.preventDefault(); e.stopPropagation(); movio = false } }, true)
    mesa.addEventListener("dragstart", (e) => e.preventDefault())
    mesa.addEventListener("wheel", (e) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); meta = null; v = 0; x = tope(x - e.deltaX); toca(); despierta() }, { passive: false })
    mesa.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse" && !dedo) { encima = e.target.closest(".chica"); despierta() } })
    mesa.addEventListener("pointerleave", () => { encima = null; toca(); despierta() })
    mesa.addEventListener("focusin", (e) => { const k = cartas.indexOf(e.target.closest(".chica")); if (k >= 0 && e.target.matches(":focus-visible")) lleva(k) })
    el.addEventListener("focusout", () => { toca(); setTimeout(despierta) })
    mesa.addEventListener("keydown", (e) => {
      const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!n) return
      e.preventDefault()
      const k = (cartas.indexOf(document.activeElement) + n + reales) % reales; cartas[k].focus()
    })
    const mide = () => {
      W = mesa.clientWidth || 1; const w = parseFloat(getComputedStyle(cartas[0] || mesa).width) || 150
      const nuevo = w * 1.16; if (paso !== nuevo) { x *= nuevo / paso; paso = nuevo }
    }
    const reparte = (lista) => {
      encima = puesta = meta = null; v = x = 0; cartas = [...lista]; reales = lista.length; el.hidden = !reales
      mesa.replaceChildren(...cartas); if (!reales) return
      mide(); da = reales * paso >= W + paso || reales >= 6
      // en pantallas anchas se repiten cartas para que la vuelta no deje huecos; las repetidas no cuentan para el teclado ni para lectores de pantalla
      while (da && largo() < W + paso * 2) lista.forEach((c) => { const o = c.cloneNode(true); o.tabIndex = -1; o.setAttribute("aria-hidden", "true"); o.classList.remove("elegida"); cartas.push(o); mesa.append(o) })
      menos.hidden = mas.hidden = reales < 2
      abre = quieto.matches ? 1 : 0; suelta = performance.now() + 1800; antes = performance.now(); dibuja(); despierta()
    }
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; antes = performance.now(); despierta() }).observe(el)
    return { el, reparte, despierta, get da() { return da }, get ancho() { return mesa.clientWidth } }
  }
  const franjas = [franja(-1), franja(1)]
  let ultimas = [], ancho = 0
  const reparte = (lista) => {
    ultimas = lista
    const una = lista.length <= 4
    franjas[0].reparte(una ? lista : lista.filter((_, k) => k % 2 === 0)); franjas[1].reparte(una ? [] : lista.filter((_, k) => k % 2))
    boton.hidden = quieto.matches || !franjas.some((f) => f.da); ancho = franjas[0].ancho
  }
  caja.classList.add("lista"); caja.replaceChildren(...franjas.map((f) => f.el))
  caja.querySelectorAll("img").forEach((i) => { i.draggable = false })
  new ResizeObserver(() => { if (ultimas.length && Math.abs(franjas[0].ancho - ancho) > 1) reparte(ultimas) }).observe(caja)
  quieto.addEventListener("change", () => reparte(ultimas))
  return reparte
}
