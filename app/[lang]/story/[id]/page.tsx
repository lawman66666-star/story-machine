import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { t, toLang } from "@/lib/i18n";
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
  const text = t[lang];

  return (
    <main className="true-story">
      <div className="bar">
        <Link href={`/${lang}`} className="primary">{text.exit}</Link>
      </div>

      <header className={`cover ${story.id}`}>
        <p>{story.place[lang]}</p>
        <h1>{story.title[lang]}</h1>
        <p>{story.hook[lang]}</p>
      </header>

      <section className="videos" aria-label={text.watch}>
        {story.videos.map((v) => (
          <a key={v.id} href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer">
            <span className="thumb">
              <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" />
              <svg viewBox="0 0 68 48" aria-hidden="true">
                <rect width="68" height="48" rx="10" fill="#c23d17" />
                <path d="M27 14v20l18-10Z" fill="#fff" />
              </svg>
            </span>
            <span>
              <b>{text.watch}</b>
              <bdi lang="en">{v.title}</bdi>
              <small><bdi lang="en">{v.channel}</bdi>. {text.videoNote}</small>
            </span>
          </a>
        ))}
      </section>

      {story.chapters.map((c) => (
        <section className="chapter" key={c.title.en}>
          <div>
            <h2>{c.title[lang]}</h2>
            <div className="text">
              {c.text[lang].split("\n\n").map((p) => <p key={p}>{p}</p>)}
            </div>
          </div>
          <figure>
            <img src={c.image.src} alt={c.image.alt[lang]} loading="lazy" />
            <figcaption>
              {c.image.alt[lang]}. {text.photo}: <bdi lang="en">{c.image.credit}</bdi>
            </figcaption>
          </figure>
        </section>
      ))}

      <footer className="row">
        <Link href={`/${lang}`} className="primary">{text.exit}</Link>
        <a href={story.source} target="_blank" rel="noopener noreferrer" className="plain">{text.source}</a>
      </footer>
    </main>
  );
}
