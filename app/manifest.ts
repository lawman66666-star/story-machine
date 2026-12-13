import type { MetadataRoute } from "next";

/** يجعل الموقع قابلًا للتثبيت كتطبيق له أيقونة ونافذة مستقلة. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "آلة القصص | Story Machine",
    short_name: "آلة القصص",
    description: "خمس قصص حقيقية من الفضاء، وقصة خيالية من فكرتك.",
    start_url: "/",
    display: "standalone",
    background_color: "#0f4a57",
    theme_color: "#0f4a57",
    icons: [
      { src: "/app-icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/app-icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/app-icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
