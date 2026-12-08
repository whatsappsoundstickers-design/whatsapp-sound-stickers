import { ImageResponse } from "next/og";

export const alt = "SoundStickers Studio — Audio Sticker Maker for WhatsApp";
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
          backgroundColor: "#3155E8",
          padding: "56px 64px",
          color: "#FFFFFF",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
          }}
        >
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 20,
              backgroundColor: "#FFD43B",
              border: "5px solid #17172D",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="42" height="42" viewBox="0 0 64 64">
              <path d="M12 24 H21 L34 14 V50 L21 40 H12 Z" fill="#17172D" />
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
          <div
            style={{
              display: "flex",
              backgroundColor: "#FFF9EC",
              color: "#17172D",
              border: "4px solid #17172D",
              borderRadius: 999,
              padding: "10px 22px",
              fontSize: 22,
              fontWeight: 800,
            }}
          >
            whatsappsoundstickers.com
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 16,
              fontSize: 68,
              fontWeight: 900,
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
            }}
          >
            <span>MAKE YOUR</span>
            <span style={{ color: "#FFD43B" }}>SOUND STICKERS</span>
            <span>SPEAK.</span>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 28,
              color: "#FFF9EC",
              maxWidth: 960,
            }}
          >
            Add funny sounds or record your voice on photos, GIFs &amp; videos —
            free in your browser with zero signup.
          </div>
        </div>

        <div style={{ display: "flex", gap: 16 }}>
          {["No signup", "Private browser processing", "0.4–10s audio"].map(
            (badge, i) => (
              <div
                key={badge}
                style={{
                  display: "flex",
                  backgroundColor:
                    i === 0 ? "#FFD43B" : i === 1 ? "#A8E6C2" : "#F45C9A",
                  color: i === 2 ? "#FFFFFF" : "#17172D",
                  border: "4px solid #17172D",
                  borderRadius: 999,
                  padding: "10px 24px",
                  fontSize: 22,
                  fontWeight: 800,
                }}
              >
                {badge}
              </div>
            )
          )}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
