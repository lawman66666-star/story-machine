"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { saveProgress } from "@/lib/progress";
import { t, type Lang } from "@/lib/i18n";
import { MAX_SPARK, MIN_SPARK, MOODS, type Mood } from "@/lib/stories";

const MAX_SECONDS = 30;

export function SparkForm({ lang, canListen, canWrite }: { lang: Lang; canListen: boolean; canWrite: boolean }) {
  const text = t[lang];
  const router = useRouter();
  const [spark, setSpark] = useState("");
  const [mood, setMood] = useState<Mood>();
  const [mic, setMic] = useState<"idle" | "recording" | "working">("idle");
  const [note, setNote] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const leaving = useRef(false);

  useEffect(() => {
    leaving.current = false;
    return () => {
      leaving.current = true;
      if (recorder.current?.state === "recording") recorder.current.stop();
    };
  }, []);

  async function toggleMic() {
    if (mic === "recording") return recorder.current?.stop();
    setNote("");
    if (!canListen) return setNote(text.micKey);

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      return setNote(text.micDenied);
    }
    const rec = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    const timer = setTimeout(() => rec.state === "recording" && rec.stop(), MAX_SECONDS * 1000);
    rec.ondataavailable = (e) => chunks.push(e.data);
    rec.onstop = async () => {
      clearTimeout(timer);
      stream.getTracks().forEach((t) => t.stop());
      if (leaving.current) return;
      setMic("working");
      try {
        const form = new FormData();
        form.append("audio", new File(chunks, "idea", { type: rec.mimeType || "audio/webm" }));
        const res = await fetch("/api/listen", { method: "POST", headers: { "x-lang": lang }, body: form });
        const data = await res.json();
        if (res.ok) setSpark(data.text);
        setNote(res.ok ? text.micHeard : data.error);
      } catch {
        setNote(text.micFailed);
      }
      setMic("idle");
    };
    recorder.current = rec;
    rec.start();
    setMic("recording");
  }

  function start(e: React.FormEvent) {
    e.preventDefault();
    const idea = spark.trim();
    if (idea.length < MIN_SPARK) return setNote(text.tooShort);
    saveProgress(lang, { spark: idea, mood, parts: [], picks: [] });
    router.push(`/${lang}/own/read`);
  }

  return (
    <form className="spark" onSubmit={start}>
      <label htmlFor="spark">{text.sparkLabel}</label>
      <textarea
        id="spark"
        value={spark}
        maxLength={MAX_SPARK}
        rows={3}
        onChange={(e) => setSpark(e.target.value)}
        placeholder={text.sparkHint}
      />
      <div className="row moods" role="group" aria-label={text.moodLabel}>
        {MOODS.map((m) => (
          <button type="button" key={m} aria-pressed={mood === m} onClick={() => setMood(mood === m ? undefined : m)}>{text.moods[m]}</button>
        ))}
      </div>
      <div className="row">
        <button className="primary" disabled={mic !== "idle"}>{text.start}</button>
        <button type="button" className="plain" onClick={toggleMic} disabled={mic === "working"}>
          {text.mic[mic]}
        </button>
      </div>
      <p className="note" role="status">{mic === "recording" ? text.micListening : note || (canWrite ? "" : text.storyKey)}</p>
    </form>
  );
}
