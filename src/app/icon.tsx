import { ImageResponse } from "next/og";

export const size = { width: 96, height: 96 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "22px", background: "#061426", color: "#19e0e9", fontSize: "62px", fontWeight: 900 }}>A</div>,
    { ...size },
  );
}
