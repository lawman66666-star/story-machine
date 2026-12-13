// أدوات مشتركة للجزء الخادم فقط. المفاتيح تُقرأ هنا ولا تصل إلى المتصفح.
import { t, toLang, type Lang } from "./i18n";

export class FriendlyError extends Error {
  constructor(public ar: string, public en: string, public status = 502) {
    super(en);
  }
}

export const env = (name: string) => process.env[name]?.trim() || "";

export const services = () => ({
  story: !!env("OPENROUTER_API_KEY"),
  voice: !!env("ELEVENLABS_API_KEY"),
  listen: !!env("GROQ_API_KEY"),
  picture: !!env("CLOUDFLARE_ACCOUNT_ID") && !!env("CLOUDFLARE_API_TOKEN"),
});

export type Services = ReturnType<typeof services>;

export function requireKey(name: string, service: string) {
  const key = env(name);
  if (!key) {
    throw new FriendlyError(
      `لم يُضف مفتاح ${service} بعد. ضعه بعد ${name}= في ملف ‎.env.local ثم أعد تشغيل التطبيق.`,
      `The ${service} key is missing. Put it after ${name}= in .env.local and restart the app.`,
      503,
    );
  }
  return key;
}

/** يتصل بخدمة خارجية، ويحوّل أعطالها إلى رسائل عربية واضحة. */
export async function callService(service: string, url: string, init: RequestInit, seconds: number) {
  let res: Response;
  try {
    res = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(seconds * 1000) });
  } catch (e) {
    if (e instanceof Error && e.name === "TimeoutError") {
      throw new FriendlyError(`تأخرت خدمة ${service} في الرد. حاول مرة أخرى.`, `${service} took too long. Please try again.`, 504);
    }
    throw new FriendlyError(
      `تعذر الوصول إلى خدمة ${service}. تأكد من اتصال الإنترنت ثم حاول مرة أخرى.`,
      `We couldn't reach ${service}. Check your internet and try again.`,
    );
  }
  if (res.ok) return res;

  console.error(`[${service}] ${res.status}`, (await res.text()).slice(0, 500));
  if (res.status === 401 || res.status === 403) {
    throw new FriendlyError(
      `رفضت خدمة ${service} المفتاح. تأكد أنه منسوخ كاملًا وأن صلاحياته صحيحة.`,
      `${service} rejected the key. Check that it was copied fully and has the right permissions.`,
    );
  }
  if (res.status === 402 || res.status === 429) {
    throw new FriendlyError(
      `وصلت إلى الحد المجاني لخدمة ${service}. انتظر دقيقة، أو عد غدًا إن تكررت الرسالة.`,
      `You reached the free limit of ${service}. Wait a minute, or come back tomorrow if you see this again.`,
      429,
    );
  }
  throw new FriendlyError(`حدث عطل في خدمة ${service}. حاول مرة أخرى بعد قليل.`, `${service} had a problem. Try again in a moment.`);
}

const HOUR = 60 * 60 * 1000;
const MAX_PER_HOUR = 30;
const visits = new Map<string, { count: number; until: number }>();

/** حد تقريبي لكل زائر يحمي الرصيد المجاني. العدّاد في ذاكرة الخادم، ويبدأ من جديد إذا أُعيد تشغيله. */
function checkVisitor(req: Request) {
  const now = Date.now();
  if (visits.size > 5000) for (const [key, v] of visits) if (v.until < now) visits.delete(key);
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const visit = visits.get(ip);
  if (!visit || visit.until < now) return void visits.set(ip, { count: 1, until: now + HOUR });
  if (++visit.count > MAX_PER_HOUR) {
    throw new FriendlyError("استخدمت هذه الميزة كثيرًا. عد بعد ساعة.", "You have used this a lot. Please come back in an hour.", 429);
  }
}

/** يغلّف كل مسار بحيث تصل الأخطاء إلى القارئ بصيغة واحدة. */
export function route(handler: (req: Request, lang: Lang) => Promise<Response>) {
  return async (req: Request) => {
    const lang = toLang(req.headers.get("x-lang"));
    try {
      checkVisitor(req);
      return await handler(req, lang);
    } catch (e) {
      if (e instanceof FriendlyError) return Response.json({ error: e[lang] }, { status: e.status });
      console.error(e);
      return Response.json({ error: t[lang].failed }, { status: 500 });
    }
  };
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new FriendlyError("الطلب غير صالح.", "Invalid request.", 400);
  return body as Record<string, unknown>;
}

export function readText(value: unknown, min: number, max: number) {
  const text = typeof value === "string" ? value.trim() : "";
  if (text.length < min || text.length > max) {
    throw new FriendlyError(`طول النص المسموح من ${min} إلى ${max} حرف.`, `The text must be ${min} to ${max} characters long.`, 400);
  }
  return text;
}
