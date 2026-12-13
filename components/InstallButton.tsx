"use client";

import { useEffect, useState } from "react";

type InstallEvent = Event & { prompt: () => Promise<unknown> };
declare global {
  interface Window { installEvent?: InstallEvent }
}

/** يظهر فقط عندما يسمح المتصفح بالتثبيت بضغطة واحدة. */
export function InstallButton() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const check = () => setReady(!!window.installEvent);
    check();
    addEventListener("installready", check);
    return () => removeEventListener("installready", check);
  }, []);

  if (!ready) return null;
  return (
    <button
      className="primary"
      onClick={async () => {
        await window.installEvent?.prompt();
        window.installEvent = undefined; // يعمل الإذن مرة واحدة
        setReady(false);
      }}
    >
      تثبيت | Install
    </button>
  );
}
