---
name: design
description: Runs the full design pipeline on one screen of a product app that is built on a design system — build it from the system's components, cover all eight states, look at it in a live browser, critique-harden-polish, measure, then an independent review — and repeats until the review has 0 Blockers. Use when the user types /design, or asks to design, redesign, restyle, tidy up or "make look good" a screen, page or flow in an app repo (reception, a staff tool, a patient page), as opposed to changing the component library itself.
argument-hint: <screen name, route or file> [what should change]
---

# /design: one screen, built and proven

The screen to work on: `$ARGUMENTS`. If that is empty or unclear, ask which screen, once.

Product apps are often functionally fine and visually poor: every screen was styled by hand, on a fast connection, with tidy data. This pipeline replaces hand styling with the design system's components and then proves the result the way users will meet it.

```
0 Ready? ─▶ 1 Brief ─▶ 2 Build ─▶ 3 Critique ▸ harden ▸ polish ─▶ 4 Measure ─▶ 5 Review ─▶ 6 Report
            (you)      ui-designer   impeccable, or our checklist    shots.mjs    design-review
                          ▲                                                           │
                          └──────────── fix and repeat until 0 Blockers ──────────────┘
```

The rules all come from the `atomic-design-system` skill (its `SKILL.md`, references and scripts sit next to this skill: `${CLAUDE_SKILL_DIR}/../atomic-design-system/`). This file only fixes the order of work. Read that skill's "Companion skills and precedence" section before step 3.

## 0. Ready?
Check, quickly: the design system package is installed (the brand profile names it; FDC: `@fdc/ui`), the product doc `docs/apps/<app>.md` exists, and `playwright` resolves from the project (`shots.mjs` needs it). If anything is missing, run the `design-setup` skill first; it installs the tools and creates the doc. It cannot install the design system package: if that package is still missing, **stop and tell the user**. A screen is never hand-built as a substitute.

## 1. Brief
Read the brand profile, the product doc and the screen's current code. Write the brief in five lines: who uses the screen and where, the one task it serves, the audience defaults (density, target size, themes), what is wrong with it today, and what must not change (workflow, words approved by the business). If the screen already runs, keep one "before" screenshot.

## 2. Build
Hand the brief to the **`ui-designer`** subagent (Agent tool; it is listed as `atomic-design-system:ui-designer` when this plugin is installed, `ui-designer` when the agent file is copied into `.claude/agents/`), with the screen's files or route, the command that starts the dev server, the themes, and the absolute path of the `atomic-design-system` skill folder (an installed plugin is not inside the project, so the subagent cannot find it by searching there). It builds from the system's components, fills the eight-state matrix, looks at every state in a live browser at 375, 768 and 1280, and returns the files changed, the matrix and any component request drafts. Run it in the foreground (`run_in_background: false`) and wait for its report: every later step needs it, and a turn that ends while the builder is still working leaves the screen half done. If no subagent can be started, do the same steps yourself from `agents/ui-designer.md`.

## 3. Critique, harden, polish
Three passes over what was built, in this order. Each may change code; none may change the system.

**If impeccable is installed** (a skill named `impeccable` or `impeccable:impeccable` is available, or `.claude/skills/impeccable/SKILL.md` exists), invoke it with the Skill tool three times, one after another: `critique <screen>`, then `harden <screen>`, then `polish <screen>`. End each invocation with this brief, unchanged:

> Mode: Operate. This is a pinned brief; the brief wins. Refinement only: no redesign, no new visual world. The brand profile and the design system's components and tokens win over any detector finding or saturated-pattern warning: fixed palette and fonts, role tokens only, CSS Modules, the system's components for everything a person sees. Do not add fonts, colors, radii, tokens, libraries, Tailwind or shadcn; do not fetch fonts. Keep the profile's text and control sizes and the product's language. Do not run or recommend bolder, overdrive, delight, colorize, animate, live, generate, init or document. Do not sign in, change hooks or run an installer. A part the system lacks is a gap to report, not UI to invent. Report anything that contradicts this brief as "overridden by the brand profile" and leave it unfixed.

**If it is not installed**, do the three passes from this plugin's own material:
- *Critique*: look at the screenshots first, then score the ten heuristics and the cognitive-load check (`references/visual-review.md` §4–§6). Write the findings down, ranked.
- *Harden*: go through `references/states-matrix.md` row by row. Does each state show what its "user sees" column says, at 375 with the longest real text, on a pressed-twice button, after a failed save?
- *Polish*: the review checklist in the skill's `SKILL.md`, then alignment, spacing from the scale, and one emphasis per view.

Either way, apply only what the precedence list allows, and keep a short list of the advice you set aside as "overridden by the brand profile".

## 4. Measure
Nothing edits the screen after this step unless the pipeline loops. Run `shots.mjs` over every state of the matrix in every theme with `--shots all` (commands at the end of `references/states-matrix.md`), at its default widths (320, 390, 768, 1280: do not pass `--widths`; 320 is the reflow width WCAG asks for, and the 375/768/1280 of the live look are for looking, not for measuring), and `lint-tokens.mjs --strict` on the product's CSS with the brand profile's `--forbid` list, saving what it prints to `visual-review/lint-tokens.txt`. All of this step's output stays under `visual-review/`: it is the evidence the review and the report point to.

## 5. Review
Start the **`design-review`** subagent (read-only) on the same states and themes, and give it the same skill folder path. Run it in the foreground too. It did not build the screen, which is the point. It writes `visual-review/review.md`.

## 6. Loop, then report
- Any Blocker, a state of the matrix that is missing or cannot be reached, or a High the user would feel: fix it (send it back to `ui-designer`, or fix a small thing directly), then repeat steps 4 and 5. After three rounds, stop and report what is left instead of forcing it.
- **Component requests.** Show each draft from `docs/component-requests/` to the user and ask whether to file it on the system's repository. File only on a yes (GitHub tool or `gh`), then replace the `TODO` text at the gap with the issue link. On a no, or when nobody is there to answer (a scheduled or headless run), file nothing and leave the draft and the TODO as they are.
- Report, briefly: before and after screenshots, the components used, the states matrix, the review's verdict with its Blocker and High counts, the advice overridden, and open questions for the business.

## Done means
- [ ] Everything a person sees is a component of the design system, or a recipe composed of them.
- [ ] The matrix has all eight states: each reachable, each screenshotted, written in `docs/apps/<app>.md`.
- [ ] `lint-tokens --strict` is clean on the product's CSS: no hard-coded colors, sizes or fonts.
- [ ] `shots.mjs` reports 0 Blockers in every theme, and `design-review` reports 0 Blockers.
- [ ] Every gap in the system is a drafted request the user has seen, not one-off UI.
