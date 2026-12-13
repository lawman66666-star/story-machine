"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { t, type Lang } from "@/lib/i18n";
import { PosterArt } from "./PosterArt";
import { SparkForm } from "./SparkForm";
import type { SpaceScene } from "./space-scene";

export type Shelf = { id: string; title: string; place: string; hook: string }[];

/** يرسم غلاف الكتاب (الملصق والعنوان) على لوحة، ليُلصق على المجسم. */
async function drawCover(box: HTMLElement, title: string, rtl: boolean) {
  const style = getComputedStyle(box);
  const color = style.getPropertyValue("--c").trim();
  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = 800;
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = color;
  pen.fillRect(0, 0, 600, 800);

  const svg = box.querySelector("svg")!.cloneNode(true) as SVGElement;
  svg.setAttribute("width", "600");
  svg.setAttribute("height", "800");
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
  await image.decode();
  pen.drawImage(image, 0, 0);

  pen.fillStyle = color;
  pen.fillRect(0, 620, 600, 180);
  const family = style.getPropertyValue("--font-display") || "sans-serif";
  // العنوان الطويل يوزَّع على سطرين
  const words = title.split(" ");
  const half = Math.ceil(words.length / 2);
  const lines = words.length > 3 ? [words.slice(0, half).join(" "), words.slice(half).join(" ")] : [title];
  let size = lines.length > 1 ? 78 : 112;
  await document.fonts.load(`${size}px ${family}`, title).catch(() => null);
  do pen.font = `${--size}px ${family}`;
  while (lines.some((line) => pen.measureText(line).width > 520) && size > 40);
  pen.fillStyle = style.getPropertyValue("--t").trim();
  pen.direction = rtl ? "rtl" : "ltr";
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  lines.forEach((line, i) => pen.fillText(line, 300, 714 + (i - (lines.length - 1) / 2) * size));
  return { art: canvas, color };
}

export function SpaceHome({ lang, stories, canListen, canWrite }: { lang: Lang; stories: Shelf; canListen: boolean; canWrite: boolean }) {
  const text = t[lang];
  const router = useRouter();
  const [list, setList] = useState(false);
  const [has3d, setHas3d] = useState(true);
  const [stop, setStop] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);
  const links = useRef<HTMLAnchorElement[]>([]);
  const sections = useRef<HTMLElement[]>([]);
  const scene = useRef<SpaceScene | null>(null);
  const other: Lang = lang === "ar" ? "en" : "ar";

  useEffect(() => {
    let gone = false;
    const readStop = () => {
      const tops = sections.current.map((s) => s.offsetTop);
      const y = scrollY;
      return y <= tops[1] ? y / tops[1] : Math.min(2, 1 + (y - tops[1]) / Math.min(tops[2] - tops[1], document.body.scrollHeight - innerHeight - tops[1] || 1));
    };
    const onScroll = () => {
      const now = readStop();
      scene.current?.setStop(now);
      setStop(Math.round(now));
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);

    (async () => {
      try {
        const boxes = [...art.current!.children] as HTMLElement[];
        const [{ createSpaceScene }, covers] = await Promise.all([
          import("./space-scene"),
          Promise.all(boxes.map((box, i) => drawCover(box, stories[i].title, lang === "ar"))),
        ]);
        if (gone) return;
        scene.current = createSpaceScene({
          canvas: canvas.current!,
          covers,
          links: links.current,
          header: header.current!,
          rtl: lang === "ar",
          still: matchMedia("(prefers-reduced-motion: reduce)").matches,
        });
        scene.current.setStop(readStop(), true);
        setStop(Math.round(readStop()));
      } catch (e) {
        // جهاز لا يدعم الرسم ثلاثي الأبعاد: تظهر القصص كقائمة عادية.
        console.warn("3D scene is not available", e);
        if (!gone) {
          setHas3d(false);
          setList(true);
        }
      }
    })();

    return () => {
      gone = true;
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [lang, stories]);

  useEffect(() => scene.current?.setBooksVisible(!list), [list]);

  function openBook(e: React.MouseEvent, index: number) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || !scene.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    scene.current.pickUp(index);
    setTimeout(() => router.push(`/${lang}/story/${stories[index].id}`), 650);
  }

  const section = (i: number) => (el: HTMLElement | null) => void (el && (sections.current[i] = el));

  return (
    <div className="space">
      <canvas ref={canvas} className="sky" aria-hidden="true" />
      <div ref={art} hidden>
        {stories.map((s) => <div key={s.id} className={s.id}><PosterArt id={s.id} /></div>)}
      </div>

      <nav className="dock" aria-label={text.navLabel}>
        <a href="#top" className="brand">{text.brand}</a>
        <a href="#stories" className="dock-link" aria-current={stop === 1 ? "true" : undefined}>{text.navStories}</a>
        <Link href={`/${other}`} className="dock-link" lang={other}>{other === "ar" ? "العربية" : "English"}</Link>
        <a href="#write" className="primary">{text.navWrite}</a>
      </nav>

      <main>
        <section id="top" className="stop hero" ref={section(0)}>
          <h1>{text.brand}</h1>
          <p>{text.heroIntro}</p>
          <div className="row">
            <a href="#stories" className="primary">{text.heroRead}</a>
            <a href="#write" className="second">{text.navWrite}</a>
          </div>
        </section>

        <section id="stories" className="stop shelf" ref={section(1)}>
          <header ref={header}>
            <h2>{text.homeTitle}</h2>
            <p>{text.homeIntro}</p>
            {has3d && <button className="link" onClick={() => setList(!list)}>{list ? text.asBooks : text.asList}</button>}
          </header>
          {list ? (
            <ul className="posters" key="list">
              {stories.map((s) => (
                <li key={s.id}>
                  <Link href={`/${lang}/story/${s.id}`} className={`poster ${s.id}`}>
                    <PosterArt id={s.id} />
                    <div>
                      <span>{s.place}</span>
                      <h3>{s.title}</h3>
                      <p>{s.hook}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="books" key="books">
              {stories.map((s, i) => (
                <li key={s.id}>
                  <Link
                    href={`/${lang}/story/${s.id}`}
                    ref={(el) => void (el && (links.current[i] = el))}
                    onClick={(e) => openBook(e, i)}
                    onPointerEnter={() => scene.current?.setHover(i)}
                    onPointerLeave={() => scene.current?.setHover(-1)}
                    onFocus={() => {
                      if (stop !== 1) sections.current[1]?.scrollIntoView();
                      scene.current?.setHover(i);
                    }}
                    onBlur={() => scene.current?.setHover(-1)}
                  >
                    <span><b>{s.title}</b>{s.place}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section id="write" className="stop write" ref={section(2)}>
          <div className="panel">
            <h2>{text.ownTitle}</h2>
            <p>{text.ownIntro}</p>
            <SparkForm lang={lang} canListen={canListen} canWrite={canWrite} />
          </div>
        </section>
      </main>
    </div>
  );
}
