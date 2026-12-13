import type { Metadata } from "next";
import { fontClasses } from "@/lib/fonts";
import "../globals.css";

export const metadata: Metadata = { title: "اختر لغتك | Choose your language" };

export default function StartLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={fontClasses}>
      <body>{children}</body>
    </html>
  );
}
