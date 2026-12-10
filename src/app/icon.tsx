import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

// ZA monogram on the Tanzanian flag (green, yellow-edged black diagonal, blue).
export default function Icon() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#1EB53A 0%,#1EB53A 37%,#FCD116 37%,#FCD116 42.5%,#111 42.5%,#111 57.5%,#FCD116 57.5%,#FCD116 63%,#00A3DD 63%,#00A3DD 100%)", color: "#fff", fontSize: 30, fontWeight: 700, borderRadius: 32, border: "3px solid #fff" }}>ZA</div>,
    size,
  );
}
