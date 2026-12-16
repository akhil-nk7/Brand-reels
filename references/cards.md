# Cards (`src/reel/engine/mg.tsx`)

All render as ProRes 4444 with alpha on V4. They sit in the zone between the captions and the character (centre y 750).
Times inside props are **seconds from the card start**. `out` = when it has faded out (omit to hold to the end).
Pick the template from what the line *does*, not from its topic. Use each template at most twice per reel.

| Template | Use it when the line… | Props (defaults) | Example |
|---|---|---|---|
| **StampCard** | declares something dead, fake or rejected (hooks) | `icon` (2 letters), `title`, `subtitle`, `stamp`, `stampAt`, `out`, `stampColor` (#E40000) | Junior Developer · "ROLE REMOVED" |
| **BigWord** | names the key concept (the reveal) | `line1`, `line2`, `line2At` (0.76), `chips[]` ≤4, `chipsAt` (1.2), `out` | ARCHITECTURAL / EXECUTION |
| **Sketch** | says "plan it on paper / design first" | `boxes[{label,at}]` ≤4, `linksAt`, `note`, `noteAt`, `out` | User · API · DB · Auth |
| **ChatPrompt** | shows a prompt to an AI and judges it | `text`, `typeFrom` (0.35), `typeTo` (1.15), `verdict` "no"/"yes", `verdictAt`, `out` | "build me a project" ✕ |
| **Bubbles** | lists questions, options or objections | `badge` ("AI"), `items[{text,at}]` ≤4, `out` | 3 questions AI asks you |
| **Typed** | shows a precise instruction, log or error | `label`, `text`, `typeTo` (2.3), `ok`, `okAt`, `out` | "Build a FastAPI service…" |
| **ChipsCounters** | shows the cost of the wrong path | `chips[]` ≤6, `counters[{prefix,to,suffix,format:"inr"}]`, `countFrom`, `countTo`, `out` | tools + ⏱ −140 hrs / ₹ −5,00,000 |
| **BrandRail** | the call to action: logo + steps | `logoAt` (0.3), `steps[]` (4), `stepAt[]`, `out` | Order · Bake · Pack · Deliver |
| **Rocket** | the payoff / take-off line | `launchAt` (1.1), `flyFor` (2.3) | spaceship pilot |
| **Headline** | quotes a real news headline | `outlet`, `date`, `headline`, `source`, `highlight`, `highlightAt`, `out` | n/a |
| **MythReality** | flips a myth to the reality | `myth`, `reality`, `flipAt`, `out` | n/a |
| **Checklist** | gives steps / a checklist | `title`, `items[{text,at}]` ≤5, `out` | n/a |

Also ready: **Statement**, **FollowCard** (props in `story-parts.md`).

Rules
- Counters and numbers are **illustrative**: no number may read as a statistic. ₹ uses `"format": "inr"` (5,00,000).
- Headline needs a real, checkable source; paraphrase, never invent.
- Text sizes are fixed for 1080 wide: keep chip labels ≤ 12 characters, Bubbles items ≤ 34, Checklist items ≤ 28, StampCard stamp ≤ 14.
- Use made-up names ("Tool A", "Course B") instead of real products or companies.
- A new template is fine when no row fits: add it to `mg.tsx` and to `MG_TEMPLATES`, keep the same card style (white card / dark glass with cyan border, brand colours from `B` in brandkit.ts).
