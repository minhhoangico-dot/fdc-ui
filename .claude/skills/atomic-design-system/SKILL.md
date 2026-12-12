---
name: atomic-design-system
description: Builds, extends, and audits UI design systems using Brad Frost's atomic design (design tokens, atoms, molecules, organisms, templates, pages) with React, TypeScript, CSS Modules and Storybook, including WCAG 2.2 accessibility, healthcare and older-adult UX, and brand profiles (FDC family-doctor clinic and nursing home in Vietnam included). Use whenever the user wants to create a design system, component library, style guide or UI kit; define or theme design tokens or brand colors; add, refactor or review a button, form field, card, header or any reusable component; review or audit an existing form, page or screen before it ships (someone else's code included); decide whether something is an atom, molecule or organism; set up Storybook; build a screen or flow from existing components; check how screens actually look in a browser (phones, themes, focus, touch targets); or make UI accessible, elderly-friendly or Vietnamese-language — even if they don't say "atomic design" or "design system".
---

# Atomic Design System

Design systems fail in two ways: they drift (every screen invents its own button) or they are built in isolation and break on real content. This skill prevents both by keeping every visual decision in tokens, every reusable piece in a leveled component library, and every component proven inside real templates and pages.

Atomic design is a **mental model, not a sequence**: think in parts (tokens → atoms → molecules → organisms) and wholes (templates → pages) at the same time, and fix problems found in a page at the lowest level that causes them.

## Pick the mode

| Situation | Mode |
|---|---|
| No system yet; user wants one (from a logo, website, brand guide, screenshots, or an existing product) | **A. Build the system** |
| A system exists; user needs a new or changed component | **B. Add or change a component** |
| A system exists; user needs a screen, page or flow | **C. Build a screen** |
| User asks whether UI/code is accessible, consistent or on-system | **D. Audit** (code) |
| UI was built or changed and must be checked as rendered: phones, themes, focus, targets, look | **E. Visual review** |

Before anything else, look for an existing system: a `DESIGN.md`, `tokens.css`/`*.tokens.json`, a `src/components/{atoms,molecules,…}` tree, or Storybook config. Extend what exists; never silently start a second system.

**Brand profiles.** If the work is for a brand that has a profile in `references/brands/` (currently `fdc.md` — FDC Bác sĩ Gia đình clinic and nursing home), read it first; it supplies colors, fonts, locale and copy rules. For any other brand, derive the profile in Mode A step 2 and offer to save it as `references/brands/<brand>.md`.

## Rules that hold in every mode

These carry the most weight; each has a reason, and the scripts check most of them.

1. **Tokens are the only source of visual values.** Components use semantic tokens (`--ns-color-bg-brand-emphasis`), never primitives (`--ns-color-blue-600`) or raw hex/px/font names. Why: one change re-themes everything, and dark/large-text modes work for free. Check: `node scripts/lint-tokens.mjs <components-dir> --forbid '<palette globs>'` (e.g. `'blue-*,gray-*'`) so a component naming a palette token fails the build.
2. **The logo color is a primitive, not automatically the button color.** Semantic tokens point at the ramp step that passes contrast: text 4.5:1, large text and UI boundaries/focus rings 3:1 (aim 7:1 body text for older audiences). Check every text role against **every surface it may sit on**, in every theme, as a matrix (`{"fg": [roles…], "bg": [surfaces…]}` in pairs.json): a hand-picked pair list misses the pair nobody thought of. Never round a ratio up (4.498 fails). `node scripts/contrast.mjs --css tokens.css --pairs pairs.json [--scope "[data-theme='dark']"]`. Generate ramps with `node scripts/ramp.mjs '#hex'`.
3. **Atoms have no outer margin; parents own spacing.** Layout primitives (Stack, Inline, Grid, Box, Container) and `gap` place things. Why: a margin assumes where a component sits, which breaks reuse.
4. **Import only from your own level or lower** (tokens < layout = atoms < molecules < organisms < templates < pages). Check: `node scripts/lint-levels.mjs <components-dir>`. A violation means something is at the wrong level.
5. **Components are presentational.** No data fetching, routing imports, global stores, analytics or business rules; pass data, handlers and link components in as props. Why: the same component must serve every product and test in isolation.
6. **Accessible by construction.** Native elements first; WAI-ARIA patterns for custom widgets; visible `:focus-visible` ring ≥ 2px with 3:1 contrast; targets ≥ 24px (staff) / ≥ 44px (public and older users); labels always visible; errors in text, not color alone; everything works by keyboard and at 200% zoom and 320px width.
7. **Every user-visible string is a prop with a default**, including aria-labels; numbers, dates, money and phones go through `Intl`. Text must wrap — no fixed heights or clipping — and be tested with the target language's longest words and hardest glyphs.
8. **Prove components in templates and pages.** Each component gets stories for default, variants, states and stress content; screens get page stories with realistic and worst-case data. Why: isolation hides the breakage real content causes.
9. **No one-offs in the core.** Domain-specific compositions (DoctorCard, MedicationRow) are *recipes* in the product until a second screen or product needs them. If you are unsure of a level, pick the lower one and move it later — consumers import from the package root, so moves are free. The same holds for written rules: one product's workflow and wording go in that product's docs, not the system's guide (`references/governance.md` §5).

