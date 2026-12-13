import type { Mood, Part } from "./stories";

// تقدم القارئ محفوظ في متصفحه فقط.
export type Progress = { spark?: string; mood?: Mood; parts: Part[]; picks: string[] };

const key = (id: string) => `story-machine:${id}`;

export function loadProgress(id: string): Progress | null {
  try {
    const data = JSON.parse(localStorage.getItem(key(id)) ?? "null");
    return Array.isArray(data?.parts) && Array.isArray(data?.picks) ? data : null;
  } catch {
    return null;
  }
}

export function saveProgress(id: string, progress: Progress) {
  try {
    localStorage.setItem(key(id), JSON.stringify(progress));
  } catch {
    // التخزين ممتلئ أو ممنوع: تستمر القصة دون حفظ.
  }
}
