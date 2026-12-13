import { callService, env, readJson, readText, requireKey, route } from "@/lib/server";

export const maxDuration = 60;

export const POST = route(async (req, lang) => {
  const key = requireKey("ELEVENLABS_API_KEY", "ElevenLabs");
  const text = readText((await readJson(req)).text, 1, 4100);
  const voice = env("ELEVENLABS_VOICE_ID") || "JBFqnCBsd6RMkjVDRZzb";

  const res = await callService(
    "ElevenLabs",
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_64`,
    {
      method: "POST",
      headers: { "xi-api-key": key, "Content-Type": "application/json" },
      // نموذج Flash يستهلك نصف الرصيد لكل حرف مقارنة بغيره.
      body: JSON.stringify({ text, model_id: "eleven_flash_v2_5", language_code: lang }),
    },
    55,
  );
  return new Response(await res.arrayBuffer(), { headers: { "Content-Type": "audio/mpeg" } });
});