## Mode A — Build the system

Copy this checklist and work through it:
```
- [ ] 1. Scope: product(s), audiences, platforms, stack, existing brand assets
- [ ] 2. Intake → brand profile (palette with roles, type, shape, density, voice)
- [ ] 3. Tokens: primitives + semantic, light/dark/large-text; contrast passes
- [ ] 4. Foundations in Storybook (Tokens/Colors, Typography, Spacing)
- [ ] 5. Layout primitives + core atoms
- [ ] 6. Molecules and organisms needed by 2–3 pilot screens
- [ ] 7. Templates + page stories for the pilot screens (real + stress data)
- [ ] 8. Fix what pages break at the lowest level; re-run checks
- [ ] 9. Docs: README/DESIGN.md usage guide, Definition of Done, changelog
```
1. **Scope.** Ask at most three questions about what is genuinely unclear (who uses it, which 2–3 screens matter first, stack). Default stack: React + TypeScript + Vite + CSS Modules + Storybook + Vitest. Record assumptions.
2. **Intake.** For a live product, run an interface inventory (`references/methodology.md` §7). For a brand: measure logo colors from the image (code, not eyeballing), read the website's CSS for its real palette and fonts, note conflicts and resolve them (brand docs > website > logo sampling). Write the result as a brand profile.
3. **Tokens.** Start from `assets/tokens.template.css`; replace the `ds` prefix; generate ramps with `ramp.mjs`; map semantic tokens to accessible steps; copy `assets/contrast-pairs.template.json` and run `contrast.mjs` for each theme until all pass. Details: `references/tokens.md`.
4. **Storybook.** Sidebar ordered Tokens → Layout → Atoms → Molecules → Organisms → Templates → Pages; a11y addon set to fail on violations; toolbar for theme and text scale. Details: `references/storybook.md`.
5–7. **Components and screens together.** Scaffold each with `node scripts/scaffold.mjs <Name> --level <level> --dir src/components --prefix <ns>`, then implement per `references/components.md`. Build the pilot templates and pages alongside the atoms, not after.
8. **Loop.** Run tests, `lint-tokens`, `lint-levels`, `contrast`, and the a11y addon; fix and repeat until clean.
9. **Docs and governance** per `references/governance.md`.

## Mode B — Add or change a component

1. **Search first.** Does an existing component, a composition of existing ones, or a variant cover it? Prefer composition over a new prop; prefer a new prop over a new component.
2. **Decide the level** with `references/level-decision.md` (token? layout? atom? molecule? organism? recipe?). State the decision and the reason in one line.
3. **Scaffold** with `scripts/scaffold.mjs`, then implement: semantic tokens only, `data-*` variants, `forwardRef`, rest props on root, strings as props, APG keyboard pattern (`references/accessibility.md`).
4. **Stories and tests:** default, every variant and state, stress (long target-language text, 320px), at least one `play` keyboard test; unit tests for props, events and ref.
5. **Validate:** tests + `lint-tokens` + `lint-levels` + a11y addon (+ `contrast` if tokens changed). Fix and re-run until clean.
6. **Record:** status tag (alpha/beta/stable), changelog entry with semver bump, deprecations with a named replacement.

## Mode C — Build a screen

