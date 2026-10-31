export const dynamic = "force-dynamic";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const tl = searchParams.get("tl");
  if (!q || !tl || q.length > 200) return new Response("Bad request", { status: 400 });

  const res = await fetch(
    `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(q)}`,
    { headers: { "User-Agent": "Mozilla/5.0", Referer: "https://translate.google.com/" } }
  );
  if (!res.ok) return new Response("Upstream error", { status: 502 });

  const buf = await res.arrayBuffer();
  return new Response(buf, {
    headers: {
      "Content-Type": "audio/mpeg",
      "Content-Length": String(buf.byteLength),
      "Cache-Control": "public, max-age=86400",
    },
  });
}
