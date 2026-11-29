import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#3155E8",
        }}
      >
        <div
          style={{
            width: 136,
            height: 136,
            borderRadius: 34,
            backgroundColor: "#FFD43B",
            border: "8px solid #17172D",
            boxShadow: "10px 10px 0px #17172D",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="88" height="88" viewBox="0 0 64 64">
            <path
              d="M12 24 H21 L34 14 V50 L21 40 H12 Z"
              fill="#17172D"
            />
            <path
              d="M40 22 C44 27 44 37 40 42"
              fill="none"
              stroke="#F45C9A"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <path
              d="M48 15 C55 24 55 40 48 49"
              fill="none"
              stroke="#3155E8"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
