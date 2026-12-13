import { redirect } from "next/navigation";
import { toLang } from "@/lib/i18n";

// صار قسم الكتابة في الصفحة الرئيسية. هذا التحويل للروابط القديمة.
export default async function Own({ params }: { params: Promise<{ lang: string }> }) {
  redirect(`/${toLang((await params).lang)}#write`);
}
