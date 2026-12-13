import { callService, FriendlyError, readJson, readText, requireKey, route } from "@/lib/server";

export const maxDuration = 60;

const STYLE = "Retro 1960s space travel poster illustration, flat shapes, bold limited colors, dramatic scale, no text, no letters.";

export const POST = route(async (req) => {
  const account = requireKey("CLOUDFLARE_ACCOUNT_ID", "Cloudflare");
  const token = requireKey("CLOUDFLARE_API_TOKEN", "Cloudflare");
  const scene = readText((await readJson(req)).scene, 1, 400);

  const res = await callService(
    "Cloudflare",
    `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(account)}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: `${scene}. ${STYLE}`, steps: 4 }),
    },
    55,
  );
  const data = await res.json().catch(() => null);
  const image = data?.result?.image;
  if (typeof image !== "string" || !image) throw new FriendlyError("لم تصل الصورة. حاول مرة أخرى.", "The picture did not arrive. Please try again.");
  return new Response(Buffer.from(image, "base64"), { headers: { "Content-Type": "image/jpeg" } });
});
