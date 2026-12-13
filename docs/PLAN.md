# Build plan

## How the pieces fit
| Part | Tool | Job |
|---|---|---|
| Pages and server | Next.js (Node.js) | Screens, and routes that hide the keys |
| Story | OpenRouter, free models | Writes parts as JSON |
| 3D scene | Three.js | Moon, story machine and five floating books on the home page |
| Voice, true stories | Recordings in `public/voice/`, made with Supertonic 3 by `scripts/make-voices.mjs` | Same Arabic and English voice for every visitor. Record again when a story's text changes |
| Voice, AI stories | Browser voice in the story's language (free), or ElevenLabs with a key | Text to speech |
| Microphone | Groq, Whisper | Speech to text |
| Pictures | Cloudflare Workers AI, FLUX schnell | Draws a scene |

```
app/(start)/  language screen, and /app (how to install the site as an app)
app/[lang]/   home (3D scene, five books, writing form), story book, own story book
app/api/      routes that hide the keys (story, voice, listen, picture)
components/   3D scene, page-turning book, poster art, idea form, reader
lib/          true stories, words in both languages, story engine, helpers
```

## Rules for the whole build
- Keys live in `.env.local` and are read only on the server.
- Check and limit every input in the api routes.
- Every service can fail: show a clear message in the reader's language.
- No database in this version, so there are no tables.

## Milestones
- [x] **1. Languages and five true stories** (commit: "Add five true space stories in Arabic and English")
  - Try it: choose a language, open each story, tap the video, tap Exit.
- [x] **2. Own story with AI** (commit: "Add AI story writer")
  - Tested on the live site with a real OpenRouter key, in Arabic and English.
- [ ] **3. Voice, microphone, drawing** (commit: "Add voice, speech input and pictures")
  - Built and tested with a simulator. The microphone and drawing buttons stay hidden until their keys are added.
- [x] **4. User review**, then public GitHub repository and Vercel (approved by the user on 2026-12-13)
- [ ] **5. 3D home and page-turning books** (first design, waiting for the user's review)
  - Try it: scroll the home page, open a book, turn pages with the arrows, write an idea.

## Decisions made
- The layout follows the course sample (storytellings.app). Art, colors and text are our own.
- AI writes stories on any subject, not only space, with an optional kind (funny, adventure, mystery, bedtime).
- The repository and the site are public.
- Each visitor can make about 30 AI requests an hour. The count is kept in server memory, so it is approximate.
