import { ImageResponse } from "next/og";
import { site } from "@/config/site";

export const dynamic = "force-static";
export const dynamicParams = false;

const icons: Record<string, number> = { "icon-180.png": 180, "icon-192.png": 192, "icon-512.png": 512 };
export const generateStaticParams = () => ["default.png", ...Object.keys(icons)].map((file) => ({ file }));

/** Social card and PNG icons, rendered to files at build time. */
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const size = icons[file];
  if (size) {
    return new ImageResponse(
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#4648c8",
          color: "#fff",
          fontSize: size * 0.5,
          fontWeight: 700,
        }}
      >
        {site.name[0]}
      </div>,
      { width: size, height: size },
    );
  }
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        background: "#fbfbfc",
        color: "#17171c",
        borderTop: "16px solid #4648c8",
      }}
    >
      <div style={{ display: "flex", fontSize: 40, fontWeight: 700, color: "#4648c8" }}>{site.name}</div>
      <div style={{ display: "flex", fontSize: 76, fontWeight: 700, lineHeight: 1.1, maxWidth: 900 }}>
        {site.tagline}
      </div>
      <div style={{ display: "flex", fontSize: 32, color: "#56565f" }}>
        Free scenario-based certification practice exams
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
