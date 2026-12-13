import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TrueBook } from "@/components/TrueBook";
import { toLang } from "@/lib/i18n";
import { findTrueStory, trueStories } from "@/lib/true-stories";

type Props = { params: Promise<{ lang: string; id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => trueStories.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, id } = await params;
  const story = findTrueStory(id);
  return story ? { title: story.title[toLang(lang)], description: story.hook[toLang(lang)] } : {};
}

export default async function StoryPage({ params }: Props) {
  const { lang: raw, id } = await params;
  const lang = toLang(raw);
  const story = findTrueStory(id);
  if (!story) notFound();
  const others = trueStories.filter((s) => s.id !== id).map((s) => ({ id: s.id, title: s.title[lang] }));
  return <TrueBook key={id} lang={lang} story={story} others={others} />;
}
