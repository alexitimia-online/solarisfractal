// Registro a las novedades. Lo atiende la función de agenda.solarisfractal.com, que ya está conectada al Brevo de Solaris.
const API = "https://agenda.solarisfractal.com/api/novedades"
const $ = (id) => document.getElementById(id)

function mensaje(texto, error = false) {
  $("mensaje").textContent = texto
  $("mensaje").classList.toggle("error", error)
}

async function mandar(datos) {
  // Sin content-type de JSON: así el navegador no hace una consulta previa entre dominios
  const r = await fetch(API, { method: "POST", body: JSON.stringify(datos) }).catch(() => null)
  const d = await r?.json().catch(() => null)
  if (!r?.ok) throw new Error(d?.error ?? "No hubo conexión. Intenta otra vez en unos minutos.")
}

$("formulario").addEventListener("submit", async (evento) => {
  evento.preventDefault()
  const campo = $("correo")
  const boton = evento.target.querySelector("button")
  campo.removeAttribute("aria-invalid")
  if (!campo.checkValidity()) {
    campo.setAttribute("aria-invalid", "true")
    campo.focus()
    return mensaje("Revisa el correo: parece que le falta algo.", true)
  }
  boton.disabled = true
  try {
    await mandar(Object.fromEntries(new FormData(evento.target)))
    mensaje(`Te mandamos la bienvenida a ${campo.value.trim()}. Ábrela y toca «Sí, soy yo» para confirmar. ¿No la ves? Asómate a Promociones o a spam.`)
  } catch (error) {
    mensaje(error.message, true)
  } finally {
    boton.disabled = false
  }
})

// Quien toca el botón del correo llega aquí con su llave
const llave = new URLSearchParams(location.search).get("novedades")
if (llave) {
  history.replaceState(null, "", location.pathname)
  mensaje("Confirmando tu correo…")
  $("novedades").scrollIntoView()
  mandar({ llave }).then(
    () => { $("formulario").hidden = true; mensaje("Listo, tu correo quedó confirmado. Lo siguiente que sepas de nosotros va a ser algo nuevo.") },
    (error) => mensaje(error.message, true),
  )
}
