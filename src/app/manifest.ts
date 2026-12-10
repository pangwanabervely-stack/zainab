import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Zainab Ansell · Mama Zara",
    short_name: "Zainab Ansell",
    description: "Tanzanian tourism pioneer, founder of Zara Tanzania Adventures.",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F9FC",
    theme_color: "#2C4563",
    categories: ["travel", "business"],
    icons: [{ src: "/icon", sizes: "64x64", type: "image/png" }, { src: "/apple-icon", sizes: "180x180", type: "image/png" }],
  };
}
