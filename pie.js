// Registro a novedades del pie de página. El mismo archivo en los tres sitios de Solaris.
// Lo atiende la función de agenda.solarisfractal.com, que está conectada al Brevo de Solaris.
const API = "https://agenda.solarisfractal.com/api/novedades"
const EN = document.documentElement.lang === "en"
const t = (es, en) => (EN ? en : es)
const $ = (id) => document.getElementById(id)
const forma = $("pie-formulario")

function mensaje(texto, error = false) {
  $("pie-mensaje").textContent = texto
  $("pie-mensaje").classList.toggle("error", error)
}

async function mandar(datos) {
  // Sin content-type de JSON: así el navegador no hace una consulta previa entre dominios
  const r = await fetch(API, { method: "POST", body: JSON.stringify({ ...datos, idioma: EN ? "en" : "es" }) }).catch(() => null)
  const d = await r?.json().catch(() => null)
  if (!r?.ok) throw new Error(d?.error ?? t("No hubo conexión. Intenta otra vez en unos minutos.", "We couldn’t connect. Try again in a few minutes."))
}

forma.addEventListener("submit", async (evento) => {
  evento.preventDefault()
  const campo = $("pie-correo")
  const boton = forma.querySelector("button")
  campo.removeAttribute("aria-invalid")
  if (!campo.checkValidity()) {
    campo.setAttribute("aria-invalid", "true")
    campo.focus()
    return mensaje(t("Revisa el correo: parece que le falta algo.", "Check that email: something seems to be missing."), true)
  }
  boton.disabled = true
  try {
    await mandar(Object.fromEntries(new FormData(forma)))
    const correo = campo.value.trim()
    mensaje(t(`Te mandamos la bienvenida a ${correo}. Ábrela y toca «Sí, soy yo» para confirmar. ¿No la ves? Asómate a Promociones o a spam.`, `We sent your welcome to ${correo}. Open it and tap “Yes, it’s me” to confirm. Can’t see it? Peek into Promotions or spam.`))
  } catch (error) {
    mensaje(error.message, true)
  } finally {
    boton.disabled = false
  }
})

// Quien toca el botón del correo llega aquí con su llave
const url = new URL(location.href)
const llave = url.searchParams.get("novedades")
if (llave) {
  url.searchParams.delete("novedades")
  history.replaceState(null, "", url)
  mensaje(t("Confirmando tu correo…", "Confirming your email…"))
  $("novedades").scrollIntoView()
  mandar({ llave }).then(
    () => { forma.hidden = true; mensaje(t("Listo, tu correo quedó confirmado. Lo siguiente que sepas de nosotros va a ser algo nuevo.", "All set, your email is confirmed. The next time you hear from us, it’ll be something new.")) },
    (error) => mensaje(error.message, true),
  )
}
