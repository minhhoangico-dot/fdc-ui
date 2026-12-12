---
name: design-setup
description: Prepares a product app repo for the /design pipeline, once — declares the plugins the repo needs in its own settings so every machine that opens it installs them (this plugin, which brings the Playwright MCP browser, and the impeccable companion), installs the measuring tools, checks the design system package and the browser, and creates docs/apps/<app>.md. Use when the user types /design-setup, when /design reports that something is missing, or when a new app repo is being set up for design work.
argument-hint: [app name]
---

# /design-setup: make the repo know what it needs

Goal: after this runs once and its changes are committed, anyone who opens the repo in Claude Code gets the same design tools without being told what to install. The repo declares them; the machine installs them.

The owner has chosen that setup installs what is missing without asking item by item. Do that, and say plainly afterwards what was installed and what it runs (the table at the end). Ask only what you cannot decide: the app's name when `$ARGUMENTS` is empty and `package.json` does not give a usable one.

## Steps

1. **Check, then apply.** From the repo root:
   ```bash
   node "${CLAUDE_SKILL_DIR}/scripts/setup.mjs" --app "<app name>" --system-package <package> --apply
   ```
   The brand profile names the design system package (FDC: `@fdc/ui`). The script never overwrites a value that is already set. With `--apply` it writes:
   - `.claude/settings.json`: the two plugin sources and the two plugins this repo needs (the impeccable source is pinned to the commit that was read and checked);
   - `.impeccable/config.json`: telemetry, daily update check and the edit hook off, and the brand's fonts allowed, so impeccable runs only when `/design` calls it;
   - `.gitignore`: `.playwright-mcp/` and `visual-review/`, so screenshots stay on the machine;
   - `docs/apps/<app>.md` from a template, if it does not exist (without `--app`, the one doc already in `docs/apps/` is reused);
   - `CLAUDE.md`: a short "Design" block, added once. It tells every session in the repo to use this plugin and states who wins when advice disagrees, so the rule also holds when someone calls impeccable directly instead of through `/design`.

   Then it prints what is still open under "Next".

2. **Do each "Next" item** it printed:
   - *Measuring tools*: run the install command it gives (`playwright` and `axe-core` as dev dependencies, then `npx playwright install chromium`). `shots.mjs` needs them.
   - *Chrome*: the live browser drives the installed Google Chrome. If it is missing, run the command it gives; if that needs administrator rights, tell the user to install Chrome.
   - *Plugins*: so this machine gets them now, run `claude plugin marketplace add pbakaus/impeccable#8693e5f8046858886ab24a99ab1051b2ef0797ae --scope project` and `claude plugin install impeccable@impeccable --scope project`. If either fails, tell the user to restart Claude Code in this folder: it reads `.claude/settings.json` and offers the install after the folder is trusted.
   - *Design system package*: if it is not a dependency, stop and tell the user. Do not guess an install path and do not copy components into the app.
   - *PRODUCT.md*: write it from `assets/PRODUCT.template.md`, filled from the brand profile and the app doc. It is the pinned brief impeccable reads; it states product facts and that the design system decides the look. Never overwrite an existing one.

3. **Fill the app doc's first sections** (`docs/apps/<app>.md`): who uses the app, and the list of screens found in the code (routes or page files), each with an empty states matrix. Leave business rules for the owner; do not invent them.

4. **Check the live browser.** If a tool whose name ends in `browser_navigate` is available, the Playwright MCP server from this plugin is connected. If not, say so: it starts with the plugin (Node.js 20 or later), and `/mcp` shows its state.

5. **Run the script once more without `--apply`** and report its table, then list what the user must commit: `.claude/settings.json`, `.impeccable/config.json`, `.gitignore`, `CLAUDE.md`, `docs/apps/<app>.md`, `PRODUCT.md`, and the lockfile.

## What gets installed, and what it runs

Tell the user this when setup installs something for the first time.

| Thing | Where it comes from | What it runs |
|---|---|---|
| Playwright MCP (`@playwright/mcp`, pinned in this plugin's `.mcp.json`) | npm, started by `npx` when the plugin is enabled | One Node process that drives a headless Chrome with no saved profile. It is limited to `localhost` addresses and Google Fonts; requests to any other address are blocked. An app whose pages call an API on another host shows those calls as failed: mock them for design work, or define your own `playwright` server in the app repo's `.mcp.json` with the origins you need and disable this plugin's one in `/mcp` (do not edit the plugin's copy; an update overwrites it). Screenshots go to `.playwright-mcp/`. |
| `playwright`, `axe-core` | npm, as dev dependencies of the app | Used by `shots.mjs` to measure pages; `npx playwright install chromium` downloads a browser build. |
| impeccable (optional companion) | Its GitHub repository, pinned to one commit | A skill plus hooks. Its launcher downloads a checksum-verified program from its GitHub releases on first use and can drive Chrome for its own screenshots. Setup turns its telemetry, update check and edit hook off in `.impeccable/config.json`. |

To update a pinned version, read the new version first (the plugin's README says what to look at), then change the pin in one commit.

## If something must stay out
The user can switch either piece off without breaking the pipeline: set `"impeccable@impeccable": false` in `.claude/settings.json` (`/design` then uses this plugin's own checklist), or disable the Playwright server in `/mcp` (`ui-designer` then works from `shots.mjs` screenshots).
