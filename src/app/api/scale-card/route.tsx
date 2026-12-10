import { ImageResponse } from "next/og";
import { OG, ogFonts } from "@/lib/og";
import { modeOf } from "@/lib/scaleModes";
import { MODE_NAME } from "@/lib/scaleTexts";

// Cartão de resultado do modo Tamanho (specs/tamanho/04-ux.md, seção 3.1; A14), 1080×1350:
// /api/scale-card?m=cravar&n=7&r=12&p=830&s=5&b=14&g=🟩🟨🟥
// m = modo (cravar, maior ou empilhar), n = nº da partida neste aparelho, r = rodadas, p = pontos, s = melhor sequência da partida, b = recorde, g = quadradinhos.
// Só números e os 3 quadradinhos (nada de texto livre): sem nome do alvo nem tamanho real, e ninguém escreve na imagem.

const TILE: Record<string, string> = { "🟩": OG.lime, "🟨": OG.sun, "🟥": OG.blush };
const int = (v: string | null, max: number) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 && n <= max ? n : null;
};

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const [n, r, p, s, b] = [int(q.get("n"), 1e6), int(q.get("r"), 1e4), int(q.get("p"), 1e6), int(q.get("s"), 1e4), int(q.get("b"), 1e4)];
  const tiles = Array.from(q.get("g") ?? "").filter((t) => t in TILE).slice(0, 15);
  if (n === null || r === null || p === null || s === null || b === null || !r) return new Response("pedido inválido", { status: 400 });

  const stat = (label: string, value: number) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", background: OG.grapeDeep, borderRadius: 32, padding: "24px 48px" }}>
      <div style={{ display: "flex", fontSize: 34, color: OG.lavender }}>{label}</div>
      <div style={{ display: "flex", fontFamily: "Bricolage Grotesque", fontSize: 88, fontWeight: 800, lineHeight: 1 }}>{value}</div>
    </div>
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "96px 80px",
          background: OG.grape,
          color: OG.white,
          fontFamily: "Figtree",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ display: "flex", fontFamily: "Bricolage Grotesque", fontSize: 72, fontWeight: 800, letterSpacing: -2 }}>
            aknewme<span style={{ color: OG.lime }}>.</span>
          </div>
          <div style={{ display: "flex", marginTop: 28, background: OG.lime, color: OG.ink, fontSize: 34, fontWeight: 700, padding: "10px 32px", borderRadius: 999 }}>
            {`Tamanho · ${MODE_NAME[modeOf(q.get("m"))]}${n ? ` · partida ${n}` : ""}`}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ display: "flex", fontFamily: "Bricolage Grotesque", fontSize: 240, fontWeight: 800, lineHeight: 1, letterSpacing: -8, color: OG.lime }}>{p}</div>
          <div style={{ display: "flex", marginTop: 8, fontSize: 44, fontWeight: 700, color: OG.lavender }}>{`pontos em ${r} ${r === 1 ? "rodada" : "rodadas"}`}</div>
          <div style={{ display: "flex", gap: 24, marginTop: 48 }}>
            {stat("sequência", s)}
            {stat("recorde", b)}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14, marginTop: 48, maxWidth: 820 }}>
            {tiles.map((t, i) => (
              <div key={i} style={{ display: "flex", width: 64, height: 64, borderRadius: 14, background: TILE[t] }} />
            ))}
          </div>
        </div>

        <div style={{ display: "flex", background: OG.lime, color: OG.ink, fontSize: 40, fontWeight: 700, padding: "22px 48px", borderRadius: 999, whiteSpace: "nowrap" }}>
          Qual é o tamanho? aknewme.com/scale
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1350,
      fonts: await ogFonts(),
      headers: { "Cache-Control": "public, max-age=31536000, immutable" },
    },
  );
}
