import { FriendlyError, readJson, readText, route } from "@/lib/server";
import { writePart, type Step } from "@/lib/story-engine";
import { MAX_SPARK, MIN_SPARK, MOODS, TOTAL_PARTS } from "@/lib/stories";

export const maxDuration = 200;

export const POST = route(async (req, lang) => {
  const body = await readJson(req);
  const idea = readText(body.spark, MIN_SPARK, MAX_SPARK);
  const mood = MOODS.find((m) => m === body.mood);

  const raw = Array.isArray(body.steps) ? body.steps : [];
  if (raw.length >= TOTAL_PARTS) throw new FriendlyError("انتهت هذه القصة.", "This story has ended.", 400);
  const steps: Step[] = raw.map((s) => ({
    title: readText(s?.title, 1, 80),
    text: readText(s?.text, 1, 4000),
    pick: readText(s?.pick, 1, 160),
  }));

  return Response.json(await writePart(idea, steps, lang, mood));
});
