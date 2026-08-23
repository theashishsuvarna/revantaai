import { ImageResponse } from "next/og";

export const alt = "REVANTA AI preview";
export const size = {
  width: 1200,
  height: 630
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background:
            "radial-gradient(circle at top left, rgba(255, 255, 255, 0.25), transparent 34%), linear-gradient(135deg, #111111 0%, #1f1f1f 35%, #f4f4f5 100%)",
          color: "#ffffff",
          padding: "56px",
          fontFamily: "sans-serif"
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            border: "1px solid rgba(255,255,255,0.16)",
            borderRadius: "34px",
            padding: "44px",
            background: "linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))"
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "860px" }}>
            <div
            style={{
              display: "flex",
              fontSize: "22px",
              fontWeight: 700,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "#d4d4d8"
            }}
          >
              REVANTA AI
            </div>
            <div style={{ display: "flex", fontSize: "68px", fontWeight: 800, lineHeight: 1.02, maxWidth: "920px" }}>
              Build expansion systems, not guesswork.
            </div>
            <div style={{ display: "flex", fontSize: "28px", lineHeight: 1.4, color: "#e4e4e7", maxWidth: "880px" }}>
              Brand redevelopment workspace for market entry, pricing strategy, localization, and rollout planning.
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <div style={{ display: "flex", fontSize: "24px", fontWeight: 700 }}>REVANTA AI Project</div>
              <div style={{ display: "flex", fontSize: "20px", color: "#e4e4e7" }}>Live company lookup and India fit intelligence</div>
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "20px",
                fontWeight: 700,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "#e4e4e7"
              }}
            >
              Market Data • Strategy • Rollout
            </div>
          </div>
        </div>
      </div>
    ),
    size
  );
}
