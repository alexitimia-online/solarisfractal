// /api/canal: los últimos videos de los dos canales de YouTube y las últimas publicaciones de Instagram.
// YouTube no pide clave: es la lista pública de cada canal. Instagram se conecta con la variable
// INSTAGRAM_FEED (la dirección del feed JSON de behold.so); sin ella, la página muestra las que trae escritas.
const CANALES = ["UC8qXmpM0UTS_2JtWx3Di1Ig", "UCLp_-gKn5svqXV7C_fyLVZA"] // @SolarisFractal y @AwakenHZ
const LETRAS = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&apos;": "'" }

// «La Princesa y la Bruja ~ Solaris Fractal» se queda en «La Princesa y la Bruja»
export const limpiar = (t) => t.replace(/&(?:amp|lt|gt|quot|apos|#39);/g, (x) => LETRAS[x]).replace(/\s*[~|–-]\s*Solaris Fractal\s*$/i, "").trim()

export function leer(xml) {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].flatMap(([, e]) => {
    const dato = (tag) => e.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1]
    const [id, titulo, fecha] = ["yt:videoId", "title", "published"].map(dato)
    return /^[\w-]{11}$/.test(id ?? "") && titulo ? [{ id, titulo: limpiar(titulo), fecha }] : []
  })
}

const pedir = (url) => fetch(url, { signal: AbortSignal.timeout(5000) }).then((r) => (r.ok ? r : null)).catch(() => null)

async function videosDe(canal) {
  // La lista UULF trae solo los videos largos, sin Shorts
  const r = (await pedir(`https://www.youtube.com/feeds/videos.xml?playlist_id=UULF${canal.slice(2)}`)) ?? (await pedir(`https://www.youtube.com/feeds/videos.xml?channel_id=${canal}`))
  return r ? leer(await r.text()) : []
}

async function instagram() {
  const url = process.env.INSTAGRAM_FEED
  const d = url && (await (await pedir(url))?.json().catch(() => null))
  return (d?.posts ?? []).slice(0, 6).map((p) => ({
    url: p.permalink,
    imagen: p.sizes?.medium?.mediaUrl ?? p.thumbnailUrl ?? p.mediaUrl,
    texto: (p.prunedCaption ?? p.caption ?? "").slice(0, 120),
  })).filter((p) => p.url && p.imagen)
}

export default async () => {
  const [listas, fotos] = await Promise.all([Promise.all(CANALES.map(videosDe)), instagram()])
  const videos = listas.flat().sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 7)
  const sirve = videos.length > 0
  return Response.json({ videos, instagram: fotos }, {
    headers: {
      "cache-control": "public, max-age=300",
      "netlify-cdn-cache-control": sirve ? "public, durable, s-maxage=3600, stale-while-revalidate=86400" : "public, s-maxage=60",
    },
  })
}

export const config = { path: "/api/canal" }
