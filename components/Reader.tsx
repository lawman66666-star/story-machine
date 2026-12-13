"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { loadProgress, saveProgress, type Progress } from "@/lib/progress";
import { TOTAL_PARTS, type Part } from "@/lib/stories";
import { t, type Lang } from "@/lib/i18n";
import type { Services } from "@/lib/server";
import { PosterArt } from "./PosterArt";

type Voice = "idle" | "loading" | "playing" | "paused";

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
  const [voice, setVoice] = useState<Voice>("idle");
  const [drawing, setDrawing] = useState(false);
  const [pictures, setPictures] = useState<Record<number, string>>({});

  const busy = useRef(false);
  const started = useRef(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const clips = useRef<Record<number, string>>({});
  const viewRef = useRef(0);
  const moved = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);

  const show = useCallback((index: number) => {
    viewRef.current = index;
    audio.current?.pause();
    audio.current = null;
    setVoice("idle");
    setMediaNote("");
    setView(index);
    moved.current = true;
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
        const part: Part = await (await post(lang, "/api/story", { spark: current.spark, steps })).json();
        const next = { ...current, parts: [...current.parts, part], picks };
        saveProgress(lang, next);
        setProgress(next);
        show(next.parts.length - 1);
      } catch (e) {
        setError(e instanceof Error ? e.message : t[lang].failed);
      }
      busy.current = false;
      setWriting(false);
    },
    [lang, show],
  );

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const begin: Progress = loadProgress(lang) ?? { parts: [], picks: [] };
    const last = Math.max(0, begin.parts.length - 1);
    viewRef.current = last;
    setProgress(begin);
    setView(last);
    if (!begin.parts.length && begin.spark) write(begin, []);
  }, [lang, write]);

  useEffect(() => () => audio.current?.pause(), []);

  // بعد الانتقال إلى جزء آخر، نأخذ القارئ إلى عنوانه.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    heading.current?.focus();
  }, [view, progress]);

  function restart() {
    const begin: Progress = { spark: progress?.spark, parts: [], picks: [] };
    clips.current = {};
    setPictures({});
    setError("");
    saveProgress(lang, begin);
    setProgress(begin);
    show(0);
    write(begin, []);
  }

  async function toggleVoice(part: Part) {
    if (voice === "playing") return audio.current?.pause();
    if (voice === "paused") return void audio.current?.play();
    setMediaNote("");
    if (!services.voice) return setMediaNote(text.voiceKey);
    const index = view;
    const cache = clips.current; // المقاطع الجاهزة، كي لا يُستهلك الرصيد مرتين
    const stillHere = () => viewRef.current === index && clips.current === cache;
    setVoice("loading");
    try {
      if (!cache[index]) {
        const res = await post(lang, "/api/voice", { text: `${part.title}.\n\n${part.text}` });
        cache[index] = URL.createObjectURL(await res.blob());
      }
      if (!stillHere()) return;
      const player = new Audio(cache[index]);
      const current = () => audio.current === player;
      player.onplay = () => current() && setVoice("playing");
      player.onpause = () => current() && setVoice(player.ended ? "idle" : "paused");
      player.onended = () => current() && setVoice("idle");
      audio.current = player;
      await player.play();
    } catch (e) {
      if (!stillHere()) return;
      setVoice("idle");
      setMediaNote(e instanceof Error ? e.message : t[lang].failed);
    }
  }

  async function draw(part: Part) {
    setMediaNote("");
    if (!services.picture) return setMediaNote(text.drawKey);
    const index = view;
    setDrawing(true);
    try {
      const res = await post(lang, "/api/picture", { scene: part.scene || `${part.title}, space adventure scene` });
      const url = URL.createObjectURL(await res.blob());
      setPictures((p) => ({ ...p, [index]: url }));
    } catch (e) {
      setMediaNote(e instanceof Error ? e.message : t[lang].failed);
    }
    setDrawing(false);
  }

  if (!progress) {
    return (
      <main className="reader">
        <p className="waiting">{text.opening}</p>
      </main>
    );
  }

  const part = progress.parts[view];
  const picked = progress.picks[view];
  const isLatest = view === progress.parts.length - 1;

  return (
    <main className="reader">
      <header className="reader-head">
        <Link href={`/${lang}`} className="primary">{text.exit}</Link>
        <p className="mission">{text.ownName}</p>
      </header>

      <nav aria-label={text.partsLabel}>
        <ol className="route">
          {text.parts.map((name, i) => {
            const open = i < progress.parts.length;
            return (
              <li key={name} className={open ? "open" : ""}>
                <button onClick={() => show(i)} disabled={!open || writing} aria-current={open && i === view ? "step" : undefined}>
                  <b>{i + 1}</b>
                  <span>{name}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {!part && !progress.spark && (
        <div className="waiting">
          <p>{text.tooShort}</p>
          <Link href={`/${lang}/own`} className="primary">{text.newIdea}</Link>
        </div>
      )}

      {part && (
        <article className="sheet" key={view}>
          <div className="scene">
            {pictures[view] ? <img src={pictures[view]} alt={`${text.drawingOf} ${part.title}`} /> : <PosterArt id="custom" />}
          </div>
          <div className="page">
            <h1 ref={heading} tabIndex={-1}>{part.title}</h1>
            <div className="row tools">
              <button className="plain" onClick={() => toggleVoice(part)} disabled={voice === "loading"}>
                {text.voice[voice]}
              </button>
              <button className="plain" onClick={() => draw(part)} disabled={drawing}>
                {drawing ? text.drawing : pictures[view] ? text.redraw : text.draw}
              </button>
            </div>
            <p className="note" role="status">{mediaNote}</p>

            <div className="text">
              {part.text.split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}
            </div>

            {part.choices.length > 0 && (
              <section className="choices" aria-label={text.choose}>
                <h2>{picked ? text.chosen : text.choose}</h2>
                {picked ? (
                  <p className="picked">{picked}</p>
                ) : (
                  part.choices.map((c) => (
                    <button key={c} onClick={() => write(progress, [...progress.picks, c])} disabled={writing}>{c}</button>
                  ))
                )}
                {picked && !isLatest && (
                  <button className="plain" onClick={() => show(view + 1)}>{text.next}</button>
                )}
              </section>
            )}

            {view === TOTAL_PARTS - 1 && (
              <section className="end">
                <h2>{text.ended}</h2>
                <p>{text.endedNote}</p>
                <div className="row">
                  <button className="primary" onClick={restart} disabled={drawing}>{text.again}</button>
                  <Link href={`/${lang}/own`} className="plain">{text.newIdea}</Link>
                </div>
              </section>
            )}
          </div>
        </article>
      )}

      <div role="status">
        {writing && (
          <p className="writing">
            <i aria-hidden="true" />
            {text.writing(progress.parts.length + 1, TOTAL_PARTS)}
          </p>
        )}
      </div>
      {error && (
        <div className="error" role="alert">
          <p>{error}</p>
          {!part && progress.spark && (
            <button className="plain" onClick={() => write(progress, [])}>{text.retry}</button>
          )}
        </div>
      )}

      {part && view < TOTAL_PARTS - 1 && progress.picks.length > 0 && (
        <button className="restart" onClick={restart} disabled={writing || drawing}>{text.restart}</button>
      )}
    </main>
  );
}
