import Link from "next/link";
import { PosterArt } from "@/components/PosterArt";

export default function Start() {
  return (
    <main className="start">
      <PosterArt id="custom" />
      <div>
        <h1>
          اختر لغتك
          <span lang="en" dir="ltr">Choose your language</span>
        </h1>
        <Link href="/ar">العربية</Link>
        <Link href="/en" lang="en">English</Link>
      </div>
    </main>
  );
}