1. Read the system's tokens, component index (barrel exports / Storybook) and brand profile.
2. Plan top-down before coding, by name: template → organisms → molecules → atoms. Reuse in that order. List any gaps.
3. Fill gaps by composing existing parts into a recipe in the product (rule 9). A gap that cannot be composed is a new primitive (a skeleton, a toast, a tab bar): in a product repo, never build it as a one-off. Draft a component request for the system from `assets/component-request.template.md` (name, level, props, states, a screenshot of the need), show the draft to the owner before filing it, and meanwhile use the closest existing component with a `TODO` comment at the gap that links the issue once it exists. In the system's own repo, build it through Mode B.
4. Write copy with `references/content-patterns.md` (plain language, error formula, form patterns) and the brand profile's voice.
5. Cover the eight states in `references/states-matrix.md` (default, loading, empty, error, success, disabled, long text, slow network): each one reachable by a page story or a URL, each screenshotted, the matrix written in the product's docs. Add the other variations the screen has (many items, role differences).
6. Review against the checklist below; list the components used and any proposed additions.

In Claude Code, **`/design <screen>`** runs this mode end to end: the plugin's `ui-designer` subagent builds the screen and looks at it in a live browser while it works, a companion pass critiques, hardens and polishes it (see Companion skills), then Mode E measures and `design-review` judges. `/design-setup` prepares a product repo for it once.

## Mode D — Audit

Run the scripts on the code (`lint-tokens`, `lint-levels`, `contrast` on the token file), then review by reading against: rules 1–9 above, the WCAG table and ARIA patterns in `references/accessibility.md`, and the Definition of Done in `references/governance.md`. Report findings ranked by user impact (blocks a task > causes errors > inconsistency > polish), each with the file/line, the rule, and the concrete fix. Every audit also lists the hard-coded values it found (hex colors, px sizes, font names) with the token that replaces each, even when the person asked about users and not about code: raw values are how a screen drifts off the system. For how the UI renders (phones, themes, focus, look), follow with Mode E.

## Mode E — Visual review

Code can be on-system and still look wrong or fail on a phone. Render it, measure it, then judge it — `references/visual-review.md` has the loop, severity scale, heuristics and report format.
1. Build Storybook (or start the app); review the built output. Looking at a dev server in a live browser is for building, not for this review.
2. Measure in a real browser: `node scripts/shots.mjs --storybook storybook-static --themes <every theme>` (or `--page <file|url>`). It checks sideways scroll, real touch-target size, text size, clipped text, visible focus, story and console errors, and axe, at 320/390/768/1280, and saves screenshots. No browser, no review: never guess instead.
3. Look at the screenshots and note hierarchy, nesting, emphasis, copy and calm *before* reading the measured report; then merge — measurements win on anything measurable.
4. Confirm each Blocker and High against its screenshot; score the ten heuristics; check cognitive load.
5. Report ranked by severity with evidence (`visual-review.md` §7); fix through Modes B/C; re-run until 0 Blockers.

In Claude Code the plugin's **`design-review`** subagent runs this loop read-only, which keeps the reviewer independent of whoever wrote the code; use it after Modes B and C.

## Review checklist (before calling any UI work done)

- [ ] Every element maps to an existing component or a named recipe/proposal.
- [ ] `lint-tokens`, `lint-levels` and tests pass; no raw colors, sizes or fonts.
- [ ] Contrast passes in every theme; focus visible; keyboard path works; labels visible.
- [ ] Works at 320px, 200% zoom, large-text mode, and with long target-language text — `shots.mjs` reports 0 Blockers in every theme.
- [ ] Copy follows the content rules and brand voice; one primary action per view.
- [ ] Stories exist for states and stress cases; every screen has its eight-state matrix, each state reachable and screenshotted.

## Reference index — read only what the task needs

