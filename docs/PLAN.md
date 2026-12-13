# Build plan

## How the pieces fit
| Part | Tool | Job |
|---|---|---|
| Pages and server | Next.js (Node.js) | Screens, and routes that hide the keys |
| Story | OpenRouter, free models | Writes parts as JSON |
| Voice | ElevenLabs | Text to speech |
| Microphone | Groq, Whisper | Speech to text |
| Pictures | Cloudflare Workers AI, FLUX schnell | Draws a scene |

```
app/(start)/  language screen
app/[lang]/   five stories, story page, own story
app/api/      routes that hide the keys (story, voice, listen, picture)
components/   poster art, idea form, reader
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
- [ ] **2. Own story with AI** (commit: "Add AI story writer")
  - Built and tested with a simulator. Still needs a test with a real OpenRouter key: three ideas give three different stories.
- [ ] **3. Voice, microphone, drawing** (commit: "Add voice, speech input and pictures")
  - Built and tested with a simulator. Still needs real keys.
- [x] **4. User review**, then public GitHub repository and Vercel (approved by the user on 2026-12-13)

## Decisions made
- The repository and the site are public.
- Each visitor can make about 30 AI requests an hour. The count is kept in server memory, so it is approximate.
