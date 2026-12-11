import { ImageResponse } from "next/og";

export const alt = "RCS Concursos com IA — Questões Comentadas e Simulados";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(135deg, #020617 0%, #1e1b4b 55%, #0f172a 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div
              style={{
                width: 84,
                height: 84,
                borderRadius: 22,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "linear-gradient(135deg, #4f46e5 0%, #10b981 100%)",
                fontSize: 32,
                fontWeight: 900,
                letterSpacing: -1,
                color: "#ffffff",
              }}
            >
              RCS
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 30, fontWeight: 800, color: "#ffffff" }}>
                RCS Concursos com IA
              </span>
              <span style={{ fontSize: 18, color: "#a5b4fc" }}>
                Simulados Inteligentes · Questões Comentadas
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              borderRadius: 999,
              border: "1px solid rgba(16, 185, 129, 0.5)",
              background: "rgba(16, 185, 129, 0.16)",
              padding: "10px 22px",
              fontSize: 18,
              fontWeight: 700,
              color: "#6ee7b7",
            }}
          >
            Edital Italva 2026 + Qualquer Edital
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 54, fontWeight: 900, lineHeight: 1.12, color: "#ffffff" }}>
            Treine exatamente o que cai na sua prova, no estilo da banca.
          </div>
          <div style={{ fontSize: 24, color: "#cbd5e1", lineHeight: 1.35 }}>
            Modo Resolver (Verde/Vermelho) com comentário detalhado em cada questão.
          </div>
        </div>

        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          {[
            "Técnico em Radiologia",
            "Técnico em Enfermagem",
            "Professor de Matemática",
            "Banca Instituto Ação",
          ].map((tag) => (
            <div
              key={tag}
              style={{
                display: "flex",
                borderRadius: 12,
                border: "1px solid rgba(165, 180, 252, 0.35)",
                background: "rgba(79, 70, 229, 0.22)",
                padding: "10px 18px",
                fontSize: 19,
                fontWeight: 600,
                color: "#e0e7ff",
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
