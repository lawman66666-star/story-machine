import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { fontClasses } from "@/lib/fonts";
import { langs, t, toLang } from "@/lib/i18n";
import "../globals.css";

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => langs.map((lang) => ({ lang }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const text = t[toLang((await params).lang)];
  return { title: text.homeTitle, description: text.homeIntro };
}

export default async function LangLayout({ children, params }: Props) {
  const { lang: raw } = await params;
  if (!langs.some((l) => l === raw)) redirect("/"); // عنوان خاطئ: نعيد الزائر إلى اختيار اللغة
  const lang = toLang(raw);
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={fontClasses}>
      <body>{children}</body>
    </html>
  );
}
