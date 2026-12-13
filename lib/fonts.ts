import { IBM_Plex_Sans_Arabic, Lalezar, Noto_Naskh_Arabic } from "next/font/google";

const display = Lalezar({ weight: "400", subsets: ["arabic", "latin"], variable: "--font-display" });
const ui = IBM_Plex_Sans_Arabic({ weight: ["400", "600"], subsets: ["arabic", "latin"], variable: "--font-ui" });
const story = Noto_Naskh_Arabic({ subsets: ["arabic", "latin"], variable: "--font-story" });

export const fontClasses = `${display.variable} ${ui.variable} ${story.variable}`;
