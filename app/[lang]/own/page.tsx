import Link from "next/link";
import { SparkForm } from "@/components/SparkForm";
import { t, toLang } from "@/lib/i18n";
import { services } from "@/lib/server";

export const dynamic = "force-dynamic"; // لقراءة المفاتيح المتوفرة عند كل زيارة

export default async function Own({ params }: { params: Promise<{ lang: string }> }) {
  const lang = toLang((await params).lang);
  return (
    <main className="own">
      <Link href={`/${lang}`} className="primary">{t[lang].exit}</Link>
      <h1>{t[lang].ownTitle}</h1>
      <p>{t[lang].ownIntro}</p>
      <SparkForm lang={lang} canListen={services().listen} />
    </main>
  );
}
