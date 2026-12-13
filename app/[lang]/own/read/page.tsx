import { Reader } from "@/components/Reader";
import { toLang } from "@/lib/i18n";
import { services } from "@/lib/server";

export const dynamic = "force-dynamic";

export default async function ReadOwn({ params }: { params: Promise<{ lang: string }> }) {
  return <Reader lang={toLang((await params).lang)} services={services()} />;
}
