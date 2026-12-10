import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const lanes = [
  { top: 42, left: 34, width: 90, opacity: 1 },
  { top: 79, left: 56, width: 90, opacity: 0.8 },
  { top: 115, left: 34, width: 62, opacity: 1 },
];

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        position: "relative",
        display: "flex",
        width: "100%",
        height: "100%",
        background: "linear-gradient(135deg, #3a6ef0, #1d3d9e)",
      }}
    >
      {lanes.map((lane) => (
        <div
          key={lane.top}
          style={{
            position: "absolute",
            top: lane.top,
            left: lane.left,
            width: lane.width,
            height: 22,
            borderRadius: 11,
            background: "#ffffff",
            opacity: lane.opacity,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          top: 112,
          left: 112,
          width: 28,
          height: 28,
          borderRadius: 14,
          background: "#e9a23b",
        }}
      />
    </div>,
    size,
  );
}
