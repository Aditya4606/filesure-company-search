# Company search web app

**Created:** 12/24/2026 17:58:00  
**Updated:** 12/26/2026 0:03:36  
**Exported:** 12/26/2026 0:15:19  
**Link:** [Original chat](<https://claude.ai/share/e9ccb9a6-ae9b-4793-a07c-1eef024f89a0>)  

## User:

> 12/24/2026 16:42:41

I'm building a "Company Search" web app for a take-home project from FileSure (an Indian corporate intelligence platform used by CAs, lawyers, and business owners). I've attached the CSV containing ~600 made-up companies.

First, inspect the CSV columns and sample rows so we understand the exact data schema. Then propose a simple, maintainable architecture (I want it easy to deploy for free on Vercel/GitHub Pages and easy to modify live on a video call).

Core requirements:
1. Search: Match by current company name, old/previous name, and company number (CIN/LLPIN), with strong fuzzy matching for spelling mistakes and partial queries.
2. Disambiguation: Show enough metadata on each result card/row (e.g., status, state, incorporation date, old name badge if matched on an old name, CIN) so a user can easily tell two similar/near-twin companies apart.
3. Filters: Filter by state and status (combinable with search).
4. Edge cases: Handle empty input cleanly, very long input gracefully (without breaking layout or lagging), and zero-match states with clear "what to try next" suggestions (e.g., clearing filters, checking spelling, trying CIN).
5. Design & UX: Clean, high-trust financial/legal aesthetic (light theme, crisp typography, generous spacing, subtle FileSure-inspired purple/indigo accents). Needs to look great and work smoothly on both desktop and mobile, with zero instructions needed to understand it.

Don't write all the code yet—start by inspecting the CSV structure, spotting any messy/quirky data patterns (near-twins, missing fields, formatting inconsistencies), and proposing our tech stack + fuzzy-search strategy (e.g., Fuse.js weights, normalization rules).

## Assistant:

> 12/24/2026 16:43:38 · Claude

> Used tool

I've read the full file. Next I'll profile it in code, so the quirks I report are counted rather than eyeballed.

> Used tool

The data has some traps that affect the search design. Before recommending a library, I'll check the name collisions and try Fuse.js on real queries.

> Used 3 tools

The file is tidy (600 rows, 7 columns), so the difficulty is **near-identical names**, not dirty data. I haven't written any app code yet.

## Schema

| Column | Example | Notes |
|---|---|---|
| `company_number` | `U91543WB1991PTC100411` | Unique, all valid 21-character CINs |
| `name` | `Quillon Agro India Private Limited` | 424 distinct names across 600 rows |
| `old_name` | `Everline Foods Pvt Ltd` | Filled in only 90 rows |
| `state` | `West Bengal` | 10 values, consistently spelled |
| `incorporated` | `1991-10-04` | ISO dates, 1985 to 2024 |
| `status` | `Active` | Active 339, Amalgamated 91, Strike Off 85, Under Liquidation 85 |
| `paid_up_capital_inr` | `47400000` | Whole rupees, ₹2 lakh to ₹4.99 crore |

## Quirks that affect the design

1. **Exact duplicate names:** 308 rows share their name with another company. `Manthan Logistics Private Limited` alone appears several times.
2. **Near-twins:** ignoring "Private", "Limited" and "India", 517 rows collide, with up to 7 companies per name.
3. **Name, state and status can all match:** this happens in 8 groups, so every result needs the full date and CIN.
4. **Old names collide with current ones:** for 77 of the 90 old names, some company uses essentially that name today. `Udayan Healthcare Limited` is the current name of two companies and the old name of `Vasundhra Packaging Limited`.
5. **Mixed suffixes:** old names use both `Pvt Ltd` and `Private Limited`.
6. **No LLPINs:** the brief mentions them, but every row is a CIN. Search should accept an LLPIN format, but there's nothing to test it against.

I found no blank required fields, stray spaces or CINs whose state or year disagrees with the row.

## Stack

**Vite + React + TypeScript + Tailwind + Fuse.js**, deployed on Vercel as a static site with no backend. The CSV is bundled and parsed in the browser with Papa Parse, so swapping the data means replacing one file.

```
src/
  data/companies.csv
  lib/normalize.ts     name and CIN cleanup
  lib/search.ts        matching and ranking (all tunables at the top)
  components/          SearchBar, Filters, ResultCard, EmptyState
  App.tsx              state, synced to the URL (?q=&state=&status=)
```

## Search strategy

I tried Fuse.js 7.5.0 on your data, and its configuration matters a lot:

| Mode | `logistics manthan` | `manthan logistics` |
|---|---|---|
| Default | 0 results | 18 results |
| Token search, any word | 67 | 67 |
| **Token search, all words** | **8** | **8** |

The last mode (`useTokenSearch: true`, `tokenMatch: 'all'`) also handled `chem vasu`, `udyan helthcare` and `qulion steel`.

**Normalization** (same for data and query):
- Lowercase, turn punctuation into spaces, collapse repeated spaces.
- Drop `private/pvt/limited/ltd/llp/india`, including a half-typed suffix at the end (`priv`). If nothing is left, search the original text.

**Fuse settings:** current name weight `2`, old name `1.4`, threshold `0.35`, `ignoreLocation: true`.

**CINs are handled separately.** Strip spaces and hyphens, then match exactly, by prefix or by fragment. If that fails on a near-complete CIN, offer a one or two character "did you mean". Loose fuzzy matching on CINs would surface the wrong legal entity.

**Ranking:** exact CIN, partial CIN, exact current name, exact old name, then fuzzy score. Ties go to the closer "India"/suffix match, then Active companies, then newest.

## UX and edge cases

- **Result card:** name, status badge, state, full incorporation date, CIN with a copy button, and paid-up capital (`₹4.74 Cr`).
- **Old-name matches:** a "Matched previous name: …" line, shown only when the old name is why the row appeared.
- **Filters:** a state dropdown and status chips, both combining with search.
- **Empty input:** show all companies, paged.
- **One character:** ask for more, since even `te` returns 131 matches.
- **Long input:** cap at 100 characters and defer rendering while typing.
- **No matches:** if filters are hiding results, say how many and offer to clear them. Otherwise suggest checking the spelling, using fewer words or trying the CIN.

If this looks right, I'll build it next with these defaults. The one product call to check is ranking **Active companies first** among ties. A lawyer checking an old entity might prefer no status bias.

## User:

> 12/24/2026 16:46:49

The plan and search strategy look great—go ahead and build it.

A few quick calls before you write the code:
1. Tie-breaker: Keep Active companies ranked first on ties (most users want the live entity first), but keep Amalgamated / Strike Off / Under Liquidation clearly visible right below with distinct, high-contrast status badges so lawyers checking old entities don't miss them.
2. Disambiguation: Since name, state, and status can match across 8 groups, make the full incorporation date, paid-up capital (formatted cleanly in ₹ Lakh/Cr), and CIN easy to scan side-by-side on each card.
3. UX polish: Make sure the "Matched previous name" callout is super clear, add keyboard support (Esc to clear, `/` to focus search), and keep the mobile layout crisp with no horizontal overflow.
4. Verification: After building, please run a quick build check (`npm run build`) and test those tricky queries (`logistics manthan`, `udyan helthcare`, `qulion steel`, an old name, a partial CIN, and a zero-match query with filters active) so we catch any bugs early.

## Assistant:

> 12/24/2026 16:49:37 · Claude

I'll build it in stages: search logic and tests first, then the UI, then a build and a real-browser check.

> Used 7 tools

All 14 search tests pass. Now the interface.

> Used tool

The build is clean. Now I'll drive the built app in a real browser at desktop and phone widths.

> Used tool

Nothing overflows at 1280, 375 or 320 px. The one console error is a 404, probably the missing favicon. Now a visual check of the screenshots.

> Used 8 tools

I built the app. `npm run build` passes, all 14 search tests pass, and I checked it in Chrome at 1280, 375 and 320 px wide with no horizontal overflow. Open `company-search-preview.html` to try it; `company-search.zip` has the source and a README.

| Query | Result |
|---|---|
| `logistics manthan` | 7 companies, Active ones first |
| `udyan helthcare` | 5, including one that used to be called Udayan Healthcare |
| `qulion steel` | 6 Quillon Steels companies |
| `Everline Foods Pvt Ltd` (old name) | 1, with the "Matched previous name" callout |
| `U91543WB1991` (partial CIN) | 1 |
| `Everline Foods Pvt Ltd` + Kerala filter | No matches; says 1 exists without the filter and offers to clear it |

Your calls are in: Active first on ties, four status badges that differ by colour and symbol, `/` and Esc, and lined-up date, capital and CIN columns on desktop.

**Changes from the plan you approved**
- **Old names:** current and old names are now searched separately, replacing the `2` / `1.4` weights. This way the callout reliably shows which name matched, and fuzzy old-name hits rank slightly lower.
- **Mistyped CINs:** a near-complete CIN with up to two typos gets a "Did you mean" suggestion, never an automatic match.

**Worth knowing for the video call**
- **"Ties" means equally good matches.** An exact current name still outranks an Active company that only matched on an old name.
- **CINs are shown in parts** (`U 91543 WB 1991 PTC 100411`) to make twins easier to compare. Copying gives the unbroken number.
- **Branding:** the page is titled "Company Search", uses no FileSure name or logo, and says the data is fictional.

I haven't deployed it or tried it on a physical phone. To deploy, push the project to GitHub and import it in Vercel, which should detect Vite without extra settings.

## User:

> 12/24/2026 17:14:43

Quick thing I noticed while clicking around—when I hit Copy on a CIN, nothing visually changes so it’s hard to tell if it worked. Can you switch the text to "Copied!" for like a second or two after clicking?

## Assistant:

> 12/24/2026 17:15:17 · Claude

The button was already meant to show "Copied". If you saw nothing, the browser most likely blocked the clipboard, which can happen in embedded previews, and my code ignored that error silently. I'll add a fallback copy method, a clearer "Copied!", and a visible message if both fail.

> Used 2 tools

The Copy button now turns into a green **"Copied!"** for 2 seconds, then changes back to "Copy". `company-search-preview.html` and `company-search.zip` are both updated.

If the browser blocks the usual clipboard access, it now tries a second copy method. If that fails too, the button says **"Not copied"** in red, so you know to select the number by hand.

I tested all three cases in Chrome, and the tests and build still pass. If you saw the problem somewhere other than the preview file, such as on your phone, tell me which browser so I can check that case.

## User:

> 12/24/2026 17:16:37

Also, a regular user probably won’t guess what the little `/` box inside the search bar does. Can we add a hover tooltip like "Press / to search"?

## Assistant:

> 12/24/2026 17:16:59 · Claude

> Used 3 tools

Hovering over the `/` box now shows **"Press / to search"**, and clicking it puts the cursor in the search bar. Both files are updated, and the tests and build pass.

On desktop the cursor is already in the box when the page loads, so pressing `/` there would have typed a slash. It now does nothing while the box is empty, which keeps the tooltip from being misleading.

The box stays hidden on phone-width screens, since the shortcut isn't useful there.

## User:

> 12/24/2026 17:17:10

Oh, and remember that 404 console error you mentioned? Let's add a simple SVG favicon so the console is completely clean before I push to GitHub.

## Assistant:

> 12/24/2026 17:17:38 · Claude

The earlier 404 fix already added a placeholder icon. I'll make it a proper magnifying-glass SVG and check the console again the way it'll be served.

> Used 2 tools

The favicon is now a white magnifying glass on an indigo square. The production build loads with an **empty console and no failed requests**, tested from a sub-folder the way GitHub Pages serves it.

`npm run dev` will still show a few informational lines from Vite and React ("connecting", the DevTools suggestion). These aren't errors and don't appear in the production build.

Before you push:

- **Check the repo's visibility.** The project includes the CSV from FileSure. The companies are made up, but check the take-home instructions allow publishing it, or use a private repo.
- **Use the latest zip.** `company-search.zip` includes all of today's fixes. It already leaves out `node_modules` and `dist`.
- **GitHub Pages needs a build step.** Pushing the source alone won't serve the app, so publish `dist/` or use a Pages workflow. Vercel builds it for you, so it's the easier choice.

## User:

> 12/24/2026 17:24:09

One last polish idea: scrolling through the results feels a bit abrupt on mouse wheels compared to trackpads. Can we add lightweight, Apple-like smooth scrolling (e.g., Lenis or tuned CSS scroll-behavior + momentum) while making sure it still feels snappy on Mac trackpads/phones and respects prefers-reduced-motion? Also keep it easy to turn off or tweak.

## Assistant:

> 12/24/2026 17:34:43 · Claude

`scroll-behavior` in CSS only affects jumps made by code or links, not wheel input, so I'll use Lenis. I'll check how it treats trackpads before wiring it in.

> Used tool

Lenis would smooth Mac trackpads too, on top of the momentum they already have, which can feel laggy. So I'll smooth only input that looks like a notched mouse wheel and leave everything else native.

> Used tool

Page Down didn't scroll with smooth scrolling on, but did with it off. I'll isolate that before calling this done.

> Used tool

That's a real bug: after a trackpad-style scroll, Page Down stops working while Lenis is on. Reading how Lenis tracks native scrolling.

> Used 2 tools

With a slightly longer pause it works, and Lenis isn't intercepting the key. I need to know whether this is timing or a real failure, so I'll repeat both setups many times with different pauses.

> Used 3 tools

The scroll fix holds: Page Down now works at every pause. The wider check failed only because its selector predates the Copy button's screen-reader messages, so I'll update it and run it again.

> Used 2 tools

Mouse wheels now glide, using Lenis. Phones keep their native scrolling, and so does anyone with "reduce motion" turned on. Both files are updated.

- **Trackpads:** input that looks like a trackpad is left to the browser, so there's no added lag on a Mac.
- **Reduced motion:** turning the setting on takes effect immediately, without a reload.
- **Tweaking:** edit `SMOOTH_SCROLL` in `src/lib/smoothScroll.ts`. Set `enabled: false` to turn it off, or raise `lerp` to make it snappier.
- **Cost:** the JavaScript download grows by about 7 KB compressed.

Testing turned up a bug in my first version: pressing Page Down while the page was still gliding did nothing. Scroll keys and clicks now stop the glide first, and Page Down worked in every repeat run afterwards.

**Try it on real hardware before your call.** Browsers don't say whether a scroll came from a mouse or a trackpad, so the app guesses from the size of each step. I could only test that with simulated input in Chrome, not a real mouse, trackpad, Safari or Firefox.

On your Mac, check that a trackpad swipe feels the same as on any other site and that a mouse wheel glides. If either feels off, turning it off is a one-line change.

Powered by Claude Exporter (https://www.ai-chat-exporter.net)
