"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { loadProgress, saveProgress, type Progress } from "@/lib/progress";
import { TOTAL_PARTS, type Part } from "@/lib/stories";
import { t, type Lang } from "@/lib/i18n";
import type { Services } from "@/lib/server";
import { Book } from "./Book";
import { PosterArt } from "./PosterArt";

async function post(lang: Lang, url: string, body: unknown) {
  let res: Response;
  try {
    res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "x-lang": lang }, body: JSON.stringify(body) });
  } catch {
    throw new Error(t[lang].offline);
  }
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? t[lang].failed);
  return res;
}

export function Reader({ lang, services }: { lang: Lang; services: Services }) {
  const text = t[lang];
  const [progress, setProgress] = useState<Progress | null>(null);
  const [view, setView] = useState(0);
  const [writing, setWriting] = useState(false);
  const [error, setError] = useState("");
  const [mediaNote, setMediaNote] = useState("");
  const [drawing, setDrawing] = useState(false);
  const [pictures, setPictures] = useState<Record<number, string>>({});

  const busy = useRef(false);
  const started = useRef(false);
  const [target, setTarget] = useState<{ page: number }>();

  // صفحتان للمقدمة، ثم صفحتان لكل جزء: الرسم والنص.
  const open = useCallback((index: number) => setTarget({ page: 3 + index * 2 }), []);

  const onPage = useCallback((page: number) => {
    setView(Math.max(0, Math.floor((page - 2) / 2)));
    setMediaNote("");
  }, []);

  // يطلب الجزء التالي بناء على كل ما سبق من قرارات.
  const write = useCallback(
    async (current: Progress, picks: string[]) => {
      if (busy.current) return;
      busy.current = true;
      setWriting(true);
      setError("");
      try {
        const steps = current.parts.map((p, i) => ({ title: p.title, text: p.text, pick: picks[i] }));
        const part: Part = await (await post(lang, "/api/story", { spark: current.spark, mood: current.mood, steps })).json();
        const next = { ...current, parts: [...current.parts, part], picks };
        saveProgress(lang, next);
        setProgress(next);
        open(next.parts.length - 1);
      } catch (e) {
        setError(e instanceof Error ? e.message : t[lang].failed);
      }
      busy.current = false;
      setWriting(false);
    },
    [lang, open],
  );

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const begin: Progress = loadProgress(lang) ?? { parts: [], picks: [] };
    const last = Math.max(0, begin.parts.length - 1);
    setProgress(begin);
    setView(last);
    if (begin.parts.length) open(last);
    else if (begin.spark) write(begin, []);
  }, [lang, write, open]);

  function restart() {
    const begin: Progress = { spark: progress?.spark, mood: progress?.mood, parts: [], picks: [] };
    setPictures({});
    setError("");
    saveProgress(lang, begin);
    setProgress(begin);
    setTarget({ page: 0 });
    write(begin, []);
  }

  async function draw(part: Part, index: number) {
    setMediaNote("");
    if (!services.picture) return setMediaNote(text.drawKey);
    setDrawing(true);
    try {
      const res = await post(lang, "/api/picture", { scene: part.scene || `${part.title}, storybook scene` });
      const url = URL.createObjectURL(await res.blob());
      setPictures((p) => ({ ...p, [index]: url }));
    } catch (e) {
      setMediaNote(e instanceof Error ? e.message : t[lang].failed);
    }
    setDrawing(false);
  }

  if (!progress) return <main className="desk"><p className="waiting">{text.opening}</p></main>;

  const { spark, parts, picks } = progress;
  const status = (
    <>
      <div role="status">
        {writing && <p className="writing"><i aria-hidden="true" />{text.writing(parts.length + 1, TOTAL_PARTS)}</p>}
      </div>
      {error && (
        <div className="error" role="alert">
          <p>{error}</p>
          {!parts.length && spark && <button className="plain" onClick={() => write(progress, [])}>{text.retry}</button>}
        </div>
      )}
    </>
  );

  const pages = [
    <div className="title-page" key="title">
      <p>{text.yourIdea}</p>
      <h2 className="idea">{spark ?? text.tooShort}</h2>
      <Link href={`/${lang}#write`} className="plain">{text.newIdea}</Link>
    </div>,
    <div className="title-page" key="parts">
      {parts.length ? (
        <>
          <h2>{text.partsLabel}</h2>
          <ol>{parts.map((p, i) => <li key={i}><button className="link" onClick={() => open(i)}>{p.title}</button></li>)}</ol>
          <button className="plain" onClick={restart} disabled={writing || drawing}>{text.restart}</button>
        </>
      ) : status}
    </div>,
    ...parts.flatMap((part, i) => [
      <div className="scene" key={`${i}-scene`}>
        {pictures[i] ? <img src={pictures[i]} alt={`${text.drawingOf} ${part.title}`} /> : <PosterArt id="tale" />}
        <button className="listen" onClick={() => draw(part, i)} disabled={drawing}>
          {drawing ? text.drawing : pictures[i] ? text.redraw : text.draw}
        </button>
      </div>,
      <article key={`${i}-text`}>
        <small>{text.parts[i]}</small>
        <h2>{part.title}</h2>
        <p className="note" role="status">{view === i ? mediaNote : ""}</p>
        <div className="text">{part.text.split(/\n\s*\n/).map((p, n) => <p key={n}>{p}</p>)}</div>

        {part.choices.length > 0 && (
          <section className="choices" aria-label={text.choose}>
            <h3>{picks[i] ? text.chosen : text.choose}</h3>
            {picks[i] ? <p className="picked">{picks[i]}</p> : part.choices.map((c) => (
              <button key={c} onClick={() => write(progress, [...picks, c])} disabled={writing}>{c}</button>
            ))}
          </section>
        )}
        {i === TOTAL_PARTS - 1 && (
          <section className="choices">
            <h3>{text.ended}</h3>
            <p>{text.endedNote}</p>
            <button onClick={restart} disabled={drawing}>{text.again}</button>
          </section>
        )}
        {i === parts.length - 1 && status}
      </article>,
    ]),
  ];

  const clips = [undefined, undefined, ...parts.flatMap((part) => {
    const clip = { text: `${part.title}.\n${part.text}` };
    return [clip, clip];
  })];

  return (
    <main>
      <Book lang={lang} cover={{ id: "tale", title: text.ownName, place: "" }} pages={pages} clips={clips} startOpen target={target} onPage={onPage} />
    </main>
  );
}