| File | Read when |
|---|---|
| `references/methodology.md` | Explaining atomic design, running an inventory, planning the workflow, answering "why" |
| `references/level-decision.md` | Deciding where a component belongs; spotting wrong-level components |
| `references/tokens.md` | Creating/changing tokens, color ramps, themes, naming |
| `references/components.md` | Writing or reviewing component code and APIs |
| `references/storybook.md` | Setting up Storybook, writing stories and interaction tests |
| `references/accessibility.md` | Any interactive component, form, color, or audit; older-user sizing |
| `references/content-patterns.md` | UI copy, error messages, forms, dates/phones/names, healthcare flows |
| `references/governance.md` | Definition of Done, statuses, versioning, deprecation, contributions |
| `references/visual-review.md` | Mode E: render-measure-judge loop, severity, heuristics, product-screen taste, report format |
| `references/states-matrix.md` | Mode C and `/design`: the eight states every screen must show, how to make each reachable, how to screenshot them |
| `references/brands/<brand>.md` | Work for that brand (e.g. `fdc.md`) |

## Scripts and assets (Node ≥ 18, no dependencies except Playwright for `shots.mjs`; run, don't read)

| Command | Does |
|---|---|
| `node scripts/ramp.mjs '#1C75BC' [--name blue --prefix ns --css\|--json]` | OKLCH 50–950 ramp anchored on the brand hex, with contrast vs white/black per step |
| `node scripts/contrast.mjs <fg> <bg> [--min 3]` or `--css tokens.css --pairs pairs.json [--scope sel] [--media query] [--layer spec]…` | WCAG contrast; exit 1 on failure |
| `node scripts/lint-tokens.mjs <dir> [--strict] [--forbid 'globs']` | Raw colors/fonts/px and atom margins in CSS; exit 1 on errors |
| `node scripts/lint-levels.mjs <dir>` | Upward imports between atomic levels; exit 1 on violations |
| `node scripts/scaffold.mjs <Name> --level <level> --dir src/components --prefix <ns>` | Component + CSS module + stories + test + index from `assets/component-template/` |
| `node scripts/shots.mjs --storybook <dir\|url> \| --page <file\|url> [--themes a,b] [--target-min 44] [--filter re] [--shots all] [--wait-until load] [--start "npm run dev"]` | Visual review in a real browser: overflow, target size, text size, clipping, focus visibility, axe; report + screenshots; exit 1 on Blockers (needs Playwright, with its Chromium or the installed Chrome; axe-core optional) |
| `assets/tokens.template.css`, `assets/contrast-pairs.template.json` | Starting token file (3 tiers, themes, preferences) and the pairs that must pass |
| `assets/vi-glyph-test.html` | Visual check of Vietnamese stacked diacritics per font and line-height |
| `assets/component-request.template.md` | The issue a product drafts when the system lacks a component (Mode C step 3) |

Script paths are relative to this skill's directory (`${CLAUDE_SKILL_DIR}` in Claude Code).

## Companion skills and precedence

**Precedence.** When sources disagree, the higher one wins:
1. the brand's design master, where one exists (FDC: the Claude Design system);
2. the brand profile (`references/brands/<brand>.md`);
3. the system's own tokens and components (FDC: fdc-ui);
4. the rules in this skill;
5. any third-party skill, plugin or model default.

A third-party skill may point out a problem. It may not change a color, font, radius, spacing step or component, add a styling framework or component kit the system is not built on (no Tailwind, no shadcn in a CSS Modules system), or bring bold art direction to a product screen: clinical and staff screens favor calm, consistent and accessible over expressive. When its advice needs something the system lacks, that is a component request (Mode C step 3), not a local override. Report advice you set aside as "overridden by the brand profile" so the owner can see it.

**Companions.**
- [`pbakaus/impeccable`](https://github.com/pbakaus/impeccable) (optional) adds taste and state coverage on product screens. When it is installed, `/design` runs its `critique`, then `harden`, then `polish` after the build, in its Operate mode, with the precedence rule as the brief. When it is not, the same three passes use this skill's own material: `visual-review.md` §4–§6, `states-matrix.md`, and the review checklist above. Its expressive commands (`bolder`, `overdrive`, `delight`, `colorize`, `animate`, `live`, `generate`) are not for product screens.
- Anthropic's official `frontend-design` skill helps on creative surfaces (a campaign page, a new brand's first landing page). The same precedence applies.
- **Playwright MCP** ships with this plugin (`.mcp.json`): a live browser for looking and iterating while building. `shots.mjs` stays the measurement.

Install third-party UI skills only after reading what their scripts download, which hooks they add, and what they send off the machine; the plugin's README records what was found for the two above.
