import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "40px", background: "#061426" }}>
      <svg width="140" height="140" viewBox="0 0 96 96" fill="none">
        <path d="M48 9 61 18 81 51 56 40 48 28 40 40 15 51 35 18 48 9Z" fill="#19D5E8" />
        <path d="M39 45 28 57 42 85 42 56 48 48 54 56 54 85 68 57 57 45 48 50 39 45Z" fill="#1685F7" />
      </svg>
    </div>,
    { ...size },
  );
}
