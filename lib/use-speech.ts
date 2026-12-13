"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { t, type Lang } from "./i18n";

/** قراءة مجانية بصوت المتصفح نفسه، دون مفتاح أو خدمة خارجية يختارها التطبيق. */
export function useSpeech(lang: Lang) {
  const [speaking, setSpeaking] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const turn = useRef(0);

  const stop = useCallback(() => {
    turn.current++;
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    setSpeaking(null);
    setNote("");
  }, []);

  useEffect(() => {
    if (typeof speechSynthesis === "undefined") return;
    speechSynthesis.getVoices(); // بعض المتصفحات تحمّل الأصوات بعد أول طلب
    return () => {
      turn.current++;
      speechSynthesis.cancel();
    };
  }, []);

  const speak = useCallback(
    (id: string, text: string) => {
      stop();
      const voice = typeof speechSynthesis === "undefined" ? undefined : speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith(lang));
      if (!voice) return setNote(t[lang].noVoice);
      const mine = turn.current;
      // جملة جملة، لأن بعض المتصفحات توقف المقاطع الطويلة.
      const lines = text.match(/[^.!?؟\n]+[.!?؟]*/g)?.map((s) => s.trim()).filter(Boolean) ?? [];
      lines.forEach((line, i) => {
        const words = new SpeechSynthesisUtterance(line);
        words.voice = voice;
        words.lang = voice.lang;
        words.rate = 0.95;
        const end = () => mine === turn.current && setSpeaking(null);
        if (i === lines.length - 1) words.onend = end;
        words.onerror = end;
        speechSynthesis.speak(words);
      });
      setSpeaking(id);
    },
    [lang, stop],
  );

  return { speaking, note, speak, stop };
}
