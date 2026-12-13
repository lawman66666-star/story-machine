import Link from "next/link";
import { PosterArt } from "@/components/PosterArt";
import { t, toLang } from "@/lib/i18n";
import { trueStories } from "@/lib/true-stories";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = toLang((await params).lang);
  const text = t[lang];
  return (
    <main className="home">
      <header className="intro">
        <div>
          <h1>{text.homeTitle}</h1>
          <p>{text.homeIntro}</p>
        </div>
        <Link href="/" className="plain">{text.changeLang}</Link>
      </header>

      <ul className="posters">
        {trueStories.map((s) => (
          <li key={s.id}>
            <Link href={`/${lang}/story/${s.id}`} className={`poster ${s.id}`}>
              <PosterArt id={s.id} />
              <div>
                <span>{s.place[lang]}</span>
                <h2>{s.title[lang]}</h2>
                <p>{s.hook[lang]}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <p className="own-link">
        <Link href={`/${lang}/own`}>{text.ownLink}</Link>
      </p>
    </main>
  );
}
