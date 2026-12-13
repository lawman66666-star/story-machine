import { SpaceHome } from "@/components/SpaceHome";
import { toLang } from "@/lib/i18n";
import { services } from "@/lib/server";
import { trueStories } from "@/lib/true-stories";

export const dynamic = "force-dynamic"; // لقراءة المفاتيح المتوفرة عند كل زيارة

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = toLang((await params).lang);
  const { listen, story } = services();
  const stories = trueStories.map((s) => ({ id: s.id, title: s.title[lang], place: s.place[lang], hook: s.hook[lang] }));
  return <SpaceHome lang={lang} stories={stories} canListen={listen} canWrite={story} />;
}
