import { ImageResponse } from "next/og";

export const alt = "ARENAGG — Play. Compete. Rise. Online community esports tournaments in India.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "76px", color: "white", background: "linear-gradient(135deg, #030713 0%, #0a1c38 58%, #063a59 100%)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "22px" }}>
          <div style={{ width: "78px", height: "78px", borderRadius: "20px", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(145deg,#19e0e9,#1685f7)", color: "#061426", fontSize: "42px", fontWeight: 900 }}>A</div>
          <div style={{ display: "flex", fontSize: "54px", fontWeight: 900, letterSpacing: "-3px" }}>ARENA<span style={{ color: "#60d9ff" }}>GG</span></div>
        </div>
        <div style={{ marginTop: "54px", fontSize: "58px", lineHeight: 1.08, fontWeight: 900 }}>PLAY. COMPETE. RISE.</div>
        <div style={{ marginTop: "24px", fontSize: "28px", color: "#b9d7f4" }}>Online community esports tournaments in India</div>
        <div style={{ marginTop: "34px", fontSize: "23px", color: "#67e8f9" }}>Free Fire MAX  ·  BGMI  ·  Valorant</div>
        <div style={{ marginTop: "28px", fontSize: "20px", color: "#91a8c5" }}>arenagg.live</div>
      </div>
    ),
    { ...size },
  );
}
