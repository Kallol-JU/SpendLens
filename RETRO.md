# SpendLens Retrospective

## 1. The hardest bug you hit, and how you found it

The hardest bug was a pair of Next.js 16 / React 19 build failures that only showed up on CI and Vercel even though everything seemed fine locally. First, GitHub Actions failed `tsc --noEmit` with `Cannot find name 'LayoutProps'` on `src/app/layout.tsx` because I already had a `.next/types` folder locally from running `next dev`, whereas CI starts from a fresh clone. Fixing that meant running `next typegen` before `tsc --noEmit` in `package.json`. Shortly after, Vercel failed to prerender `/r/[id]` with a Cache Components error complaining that `params` and uncached Supabase queries ran outside `<Suspense>`. Adding `export const instant = false` on `src/app/r/[id]/page.tsx` forced a clean blocking server render—which also ensures social crawlers receive complete Open Graph tags immediately.

## 2. A decision you reversed during the week, and what changed my mind

Coming from MERN, my first instinct was to build a familiar Vite/React SPA backed by Express and MongoDB. I reversed that on Day 1 after carefully reading Requirement #6 (a shareable public URL with dynamic Open Graph images and Twitter/X card tags). Social crawlers like Slack, Twitter/X, and LinkedIn do not execute client-side JavaScript, so a pure React SPA would have required custom Express HTML injection plus a headless image renderer. Switching to Next.js 16 App Router with Supabase Postgres let me generate PNG previews natively via `opengraph-image.tsx` and keep API routes, frontend, and SSR metadata in a single TypeScript repo—with a smaller mobile bundle for Lighthouse.

## 3. How your intake prompt evolved

An early mental draft of the plain-English intake prompt let the LLM return free-form JSON with vague model names (like `"GPT-4"`) and percentages written inconsistently (sometimes `60`, sometimes `0.6`). Any description like _"We run a support bot on GPT-4-class models, 40k chats a month with a long system prompt"_ would have failed strict schema validation or mapped to an invalid model ID. I fixed this by dynamically injecting every valid `provider:modelId` pair from `MODEL_CATALOG` straight into the system prompt, setting `temperature: 0.1` with JSON mode, instructing the model to map generic names to the closest valid ID, clamping fractions strictly to `0..1` in Zod, and requiring an `inferredFields` array so the user sees every estimate before math runs.

## 4. How you used AI coding tools

I used Gemini as a pair-programming guide to break down the 6-day brief into daily steps, scaffold TypeScript boilerplate (`types.ts`, `calculator.ts`, Zod schemas, Next.js components), and debug CI/Vercel error logs. I deliberately did not trust it blindly on pricing numbers or customer interviews: I opened all 6 official provider pricing pages myself, took screenshots to verify every rate (`PRICING_SOURCES.md`), and refused fabricated quotes. One concrete error I caught: the initial `WorkloadForm.tsx` called `setLines()` synchronously inside `useEffect`, which failed React 19's `react-hooks/set-state-in-effect` ESLint rule, and Vitest v5 conflicted with Next.js's `@types/node@^20` peer dependency. Checking the real terminal logs caught both immediately.

## 5. Self-ratings (1–10)

- **Discipline — 8.5/10:** I missed Day 2 due to a university exam, logged it honestly as 0 hours, and still shipped commits across 5+ distinct days with all 6 MVP features live.
- **Code quality — 9/10:** Strict TypeScript, clean separation between deterministic engine/LLM guards/DB helpers, green CI, and 10 passing automated tests.
- **Design sense — 9/10:** Clean, high-contrast Tailwind layout with readable headline numbers, pure-CSS lever bars, inferred-field badges, and a crisp dark OG share card.
- **Problem-solving — 8/10:** Resolved Vitest peer conflicts, Next.js 16 `typegen` CI failures, React 19 lint rules, and Cache Components prerender errors cleanly.
- **Product thinking — 9.2/10:** Kept the AI out of pricing math, avoided double-counting interacting levers, built honest `<$50/mo` messaging, and designed `/r/[id]` as a PII-stripped growth loop.
