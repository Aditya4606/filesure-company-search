# Company Search

Search 600 (fictional) companies by current name, previous name or CIN. Static site, no backend.

## Run

    npm install
    npm run dev      # local development
    npm test         # search tests
    npm run build    # type check + production build into dist/

## Deploy

- **Vercel:** import the repository. It detects Vite; no settings needed.
- **GitHub Pages:** run `npm run build` and publish `dist/` (asset paths are relative).

## Where to change things

| To change | Edit |
|---|---|
| Match strictness, ranking, old-name penalty | `src/lib/search.ts` (tunables at the top) |
| Which words are ignored in names | `src/lib/normalize.ts` |
| The data | `src/data/companies.csv` (same column headers) |
| Fields shown on a result | `src/components/ResultRow.tsx` |
| Status colours and symbols | `src/components/StatusBadge.tsx` |
| Page size, default order | `src/App.tsx` |
| Brand colours | `@theme` in `src/index.css` |

A new status also needs adding to `STATUSES` in `src/lib/types.ts` and a style in `StatusBadge.tsx`.

## How search works

- A single word containing digits is treated as a CIN/LLPIN: exact or partial match only.
  A near-complete CIN with up to 2 typos gets a "did you mean", never a silent match.
- Otherwise names are cleaned (Private, Pvt, Limited, Ltd, LLP, India removed) and matched
  with Fuse.js: every word must match, in any order, with typos allowed.
- Current and previous names are indexed separately, so a result knows which one matched.
- Order: CIN, exact current name, exact previous name, fuzzy. Ties go to the closer wording,
  then Active companies, then the newest.
