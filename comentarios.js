// La caja de comentarios del blog. Habla con /api/comentarios; si el servidor no tiene con qué dejar entrar, no aparece.
const EN = () => document.documentElement.lang === "en", t = (es, en) => (EN() ? en : es)
const API = "/api/comentarios", MARCO = window.parent !== window
const RED = { google: "Google", facebook: "Facebook" }
const LOGO = {
  google: "M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z",
  facebook: "M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.026 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971H15.83c-1.491 0-1.956.93-1.956 1.886v2.264h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z",
}
const crea = (tag, d = {}, ...h) => { const e = Object.assign(document.createElement(tag), d); e.append(...h.filter(Boolean)); return e }
const manda = async (accion, datos) => {
  try {
    const r = await fetch(API + accion, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(datos) })
    return r.ok ? { ok: true, ...(await r.json()) } : { ok: false, estado: r.status }
  } catch { return { ok: false } }
}
const cuando = (f) => new Date(f).toLocaleDateString(t("es-MX", "en-US"), { day: "numeric", month: "long", year: "numeric" })

export async function comentarios(s) {
  let d
  try { d = await (await fetch(`${API}?clave=${s.dataset.clave}`)).json() } catch { return }
  if (!d?.con?.length) return
  const lista = crea("ol"), caja = crea("div", { className: "escribir" }), aviso = crea("p", { className: "aviso" })
  aviso.setAttribute("role", "status")
  s.replaceChildren(crea("h2", { textContent: t("Comentarios", "Comments") }), caja, aviso, lista)
  let responde = null

  function escribir() {
    if (!d.yo) {
      const volver = location.pathname.replace(/\.html$/, "")
      caja.replaceChildren(crea("p", { textContent: t("¿Con qué cuenta quieres comentar?", "Which account do you want to comment with?") }), crea("div", { className: "cuentas" }, ...d.con.map((c) => {
        const a = crea("a", { href: `${API}/entrar?con=${c}&volver=${encodeURIComponent(volver)}` })
        if (MARCO) a.target = "_top" // ni Google ni Facebook abren dentro de un marco
        a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" class="de-${c}"><path d="${LOGO[c]}" /></svg>`
        a.append(RED[c]); return a
      })), crea("p", { className: "letra-chica", textContent: t("Se verá el nombre público de esa cuenta. No pedimos tu correo ni publicamos nada en tu red.", "People will see that account’s public name. We don’t ask for your email or post anything on your network.") }))
      return
    }
    const area = crea("textarea", { id: "comentario", rows: 4, maxLength: 2000, required: true })
    const sale = crea("button", { type: "button", className: "liga", textContent: t("Salir", "Sign out"), onclick: async () => { if ((await manda("/salir", {})).ok) { d.yo = null; responde = null; escribir(); pinta() } } })
    const envia = crea("button", { type: "submit", textContent: responde ? t("Responder", "Reply") : t("Comentar", "Comment") })
    const f = crea("form", {}, crea("p", { className: "quien" }, crea("strong", { textContent: d.yo.n }), sale), crea("label", { htmlFor: "comentario", textContent: responde ? t("Tu respuesta a ", "Your reply to ") + responde.n : t("Tu comentario", "Your comment") }), area,
      crea("div", { className: "botones" }, envia, responde && crea("button", { type: "button", className: "liga", textContent: t("Cancelar", "Cancel"), onclick: () => { responde = null; escribir() } })))
    f.onsubmit = async (e) => {
      e.preventDefault()
      if (!area.value.trim()) return
      envia.disabled = true
      const r = await manda("", { clave: s.dataset.clave, a: responde?.id, texto: area.value, idioma: t("es", "en") })
      envia.disabled = false
      if (!r.ok) {
        aviso.textContent = r.estado === 401 ? t("Tu sesión terminó. Copia tu texto y vuelve a entrar.", "Your session ended. Copy your text and sign in again.")
          : r.estado === 429 ? t("Vas muy rápido. Espera unos minutos y vuelve a intentarlo.", "You’re going fast. Wait a few minutes and try again.")
          : r.estado === 403 ? t("Esta cuenta no puede comentar.", "This account can’t comment.")
          : t("No se pudo enviar. Tu texto sigue aquí: intenta otra vez.", "It didn’t send. Your text is still here: try again.")
        return
      }
      d.comentarios.push(r.comentario); responde = null; escribir(); pinta()
      aviso.textContent = r.comentario.espera ? t("Recibido. Por ser tu primer comentario, lo leemos antes de publicarlo.", "Got it. Since it’s your first comment, we read it before it goes up.") : t("Publicado.", "Posted.")
    }
    caja.replaceChildren(f)
  }
  function uno(c) {
    if (c.borrado) return crea("li", {}, crea("p", { className: "letra-chica", textContent: t("Comentario borrado", "Deleted comment") }))
    const acc = crea("div", { className: "acciones" })
    if (!c.espera) acc.append(crea("button", { type: "button", className: "liga", textContent: t("Responder", "Reply"), ariaLabel: t("Responder a ", "Reply to ") + c.n, onclick: () => { if (d.yo) { responde = c; escribir() } s.scrollIntoView({ block: "start" }); caja.querySelector("textarea, a")?.focus({ preventScroll: true }) } }))
    if (c.mio) acc.append(crea("button", { type: "button", className: "liga", textContent: t("Borrar", "Delete"), onclick: async (e) => {
      const b = e.currentTarget
      if (!b.dataset.si) { b.dataset.si = 1; b.textContent = t("Sí, borrar", "Yes, delete"); return }
      if ((await manda("/borrar", { clave: s.dataset.clave, id: c.id })).ok) { if (d.comentarios.some((x) => x.a === c.id)) Object.assign(c, { borrado: true }); else d.comentarios = d.comentarios.filter((x) => x !== c); if (responde === c) { responde = null; escribir() } pinta() } else aviso.textContent = t("No se pudo borrar. Intenta otra vez.", "Couldn’t delete it. Try again.")
    } }))
    else if (d.yo) acc.append(crea("button", { type: "button", className: "liga", textContent: t("Reportar", "Report"), onclick: async (e) => { const b = e.currentTarget; b.disabled = true; if ((await manda("/reportar", { clave: s.dataset.clave, id: c.id })).ok) b.textContent = t("Reportado", "Reported"); else b.disabled = false } }))
    const p = crea("p", { className: "dicho", textContent: c.texto, lang: c.idioma })
    const li = crea("li", { className: c.a ? "respuesta" : "" }, crea("p", {}, crea("strong", { className: c.sf ? "de-casa" : "", textContent: c.n }), crea("small", { textContent: " " + cuando(c.fecha) + (c.espera ? t(", espera revisión", ", waiting for review") : "") })), p, acc)
    return li
  }
  function pinta() {
    const raices = d.comentarios.filter((c) => !c.a).sort((a, b) => b.fecha.localeCompare(a.fecha))
    lista.replaceChildren(...raices.flatMap((c) => [uno(c), ...d.comentarios.filter((x) => x.a === c.id).sort((a, b) => a.fecha.localeCompare(b.fecha)).map(uno)]))
    lista.hidden = !raices.length
  }
  escribir(); pinta(); s.hidden = false
  if (location.hash === "#comentarios") s.scrollIntoView()
}
document.querySelectorAll(".comentarios").forEach(comentarios)
