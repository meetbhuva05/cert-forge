import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.name,
    description: site.description,
    start_url: "/",
    display: "standalone",
    background_color: "#fbfbfc",
    theme_color: "#4648c8",
    icons: [192, 512].map((s) => ({ src: `/og/icon-${s}.png`, sizes: `${s}x${s}`, type: "image/png" })),
  };
}
