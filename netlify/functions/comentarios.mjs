// Comentarios del blog de solarisfractal.com mientras sale solarisfractal.app.
// Se entra con Google o Facebook; solo se guardan el nombre público y una clave que no deja ver la cuenta. Ni correo ni foto.
// Variables en Netlify: COMENTARIOS_ADMIN (correos de Google que revisan, con comas),
// GOOGLE_ID y GOOGLE_SECRETO, FACEBOOK_ID y FACEBOOK_SECRETO. Sin las de una red, su botón no sale; sin ninguna, no sale la caja.
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto"
import { getStore } from "../lib/blobs.mjs"

const V = (n) => process.env[n] || ""
const FB = "v26.0"
const LARGO = 2000
const CLAVE = /^blog-\d{3}$/
const ID = /^[a-z0-9]{6,12}-[\w-]{8}$/
const VOLVER = /^\/(?:en\/)?blog(?:\/[a-z0-9-]*)?$/
const almacen = () => globalThis.ALMACEN_DE_PRUEBA ?? getStore({ name: "comentarios-blog", consistency: "strong" })

// La llave que firma las sesiones se crea sola la primera vez y vive en el almacén del sitio. Si se borra, cada quien pierde el dominio de sus comentarios.
let llave = ""
async function prepara() {
  if (llave || !redes().length) return
  const a = almacen(), lee = async () => (await a.get("llave", { type: "json" }))?.k || ""
  llave = await lee()
  if (!llave) { await a.setJSON("llave", { k: randomBytes(32).toString("hex") }, { onlyIfNew: true }); llave = await lee() }
  if (llave.length < 32) throw new Error("comentarios: falta la llave")
}
const sello = (t) => createHmac("sha256", llave || randomBytes(32)).update(t).digest("base64url")
const firma = (d) => { const t = Buffer.from(JSON.stringify(d)).toString("base64url"); return `${t}.${sello(t)}` }
const abre = (v) => {
  const [t, s] = (v || "").split("."), b = Buffer.from(s || ""), c = Buffer.from(sello(t || ""))
  if (b.length !== c.length || !timingSafeEqual(b, c)) return null
  const d = JSON.parse(Buffer.from(t, "base64url"))
  return d.fin > Date.now() ? d : null
}
const galleta = (req, n) => (req.headers.get("cookie") || "").split(/;\s*/).find((x) => x.startsWith(n + "="))?.slice(n.length + 1)
const pon = (n, v, seg) => `${n}=${v}; Path=/; Max-Age=${seg}; HttpOnly; Secure; SameSite=Lax`
const json = (d, status = 200, h = {}) => Response.json(d, { status, headers: { "cache-control": "no-store", ...h } })
const va = (a, galletas = []) => { const h = new Headers({ location: a, "cache-control": "no-store" }); galletas.forEach((g) => h.append("set-cookie", g)); return new Response(null, { status: 302, headers: h }) }
const redes = () => [["google", "GOOGLE"], ["facebook", "FACEBOOK"]].filter(([, n]) => V(n + "_ID") && V(n + "_SECRETO")).map(([r]) => r)
const sesion = (req) => { const s = abre(galleta(req, "sf_c")); return s?.u ? s : null }

