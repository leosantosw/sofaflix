# AGENTS.md

Rules for any agent (or person) working in this repository.

## Project

- Node >= 22. React 19 + Vite + TypeScript + Tailwind v3. ESM everywhere (`type: module`), no semicolons, single quotes.
- This is **Sofáflix**, the **webOS TV app** (LG TV) that consumes the `tracker-indexer` API. It is a front-end only; there is no backend here.
- Spatial (remote-control) navigation via `@noriginmedia/norigin-spatial-navigation`. Target resolution is 1920x1080.
- Scripts: `npm run dev` (browser dev server), `npm run build` (`tsc -b` + `vite build`), `npm run lint` (oxlint), `npm run preview`, `npm run package` (build + pack `.ipk`).
- On-device: `npm run tv:deploy` (build + install over SSH + launch) or `npm run tv:install | tv:launch | tv:inspect` (requires `ares` CLI and a TV registered as `tv`).
- Server address and token come from `.env` (`VITE_API_URL`, `VITE_API_TOKEN`); see `.env.example`. `.env` is git-ignored and must never be committed.

A task is only done when `npm run lint` and `npm run build` pass and the change was checked by actually running it (in the browser via `npm run dev`, or on the TV via `npm run package` + `tv:install`).

## Clean code

- **No comments.** No line comments, docblocks or JSDoc in new or rewritten code. If the code needs explaining, rename it or extract a function.
- Do not delete existing comments unless explicitly asked.
- No commented-out code, no stray `TODO`, no emoji in code.
- Descriptive, complete names (`languageLabel`, not `ll`). Small functions with a single responsibility.
- Prefer early returns over nested `if/else`. No dead code or debug `console.log`.
- Do not duplicate: before writing a helper, look in `src/lib/` and neighboring modules.
- Match the style of the surrounding file (single quotes, no semicolons, `const`/arrow functions, named `export`).
- No new dependencies without a clear need; the platform and standard APIs come first.

Example of the expected style:

```ts
const UNITS = { KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4 }

export function sizeToBytes(text: string | null | undefined) {
  const match = String(text ?? '').match(/([\d.,]+)\s*(KB|MB|GB|TB)/i)
  if (!match) return null

  const value = Number(match[1].replace(',', '.'))
  return Number.isFinite(value) ? Math.round(value * UNITS[match[2].toUpperCase() as keyof typeof UNITS]) : null
}
```

## Errors

- Never an empty `catch` or a `catch` that silently swallows the error. Catch what you expect, and surface or rethrow the rest.
- Error messages shown to the user are in pt-BR (see `ApiError` in `src/api/client.ts`).

## Organization

- A file is starting to grow? Split it into modules by responsibility instead of letting it bloat.
- New screen → its own file in `src/screens/`. Reused UI → `src/components/` (group by subject, e.g. `player/`, `search/`).
- Data fetching and side effects live in hooks under `src/hooks/`. API calls stay in `src/api/`, one file per resource. Pure helpers go in `src/lib/`.
- Remote-key and focus logic lives in `src/navigation/`. Tunables (URLs, timings, page sizes) go in `src/config.ts`, not scattered as magic numbers.
- Keep stores and helpers out of component files: a `.tsx` exports only components.

## UI / TV

- Everything is driven by a remote: every interactive element must be focusable and reachable with the D-pad. Use the spatial-navigation hooks/`FocusButton` already in the codebase instead of raw `onClick`-only elements.
- Design for a 1080p screen viewed from across the room: large focus targets, clear focus state, no hover-only affordances.
- Use Tailwind utilities and the theme set in `tailwind.config.js` / `src/index.css`; avoid one-off inline colors.
- `appinfo.json` (`public/`) is the app manifest (id, title, icons, resolution). Change it deliberately; the `id` must stay in sync with the `tv:*` scripts.

## Language

- Code in **English**: identifiers, file names, commit messages.
- User-facing text in **Brazilian Portuguese (pt-BR)**: on-screen labels, messages and errors.

## Tests and validation

- There is no automated test framework configured in this repo. Do not introduce one (nor a test runner, config or `test` script) without asking first.
- Validate every change by actually running it: `npm run lint`, `npm run build`, then exercise the affected screen in the browser (`npm run dev`) and, when navigation or playback changed, on the TV (`npm run package` + `tv:install` + `tv:launch`).
- Keep functions that hold real logic (formatters, parsers, API client, navigation helpers) pure and easy to reason about, so they stay verifiable by inspection and by running.

## Docs

- Changed behavior, scripts or structure? Update `README.md` to match.

## Git

- Conventional commits in English (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`), with a short message explaining why the change was made.
- Always commit at the end of every change. Don't leave work uncommitted.
- Small commits, one per change. Only push when asked.
- Never add AI attribution: no `Co-Authored-By` trailer, no "Generated with" line, no agent name anywhere in commits or PRs. The author is the git user.

## Boundaries

**Always:**
- Run `npm run lint` and `npm run build`, and check the change running, before calling a task done.
- Commit when the change is done.

**Ask first:**
- Adding or replacing a dependency.
- Adding a test framework or any new tooling/build step.
- Changing `appinfo.json` (app id, title, resolution) or the API contract the app expects from `tracker-indexer`.
