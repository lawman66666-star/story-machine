# Story Machine
Web app in Arabic and English: five true space stories with pictures and YouTube links, plus a fictional story written by AI.

- What and why: [docs/PRD.md](docs/PRD.md)
- Build order: [docs/PLAN.md](docs/PLAN.md)
- Stack: Next.js (App Router, TypeScript), plain CSS. Folders: `app/`, `components/`, `lib/`.

## How to work
1. One milestone at a time. Explain changes to the user in simple Arabic.
2. After a milestone, run its "Try it" step and `npm run build`, then tick it in PLAN.md.
3. Commit locally after each task. Ask the user before every push: a push to `main` also updates the public site on Vercel.
4. Never change docs/PRD.md without asking the user.

## Rules
- Keys stay in `.env.local`. Never use `NEXT_PUBLIC_` for a key, and never print one.
- Call outside services only from `app/api/`.
- Use free models and free plans only, unless the user agrees to pay.
- Every text the reader sees exists in Arabic and English (`lib/i18n.ts`, `lib/true-stories.ts`).
- The five stories are true. Check every fact and picture credit on an official source before changing them. AI never writes them.
