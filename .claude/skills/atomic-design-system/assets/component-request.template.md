<!--
Component request: the issue a product repo drafts when the design system lacks a part
(SKILL.md Mode C step 3, references/governance.md §5). Fill every section, show the draft to
the system's owner, and file it only after they agree. Title: "Component request: <Name>".
-->

## What is needed
One or two sentences in the user's terms: who is on which screen, and what they cannot see or do today.

## Where it came up
- Product and screen: <app> › <screen> (`docs/apps/<app>.md`)
- Screenshot of the need: <path or attachment; the screen today, built with the closest existing component>
- Other screens or products that would use it: <list, or "none known yet">

## Proposal
- **Name:** <structure, not context: "Skeleton", not "CheckInLoadingRows">
- **Level:** <token | layout | atom | molecule | organism | template> — why, in one line (`references/level-decision.md`)
- **Props:**

  | Prop | Type | Default | Notes |
  |---|---|---|---|
  | | | | every user-visible string is a prop with a default |

- **States:** rest, hover, focus-visible, active, selected, disabled, read-only, invalid, loading, empty — list the ones that apply and what each looks like; say "n/a" for the rest.
- **Accessibility:** native element or ARIA pattern, keyboard path, what a screen reader hears.
- **Content:** longest realistic text it must hold (target language), what wraps, what never breaks.

## Why existing parts don't fit
Which components were tried or considered, and what each lacks. If composing them works, this is a recipe in the product, not a request.

## Meanwhile
The closest existing component the product uses until this lands, and where the `TODO` marking the gap sits (`file:line`).
