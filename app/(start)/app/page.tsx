import type { Metadata } from "next";
import Link from "next/link";
import { InstallButton } from "@/components/InstallButton";
import { PosterArt } from "@/components/PosterArt";

export const metadata: Metadata = { title: "ثبّت آلة القصص | Install Story Machine" };

const WAYS = [
  {
    ar: ["آيفون وآيباد", "افتح هذه الصفحة في سفاري، واضغط زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية»."],
    en: ["iPhone and iPad", "Open this page in Safari, tap Share, then “Add to Home Screen”."],
  },
  {
    ar: ["أندرويد", "افتح هذه الصفحة في كروم، واضغط النقاط الثلاث، ثم «إضافة إلى الشاشة الرئيسية» أو «تثبيت»."],
    en: ["Android", "Open this page in Chrome, tap the three dots, then “Add to Home screen” or “Install”."],
  },
  {
    ar: ["الكمبيوتر", "افتح هذه الصفحة في Edge أو كروم، واضغط رمز التثبيت في آخر شريط العنوان."],
    en: ["Computer", "Open this page in Edge or Chrome and click the install icon at the end of the address bar."],
  },
];

export default function Install() {
  return (
    <main className="start">
      {/* قد يصل إذن التثبيت من المتصفح قبل أن تجهز الصفحة، فنحفظه لزر التثبيت. */}
      <script dangerouslySetInnerHTML={{ __html: 'addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.installEvent=e;dispatchEvent(new Event("installready"))})' }} />
      <PosterArt id="custom" />
      <div>
        <h1>
          ثبّت التطبيق
          <span lang="en" dir="ltr">Install the app</span>
        </h1>
        <InstallButton />
        <ul className="ways">
          {WAYS.map(({ ar, en }) => (
            <li key={en[0]}>
              <h2>{ar[0]}</h2>
              <p>{ar[1]}</p>
              <p lang="en" dir="ltr"><b>{en[0]}:</b> {en[1]}</p>
            </li>
          ))}
        </ul>
        <Link href="/" className="second">افتح الموقع | Open the website</Link>
      </div>
    </main>
  );
}
