import type { Metadata } from "next";
import { fontClasses } from "@/lib/fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: "آلة القصص | Story Machine",
  description: "خمس قصص حقيقية من الفضاء، وقصة خيالية من فكرتك. Five true space stories, and a tale from your own idea.",
};

export default function StartLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={fontClasses}>
      <body>{children}</body>
    </html>
  );
}
