"use client";

import { useEffect, useRef, useState } from "react";
import { t, type Lang } from "./i18n";

/** ما يُقرأ في الصفحة: تسجيل جاهز (src)، أو نص ينطقه المتصفح بلغة القصة */
export type Clip = { src: string } | { text: string };

const matches = (voice: SpeechSynthesisVoice, lang: Lang) => new RegExp(`^${lang}([-_]|$)`, "i").test(voice.lang);

/** يختار صوتًا بلغة القصة فقط. بعض المتصفحات تحمّل الأصوات متأخرة، فننتظرها قليلًا. */
async function findVoice(lang: Lang) {
  if (typeof speechSynthesis === "undefined") return null;
  for (let tries = 0; tries < 10; tries++) {
    const voices = speechSynthesis.getVoices().filter((v) => matches(v, lang));
    if (voices.length) return voices.find((v) => /natural|neural|online|premium|enhanced/i.test(v.name)) ?? voices[0];
    await new Promise((done) => setTimeout(done, 150));
  }
  return null;
}

/** يقرأ المقطع الحالي ما دام الصوت مفعّلًا، ويتوقف عند تغيّر الصفحة أو إطفاء الصوت. */
export function useNarrator(lang: Lang, clip: Clip | undefined, on: boolean) {
  const [note, setNote] = useState("");
  const player = useRef<HTMLAudioElement | null>(null);
  const made = useRef(new Map<string, string>()); // أصوات جُهزت من قبل، كي لا تُطلب مرتين
  const src = clip && "src" in clip ? clip.src : "";
  const text = clip && "text" in clip ? clip.text : "";

  useEffect(() => {
    setNote("");
    if (!on || (!src && !text)) return;
    let gone = false;
    const failed = (message: string) => !gone && setNote(message);

    const play = (url: string) => {
      // مشغّل واحد لكل الصفحات، لأن الآيفون يسمح بالصوت للمشغّل الذي بدأ بضغطة فقط.
      const audio = (player.current ??= new Audio());
      audio.src = url;
      audio.play().catch((e: unknown) => {
        if (!(e instanceof DOMException && e.name === "AbortError")) failed(t[lang].soundFailed);
      });
    };

    const fromServer = async () => {
      try {
        let url = made.current.get(text);
        if (!url) {
          const res = await fetch("/api/voice", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-lang": lang },
            body: JSON.stringify({ text }),
          });
          if (!res.ok) return failed(t[lang].noVoice);
          url = URL.createObjectURL(await res.blob());
          made.current.set(text, url);
        }
        if (!gone) play(url);
      } catch {
        failed(t[lang].soundFailed);
      }
    };

    const speak = async () => {
      const voice = await findVoice(lang);
      if (gone) return;
      if (!voice) return fromServer();
      // جملة جملة، لأن بعض المتصفحات توقف المقاطع الطويلة.
      for (const line of text.match(/[^.!?؟\n]+[.!?؟]*/g) ?? []) {
        if (!line.trim()) continue;
        const words = new SpeechSynthesisUtterance(line.trim());
        words.voice = voice;
        words.lang = voice.lang;
        words.rate = 0.95;
        words.onerror = (e) => {
          if (gone || e.error === "canceled" || e.error === "interrupted") return;
          speechSynthesis.cancel();
          failed(t[lang].soundFailed);
        };
        speechSynthesis.speak(words);
      }
    };

    if (src) play(src);
    else speak();
    return () => {
      gone = true;
      player.current?.pause();
      if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    };
  }, [lang, src, text, on]);

  return note;
}
