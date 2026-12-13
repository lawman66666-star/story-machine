// إعدادات القصة الخيالية التي يكتبها الذكاء الاصطناعي من فكرة القارئ.
export const TOTAL_PARTS = 5;
export const MIN_SPARK = 3;
export const MAX_SPARK = 400;

export const MOODS = ["funny", "adventure", "mystery", "bedtime"] as const;
export type Mood = (typeof MOODS)[number];

export type Part = {
  title: string;
  text: string;
  /** وصف المشهد بالإنجليزية، يُرسل إلى خدمة الرسم فقط */
  scene: string;
  /** فارغة في الجزء الأخير */
  choices: string[];
};
