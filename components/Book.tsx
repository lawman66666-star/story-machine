"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { t, type Lang } from "@/lib/i18n";
import { useNarrator, type Clip } from "@/lib/use-narrator";
import { PosterArt } from "./PosterArt";

type Props = {
  lang: Lang;
  cover: { id: string; title: string; place: string };
  pages: React.ReactNode[];
  /** صوت كل صفحة. الصفحتان المتقابلتان لهما الصوت نفسه، فلا ينقطع عند التقليب بينهما */
  clips: (Clip | undefined)[];
  /** يفتح الكتاب مباشرة دون غلاف مغلق */
  startOpen?: boolean;
  /** صفحة ينتقل إليها الكتاب كلما تغيّر الطلب */
  target?: { page: number };
  onPage?: (page: number) => void;
};

const NARROW = "(max-width: 52rem)";
const watchNarrow = (changed: () => void) => {
  const media = matchMedia(NARROW);
  media.addEventListener("change", changed);
  return () => media.removeEventListener("change", changed);
};

/** كتاب تُقلَّب صفحاته: صفحتان متقابلتان على الشاشة الواسعة، وصفحة واحدة على الجوال. */
export function Book({ lang, cover, pages, clips, startOpen = false, target, onPage }: Props) {
  const text = t[lang];
  const narrow = useSyncExternalStore(watchNarrow, () => matchMedia(NARROW).matches, () => false);
  const per = narrow ? 1 : 2;
  const [page, setPage] = useState(startOpen ? 0 : -1); // أول صفحة ظاهرة، و-1 يعني أن الكتاب مغلق
  const [turn, setTurn] = useState<{ from: number; to: number } | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const align = useCallback((p: number) => (p < 0 ? -1 : p - (p % per)), [per]);
  const at = align(page);
  const last = align(pages.length - 1);

  const go = useCallback(
    (wanted: number) => {
      const to = Math.min(align(wanted), last);
      if (turn || to === at) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPage(to);
      else setTurn({ from: at, to });
      onPage?.(to);
    },
    [align, at, last, turn, onPage],
  );
  const next = useCallback(() => go(at < 0 ? 0 : at + per), [go, at, per]);
  const back = useCallback(() => go(at <= 0 ? -1 : at - per), [go, at, per]);

  const finish = useCallback(() => {
    if (!turn) return;
    setPage(turn.to);
    setTurn(null);
  }, [turn]);

  // احتياط: إن لم يصل إشعار انتهاء الحركة، ننهي التقليب بالوقت.
  useEffect(() => {
    if (!turn) return;
    const timer = setTimeout(finish, 1100);
    return () => clearTimeout(timer);
  }, [turn, finish]);

  const done = useRef<Props["target"]>(undefined);
  useEffect(() => {
    if (!target || target === done.current || turn) return;
    done.current = target;
    go(target.page);
    stage.current?.focus({ preventScroll: true });
  }, [target, go, turn]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest?.("textarea, input")) return;
      if ((e.key === "ArrowLeft") === (lang === "ar")) next();
      else back();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [lang, next, back]);

  // يبدأ الصوت مع بداية التقليب، أي مع ضغطة القارئ نفسها.
  const [sound, setSound] = useState(false);
  useEffect(() => setSound(readSound()), []);
  const current = turn ? turn.to : at;
  const soundNote = useNarrator(lang, current < 0 ? undefined : clips[current], sound);
  function toggleSound() {
    setSound(!sound);
    try {
      localStorage.setItem(SOUND, sound ? "off" : "on");
    } catch {
      // التخزين ممنوع: يعمل الزر دون أن نتذكر الاختيار.
    }
  }

  const front = (
    <div className={`face-cover ${cover.id}`}>
      <PosterArt id={cover.id} />
      <div>
        <h1>{cover.title}</h1>
        <p>{cover.place}</p>
      </div>
    </div>
  );
  const sheet = (i: number) =>
    pages[i] === undefined ? <div className="paper" /> : (
      <div className="paper">
        <div className="paper-body">{pages[i]}</div>
        <small className="number">{i + 1}</small>
      </div>
    );
  // الجهة الأولى هي اليمنى في العربية واليسرى في الإنجليزية.
  const first = (p: number) => (p < 0 || per === 1 ? null : sheet(p));
  const second = (p: number) => (p < 0 ? front : sheet(per === 1 ? p : p + 1));

  const low = turn ? Math.min(turn.from, turn.to) : at;
  const high = turn ? Math.max(turn.from, turn.to) : at;
  const closed = current < 0;

  return (
    <div className={`desk ${cover.id}`}>
      <header className="desk-bar">
        <Link href={`/${lang}#${startOpen ? "write" : "stories"}`} className="primary">{text.exit}</Link>
        <button className="second sound" onClick={toggleSound} aria-pressed={sound}>
          <Speaker on={sound} />
          {sound ? text.soundOff : text.soundOn}
        </button>
        <p className="sound-note" role="status">{soundNote}</p>
        <p className="desk-title">{cover.title}</p>
      </header>

      <div
        ref={stage}
        tabIndex={-1}
        className={`book ${closed ? "closed" : ""} ${per === 1 ? "single" : ""}`}
        aria-label={cover.title}
        role="region"
        onPointerDown={(e) => void (swipe.current = { x: e.clientX, y: e.clientY })}
        onPointerUp={(e) => {
          const start = swipe.current;
          swipe.current = null;
          if (!start || e.pointerType === "mouse") return;
          const dx = e.clientX - start.x;
          if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(e.clientY - start.y) * 1.5) return;
          if (dx > 0 === (lang === "ar")) next();
          else back();
        }}
      >
        {per === 2 && <div className="slot" key={`a${low}`}>{first(low)}</div>}
        <div className="slot" key={`b${high}`}>{second(high)}</div>
        {turn && (
          <div className={`leaf ${turn.to > turn.from ? "ahead" : "behind"}`} onAnimationEnd={(e) => e.target === e.currentTarget && finish()} inert>
            <div className="side">{second(low)}</div>
            <div className="side reverse">{per === 2 ? first(high) : <div className="paper" />}</div>
          </div>
        )}
        {closed && !turn && <button className="open-book" onClick={next}><span>{text.openBook}</span></button>}
      </div>

      <div className={`turner ${closed ? "away" : ""}`} inert={closed}>
        <button onClick={back} aria-label={at <= 0 ? text.closeBook : text.prevPage}><Arrow /></button>
        <progress max={pages.length} value={Math.max(0, Math.min(pages.length, current + per))} aria-label={text.progress} />
        <button onClick={next} disabled={current >= last} aria-label={text.nextPage} className="forward"><Arrow /></button>
      </div>
    </div>
  );
}

const SOUND = "story-machine:sound";
function readSound() {
  try {
    return localStorage.getItem(SOUND) === "on";
  } catch {
    return false;
  }
}

const Speaker = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z" fill="currentColor" />
    <path d={on ? "M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" : "m16 9.5 5 5m0-5-5 5"} />
  </svg>
);

const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
