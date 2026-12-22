import { ImageResponse } from "next/og";
import { hero } from "@/content/hero";
import { site } from "@/content/site";

export const alt = `${site.name}. ${hero.headline} ${hero.headlineNext}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The hero as a still: same tile, same words, same violet to pink. */
export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", padding: 36, background: "#f4f1ec" }}>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "52px 60px",
          borderRadius: 48,
          background: "#fffdfa",
          color: "#1c1822",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 40 }}>{site.name}</span>
          <span style={{ fontSize: 30, color: "#625b6a" }}>{hero.role}</span>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignSelf: "flex-start",
            fontSize: 92,
            lineHeight: 1.1,
            letterSpacing: -3,
            color: "transparent",
            backgroundImage: "linear-gradient(100deg, #be2360 0%, #8a2478 45%, #4b3187 100%)",
            backgroundClip: "text",
          }}
        >
          <span>{hero.headline}</span>
          <span>{hero.headlineNext}</span>
        </div>
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            fontSize: 30,
            padding: "16px 30px",
            borderRadius: 999,
            background: "#be2360",
            color: "#fff",
          }}
        >
          {hero.status}
        </div>
      </div>
    </div>,
    size,
  );
}
