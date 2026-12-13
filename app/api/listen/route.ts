import { callService, FriendlyError, requireKey, route } from "@/lib/server";
import { MAX_SPARK } from "@/lib/stories";

const MAX_BYTES = 4 * 1024 * 1024;

export const POST = route(async (req, lang) => {
  const key = requireKey("GROQ_API_KEY", "Groq");
  const audio = (await req.formData().catch(() => null))?.get("audio");
  if (!(audio instanceof File) || audio.size === 0) throw new FriendlyError("لم يصل أي تسجيل.", "No recording arrived.", 400);
  if (audio.size > MAX_BYTES) throw new FriendlyError("التسجيل طويل جدًا.", "The recording is too long.", 413);

  const form = new FormData();
  form.append("file", audio, audio.type.includes("mp4") ? "idea.mp4" : audio.type.includes("ogg") ? "idea.ogg" : "idea.webm");
  form.append("model", "whisper-large-v3-turbo");
  form.append("language", lang);

  const res = await callService(
    "Groq",
    "https://api.groq.com/openai/v1/audio/transcriptions",
    { method: "POST", headers: { Authorization: `Bearer ${key}` }, body: form },
    30,
  );
  const text = String((await res.json().catch(() => null))?.text ?? "").trim();
  if (!text) throw new FriendlyError("لم نسمع كلامًا واضحًا. اقترب من الميكروفون وحاول مرة أخرى.", "We heard no clear speech. Move closer to the microphone and try again.", 422);
  return Response.json({ text: text.slice(0, MAX_SPARK) });
});
