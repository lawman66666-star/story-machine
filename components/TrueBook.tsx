"use client";

import Link from "next/link";
import { useState } from "react";
import { t, type Lang } from "@/lib/i18n";
import { useSpeech } from "@/lib/use-speech";
import type { TrueStory } from "@/lib/true-stories";
import { Book } from "./Book";
import { PosterArt } from "./PosterArt";

type Other = { id: string; title: string };

/** قصة حقيقية على شكل كتاب: عنوان وفيديو، ثم صورة ونص لكل فصل، ثم المصدر. */
export function TrueBook({ lang, story, others }: { lang: Lang; story: TrueStory; others: Other[] }) {
  const text = t[lang];
  const [target, setTarget] = useState<{ page: number }>();
  const { speaking, note, speak, stop } = useSpeech(lang);

  const pages = [
    <div className="title-page" key="title">
      <p>{story.place[lang]}</p>
      <h2>{story.title[lang]}</h2>
      <p className="lead">{story.hook[lang]}</p>
      <ol>
        {story.chapters.map((c, i) => (
          <li key={c.title.en}><button className="link" onClick={() => setTarget({ page: 2 + i * 2 })}>{c.title[lang]}</button></li>
        ))}
      </ol>
    </div>,
    <div className="video-page" key="videos">
      {story.videos.map((v) => (
        <a key={v.id} href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer">
          <span className="thumb">
            <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" />
            <svg viewBox="0 0 68 48" aria-hidden="true">
              <rect width="68" height="48" rx="10" fill="#c23d17" />
              <path d="M27 14v20l18-10Z" fill="#fff" />
            </svg>
          </span>
          <b>{text.watch}</b>
          <bdi lang="en">{v.title}</bdi>
          <small><bdi lang="en">{v.channel}</bdi>. {text.videoNote}</small>
        </a>
      ))}
    </div>,
    ...story.chapters.flatMap((c) => [
      <figure key={`${c.title.en}-photo`}>
        <img src={c.image.src} alt={c.image.alt[lang]} />
        <figcaption>{c.image.alt[lang]}. {text.photo}: <bdi lang="en">{c.image.credit}</bdi></figcaption>
      </figure>,
      <article key={c.title.en}>
        <h2>{c.title[lang]}</h2>
        <button
          className="listen"
          onClick={() => (speaking === c.title.en ? stop() : speak(c.title.en, `${c.title[lang]}.\n${c.text[lang]}`))}
        >
          {speaking === c.title.en ? text.stopReading : text.voice.idle}
        </button>
        <p className="note" role="status">{note}</p>
        <div className="text">{c.text[lang].split("\n\n").map((p) => <p key={p}>{p}</p>)}</div>
      </article>,
    ]),
    <div className="title-page" key="end">
      <h2>{text.ended}</h2>
      <p className="lead">{text.trueNote}</p>
      <a href={story.source} target="_blank" rel="noopener noreferrer" className="plain">{text.source}</a>
    </div>,
    <div className="more-page" key="more">
      <h2>{text.moreBooks}</h2>
      <ul>
        {others.map((o) => (
          <li key={o.id}>
            <Link href={`/${lang}/story/${o.id}`} className={o.id}><PosterArt id={o.id} /><b>{o.title}</b></Link>
          </li>
        ))}
      </ul>
    </div>,
  ];

  return (
    <main>
      <Book
        lang={lang}
        cover={{ id: story.id, title: story.title[lang], place: story.place[lang] }}
        pages={pages}
        target={target}
        onPage={stop}
      />
    </main>
  );
}