// ---- Entrar
function entrar(req, url) {
  const con = url.searchParams.get("con"), admin = url.searchParams.has("revisar")
  const volver = admin ? "/blog/revisar" : VOLVER.test(url.searchParams.get("volver")) ? url.searchParams.get("volver") : "/blog"
  if (!redes().includes(con) || (admin && con !== "google")) return va(volver)
  const e = { s: randomBytes(18).toString("base64url"), v: randomBytes(32).toString("base64url"), con, volver, admin, fin: Date.now() + 6e5 }
  const q = { client_id: V(con.toUpperCase() + "_ID"), redirect_uri: `${url.origin}/api/comentarios/regreso`, response_type: "code", state: e.s }
  const a = con === "google"
    ? "https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams({ ...q, scope: admin ? "openid email profile" : "openid profile", prompt: "select_account", code_challenge: createHash("sha256").update(e.v).digest("base64url"), code_challenge_method: "S256" })
    : `https://www.facebook.com/${FB}/dialog/oauth?` + new URLSearchParams({ ...q, scope: "public_profile" })
  return va(a, [pon("sf_e", firma(e), 600)])
}
const pide = async (u, o) => { const r = await fetch(u, { ...o, signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(`${new URL(u).host} ${r.status}`); return r.json() }
async function persona(e, code, url) {
  const redirect_uri = `${url.origin}/api/comentarios/regreso`
  if (e.con === "google") {
    const t = await pide("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({ client_id: V("GOOGLE_ID"), client_secret: V("GOOGLE_SECRETO"), code, redirect_uri, grant_type: "authorization_code", code_verifier: e.v }) })
    const p = await pide("https://openidconnect.googleapis.com/v1/userinfo", { headers: { authorization: `Bearer ${t.access_token}` } })
    return { id: p.sub, n: p.name, correo: p.email_verified ? p.email : "" }
  }
  const t = await pide(`https://graph.facebook.com/${FB}/oauth/access_token?` + new URLSearchParams({ client_id: V("FACEBOOK_ID"), client_secret: V("FACEBOOK_SECRETO"), code, redirect_uri }))
  const p = await pide(`https://graph.facebook.com/${FB}/me?` + new URLSearchParams({ fields: "id,name", access_token: t.access_token, appsecret_proof: createHmac("sha256", V("FACEBOOK_SECRETO")).update(t.access_token).digest("hex") }))
  return { id: p.id, n: p.name }
}
async function regreso(req, url) {
  const e = abre(galleta(req, "sf_e")), borra = pon("sf_e", "", 0)
  if (!e?.s || e.s !== url.searchParams.get("state")) return va("/blog", [borra])
  const fin = e.admin ? e.volver : e.volver + "#comentarios"
  const code = url.searchParams.get("code")
  if (!code) return va(fin, [borra]) // canceló
  let p
  try { p = await persona(e, code, url) } catch (x) { console.error("comentarios, entrar:", x.message); return va(fin, [borra]) }
  if (!p.id) return va(fin, [borra])
  const admin = e.admin && V("COMENTARIOS_ADMIN").toLowerCase().split(",").map((x) => x.trim()).filter(Boolean).includes((p.correo || "").toLowerCase())
  const dias = admin ? 1 : 30
  const s = { u: sello(`${e.con}:${p.id}`).slice(0, 22), n: String(p.n || "").trim().slice(0, 60) || "…", r: e.con, a: admin || undefined, fin: Date.now() + dias * 864e5 }
  return va(fin, [borra, pon("sf_c", firma(s), dias * 86400)])
}

// ---- Leer y escribir
async function todos(prefijo) {
  const a = almacen(), { blobs } = await a.list({ prefix: prefijo })
  return (await Promise.all(blobs.map(({ key }) => a.get(key, { type: "json" })))).filter(Boolean)
}
const muestra = (c, s) => (c.estado === "borrado" ? { id: c.id, borrado: true, fecha: c.fecha } : { id: c.id, a: c.a, n: c.n, r: c.r, sf: c.sf, texto: c.texto, idioma: c.idioma, fecha: c.fecha, espera: c.estado === "espera" || undefined, mio: c.u === s?.u || undefined })
async function lista(req, url) {
  const con = redes(), s = con.length ? sesion(req) : null, clave = url.searchParams.get("clave")
  if (!con.length) return json({ con, comentarios: [] })
  if (!CLAVE.test(clave)) return json({ error: "clave" }, 400)
  const c = (await todos(`c/${clave}/`)).filter((x) => x.estado !== "espera" || x.u === s?.u).sort((x, y) => x.fecha.localeCompare(y.fecha))
  return json({ con, yo: s && { n: s.n, r: s.r }, comentarios: c.map((x) => muestra(x, s)) })
}
async function escribe(req, s) {
  const d = await req.json().catch(() => null), texto = typeof d?.texto === "string" ? d.texto.replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim() : ""
  if (!d || !CLAVE.test(d.clave) || !texto || texto.length > LARGO) return json({ error: "datos" }, 400)
  const a = almacen(), p = (await a.get(`p/${s.u}`, { type: "json" })) ?? { estado: "nueva", t: [] }
  if (p.estado === "bloqueada") return json({ error: "bloqueada" }, 403)
  const hace = p.t.filter((x) => x > Date.now() - 6e5)
  if (hace.length >= 5) return json({ error: "espera" }, 429)
  let padre = null
  if (d.a) {
    padre = ID.test(d.a) ? await a.get(`c/${d.clave}/${d.a}`, { type: "json" }) : null
    if (!padre || padre.estado !== "visible") return json({ error: "datos" }, 400)
  }
  const id = `${Date.now().toString(36)}-${randomBytes(6).toString("base64url")}`
  const c = { id, clave: d.clave, a: padre ? padre.a || padre.id : undefined, u: s.u, n: s.n, r: s.r, texto, idioma: d.idioma === "en" ? "en" : "es", fecha: new Date().toISOString(), estado: s.a || p.estado === "buena" ? "visible" : "espera", sf: s.a }
  if (s.a) c.n = "Solaris Fractal"
  await a.setJSON(`p/${s.u}`, { ...p, t: [...hace, Date.now()] })
  await a.setJSON(`c/${d.clave}/${id}`, c)
  return json({ comentario: muestra(c, s) }, 201)
}
async function quita(a, c) {
  const k = `c/${c.clave}/${c.id}`
  const conRespuestas = !c.a && (await todos(`c/${c.clave}/`)).some((x) => x.a === c.id)
  // si alguien ya respondió, queda el hueco sin texto ni nombre
  if (conRespuestas) await a.setJSON(k, { id: c.id, clave: c.clave, fecha: c.fecha, estado: "borrado" })
  else await a.delete(k)
}
async function cambia(req, s, accion) {
  const d = await req.json().catch(() => null)
  if (!d || !CLAVE.test(d.clave) || !ID.test(d.id)) return json({ error: "datos" }, 400)
  const a = almacen(), k = `c/${d.clave}/${d.id}`, c = await a.get(k, { type: "json" })
  if (!c || c.estado === "borrado") return json({ error: "no está" }, 404)
  if (accion === "borrar" && (s.a || c.u === s.u)) { await quita(a, c); return json({ listo: true }) }
  if (accion === "reportar") { await a.setJSON(`r/${d.clave}/${d.id}/${s.u}`, { clave: d.clave, id: d.id }); return json({ listo: true }) }
  if (!s.a) return json({ error: "permiso" }, 403)
  const p = (await a.get(`p/${c.u}`, { type: "json" })) ?? { t: [] }
  if (accion === "aprobar") {
    await a.setJSON(`p/${c.u}`, { ...p, estado: "buena" })
    await a.setJSON(k, { ...c, estado: "visible" })
  } else if (accion === "bloquear") {
    await a.setJSON(`p/${c.u}`, { ...p, estado: "bloqueada" })
    for (const x of (await todos("c/")).filter((x) => x.u === c.u)) await quita(a, x)
  } else return json({ error: "acción" }, 404)
  return json({ listo: true })
}

// ---- La página para revisar
const h = (t) => String(t).replace(/[&<>"']/g, (x) => `&#${x.charCodeAt(0)};`)
async function revisar(req) {
  const s = sesion(req), pagina = (c, n = "") => new Response(`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Revisar comentarios: Solaris Fractal</title><style nonce="${n}">body{max-width:44rem;margin:0 auto;padding:2rem 1.25rem;background:#05060d;color:#fff8e8;font:1.125rem/1.6 system-ui,sans-serif}a{color:#ffd21f}li{list-style:none;padding:1.2rem 0;border-top:1px solid #fff4}ul{padding:0}p{white-space:pre-line;overflow-wrap:anywhere;margin:.4rem 0 .9rem}button,.b{display:inline-block;min-height:2.9rem;padding:.6rem 1.2rem;margin:0 .5rem .5rem 0;border:0;border-radius:99px;font:800 1rem system-ui;background:#fff;color:#1b1130;text-decoration:none;cursor:pointer;box-sizing:border-box}.si{background:#ffd21f}</style><h1>Comentarios del blog</h1>${c}`, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex", "content-security-policy": `default-src 'none'; style-src 'nonce-${n}'; script-src 'nonce-${n}'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'` } })
  const n = randomBytes(12).toString("base64url")
  if (!redes().includes("google")) return pagina("<p>Falta conectar Google en Netlify.</p>", n)
  if (!s?.a) return pagina(`<p>${s ? "Esta sesión no tiene permiso para revisar. Entra con la cuenta de Google de Solaris." : "Entra con la cuenta de Google de Solaris."}</p><a class="b si" href="/api/comentarios/entrar?con=google&amp;revisar">Entrar con Google</a>`, n)
  const [cs, rs] = await Promise.all([todos("c/"), todos("r/")])
  const rep = {}; rs.forEach((r) => (rep[r.clave + r.id] = (rep[r.clave + r.id] || 0) + 1))
  const fila = (c) => `<li data-clave="${c.clave}" data-id="${c.id}"><strong>${h(c.n)}</strong>, ${c.r}, ${c.clave}, ${c.fecha.slice(0, 10)}${rep[c.clave + c.id] ? `, reportado ${rep[c.clave + c.id]} ${rep[c.clave + c.id] === 1 ? "vez" : "veces"}` : ""}<p>${h(c.texto)}</p>${c.estado === "espera" ? '<button class="si" data-a="aprobar">Aprobar</button>' : ""}<button data-a="borrar">Borrar</button>${c.sf ? "" : '<button data-a="bloquear">Bloquear a esta persona</button>'}</li>`
  const vivos = cs.filter((c) => c.estado !== "borrado").sort((x, y) => y.fecha.localeCompare(x.fecha)), pone = (t, l, v) => `<h2>${t}</h2>${l.length ? `<ul>${l.map(fila).join("")}</ul>` : `<p>${v}</p>`}`
  return pagina(pone("Esperan tu visto bueno", vivos.filter((c) => c.estado === "espera"), "No hay comentarios pendientes.") + pone("Reportados", vivos.filter((c) => c.estado === "visible" && rep[c.clave + c.id]), "Nadie ha reportado nada.") + pone("Publicados", vivos.filter((c) => c.estado === "visible").slice(0, 100), "Todavía no hay comentarios publicados.") + `<script nonce="${n}">let seguro;document.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;const a=b.dataset.a;if(a!=="aprobar"&&seguro!==b){seguro=b;b.textContent=a==="borrar"?"Sí, borrar":"Sí, bloquear y borrar todo lo suyo";return}b.disabled=true;const l=b.closest("li");const r=await fetch("/api/comentarios/"+a,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({clave:l.dataset.clave,id:l.dataset.id})}).catch(()=>0);if(r&&r.ok)location.reload();else{b.disabled=false;b.textContent="No se pudo. Intenta otra vez"}})</script>`, n)
}

export default async (req) => {
  await prepara()
  const url = new URL(req.url), accion = url.pathname.replace(/^\/api\/comentarios\/?/, "").replace(/\/$/, "")
  if (url.pathname === "/blog/revisar") return revisar(req)
  if (req.method === "GET") {
    if (!accion) return lista(req, url)
    if (accion === "entrar") return entrar(req, url)
    if (accion === "regreso") return regreso(req, url)
  }
  if (req.method === "POST") {
    // solo desde las páginas del propio sitio
    if (req.headers.get("origin") !== url.origin) return json({ error: "origen" }, 403)
    if (accion === "salir") return json({ listo: true }, 200, { "set-cookie": pon("sf_c", "", 0) })
    const s = redes().length ? sesion(req) : null
    if (!s) return json({ error: "sesion" }, 401)
    return accion ? cambia(req, s, accion) : escribe(req, s)
  }
  return json({ error: "no existe" }, 404)
}
export const config = { path: ["/api/comentarios", "/api/comentarios/*", "/blog/revisar"] }
