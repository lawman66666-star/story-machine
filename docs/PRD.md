# Story Machine: five true space stories (PRD)

Changed on 2026-12-13 at the user's request: the five stories are now true, and the app has two languages.
Items marked **(Default)** were chosen by Claude. See Open questions.

## 1. Problem
Real space stories are spread over long pages, often only in English. People want them short, clear, with pictures, in their own language.

## 2. Users
| User | Who | Main need |
|---|---|---|
| Reader | Anyone from about 12 years old (Default) | Pick a story and enjoy it, in Arabic or English |

Not included: accounts, admins.

## 3. What the reader can do
- Choose Arabic or English first.
- Pick one of five stories.
- Read it, with pictures between the text.
- Tap a video and go to YouTube.
- Tap Exit and go back to the five stories.
- Write their own fictional story with AI.

## 4. Features
**First version**
- Five true stories: Apollo 13, Opportunity, Voyager 1, Cassini, first picture of a black hole.
- Each story has four chapters, one picture per chapter, one or two videos, and a link to its source.
- Videos are links to official channels. They are not copied into the app.
- Pictures load from NASA and ESO, with credit.
- Own story: AI (OpenRouter) writes five fictional parts. The reader chooses what happens. It is clearly marked as fiction.
- Optional in own story: voice (ElevenLabs), microphone (Groq), drawing (Cloudflare).

**Later versions**
- AI video, share links, more stories.

## 5. Screens
1. Language. 2. Five stories. 3. Story. 4. Own idea. 5. Own story reader.

## 6. Data
| Item | Where |
|---|---|
| True stories | `lib/true-stories.ts` |
| Screen words in both languages | `lib/i18n.ts` |
| Own story progress | Reader's browser |
| Keys | `.env.local`, server only |

## 7. Out of scope
Accounts, database, payments.

## 8. Success (proposed)
| Goal | Measure | Target |
|---|---|---|
| Easy to start | A stranger opens a story with no help | 30 seconds |
| True | Facts match the source page | All |

## 9. Open questions
- Should some videos be in Arabic? Official channels are in English.
- Launch: anyone with the link can use up the free AI limit. Do we need a limit per visitor?
