#!/usr/bin/env node
// Prepares a product repo for the /design pipeline: checks what the pipeline needs and, with
// --apply, writes the files that declare it. Run from the repo root. No dependencies.
//   node setup.mjs [--app <name>] [--system-package @fdc/ui] [--apply] [--json]
// Writes (only with --apply, never overwriting your values):
//   .claude/settings.json        the plugin sources and the plugins this repo needs, so every
//                                machine that trusts the folder installs them
//   .impeccable/config.json      telemetry, update check and edit hook off; brand fonts allowed
//   .gitignore                   .playwright-mcp/ and visual-review/ (screenshots stay local)
//   docs/apps/<app>.md           the app's business rules and states matrices, from a template
//                                (without --app, the one doc already in docs/apps/ is reused)
//   CLAUDE.md                    a short "Design" block: use the plugin, and who wins when
//                                advice disagrees (added once, between two marker comments)
// It installs nothing itself; it prints the commands still to run under "Next".
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n'));
  process.exit(0);
}
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return undefined;
  const v = args[i + 1];
  if (!v || v.startsWith('--')) { console.error(`FAIL: --${name} needs a value.`); process.exit(2); }
  return v;
};
const apply = args.includes('--apply');
const root = process.cwd();
const assets = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const MCP_PACKAGE = '@playwright/mcp@0.0.87'; // keep in step with the plugin's .mcp.json

const readJson = (p) => { try { return JSON.parse(readFileSync(p, 'utf8')); } catch { return null; } };
const writeJson = (p, v) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, `${JSON.stringify(v, null, 2)}\n`); };
const rows = [];
const add = (item, status, note, next) => rows.push({ item, status, note, ...(next ? { next } : {}) });

const pkgPath = join(root, 'package.json');
const pkg = readJson(pkgPath);
if (!pkg) { console.error(`FAIL: no package.json in ${root}. Run this from the app repo's root.`); process.exit(2); }

// Vietnamese-safe slug: "Tiếp đón" -> "tiep-don"
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/^@[^/]+\//, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Without --app, an app doc that already exists names the app: one repo, one doc is the usual case.
const appDocs = existsSync(join(root, 'docs', 'apps')) ? readdirSync(join(root, 'docs', 'apps')).filter((n) => n.endsWith('.md')).map((n) => n.slice(0, -3)) : [];
const pkgSlug = slug(pkg.name || '') || 'app';
const reuseDoc = !opt('app') && !appDocs.includes(pkgSlug) && appDocs.length === 1 ? appDocs[0] : null;
const ambiguousDocs = !opt('app') && !appDocs.includes(pkgSlug) && appDocs.length > 1;
const appName = opt('app') || reuseDoc || pkg.name || 'app';
const appSlug = reuseDoc || slug(appName) || 'app';
const pm = existsSync(join(root, 'pnpm-lock.yaml')) ? 'pnpm' : existsSync(join(root, 'yarn.lock')) ? 'yarn' : existsSync(join(root, 'bun.lockb')) || existsSync(join(root, 'bun.lock')) ? 'bun' : 'npm';
const addDev = { npm: 'npm install -D', pnpm: 'pnpm add -D', yarn: 'yarn add -D', bun: 'bun add -d' }[pm];

// 1. Node: the Playwright MCP server needs 20 or later.
const major = Number(process.versions.node.split('.')[0]);
add('Node.js', major >= 20 ? 'ok' : 'todo', `v${process.versions.node}`, major >= 20 ? null : 'Install Node.js 20 or later (the Playwright MCP server needs it).');

// 2. Plugins this repo needs, declared in the repo so each machine installs them.
{
  const want = readJson(join(assets, 'settings.template.json'));
  const file = join(root, '.claude', 'settings.json');
  const had = existsSync(file);
  const cur = had ? readJson(file) : {};
  if (had && !cur) add('Plugins declared (.claude/settings.json)', 'todo', 'the file is not valid JSON; left untouched', 'Fix .claude/settings.json by hand, then run this again.');
  else {
    const out = { ...cur, extraKnownMarketplaces: { ...(cur.extraKnownMarketplaces || {}) }, enabledPlugins: { ...(cur.enabledPlugins || {}) } };
    const missing = [];
    for (const [k, v] of Object.entries(want.extraKnownMarketplaces)) if (!(k in out.extraKnownMarketplaces)) { out.extraKnownMarketplaces[k] = v; missing.push(`source ${k}`); }
    for (const [k, v] of Object.entries(want.enabledPlugins)) if (!(k in out.enabledPlugins)) { out.enabledPlugins[k] = v; missing.push(`plugin ${k}`); }
    const off = Object.keys(want.enabledPlugins).filter((k) => cur.enabledPlugins && cur.enabledPlugins[k] === false);
    if (!missing.length) add('Plugins declared (.claude/settings.json)', 'ok', off.length ? `declared; switched off here by choice: ${off.join(', ')}` : 'both plugin sources and both plugins are declared');
    else if (apply) { writeJson(file, out); add('Plugins declared (.claude/settings.json)', 'fixed', `added ${missing.join(', ')}`, 'Commit .claude/settings.json. Then restart Claude Code in this folder (or run /reload-plugins) so it installs them.'); }
    else add('Plugins declared (.claude/settings.json)', 'todo', `missing ${missing.join(', ')}`, 'Run again with --apply.');
  }
}

// 3. impeccable: quiet defaults, so it only runs when /design calls it.
{
  const want = readJson(join(assets, 'impeccable-config.template.json'));
  const file = join(root, '.impeccable', 'config.json');
  const had = existsSync(file);
  const cur = had ? readJson(file) : {};
  if (had && !cur) add('impeccable settings (.impeccable/config.json)', 'todo', 'the file is not valid JSON; left untouched', 'Fix it by hand, then run this again.');
  else {
    const out = { ...cur };
    const changed = [];
    for (const k of ['telemetry', 'updateCheck']) if (!(k in out)) { out[k] = want[k]; changed.push(`${k} off`); }
    if (!out.hook || !('enabled' in out.hook)) { out.hook = { ...(out.hook || {}), enabled: false }; changed.push('edit hook off'); }
    out.detector = { ...(out.detector || {}) };
    const have = out.detector.ignoreValues || [];
    const key = (x) => `${x.rule}|${String(x.value).toLowerCase()}`;
    const extra = want.detector.ignoreValues.filter((x) => !have.some((h) => key(h) === key(x)));
    if (extra.length) { out.detector.ignoreValues = [...have, ...extra]; changed.push('brand fonts allowed'); }
    if (!changed.length) add('impeccable settings (.impeccable/config.json)', 'ok', 'already set');
    else if (apply) { writeJson(file, out); add('impeccable settings (.impeccable/config.json)', 'fixed', changed.join(', '), 'Commit .impeccable/config.json.'); }
    else add('impeccable settings (.impeccable/config.json)', 'todo', `would set: ${changed.join(', ')}`, 'Run again with --apply.');
  }
}

// 4. Screenshots and browser output stay out of git.
{
  const file = join(root, '.gitignore');
  const cur = existsSync(file) ? readFileSync(file, 'utf8') : '';
  const lines = cur.split(/\r?\n/).map((l) => l.trim().replace(/^\//, '').replace(/\/$/, ''));
  const missing = ['.playwright-mcp/', 'visual-review/'].filter((w) => !lines.includes(w.replace(/\/$/, '')));
  if (!missing.length) add('.gitignore', 'ok', 'screenshot folders are ignored');
  else if (apply) { writeFileSync(file, `${cur}${cur && !cur.endsWith('\n') ? '\n' : ''}${missing.join('\n')}\n`); add('.gitignore', 'fixed', `added ${missing.join(', ')}`); }
  else add('.gitignore', 'todo', `missing ${missing.join(', ')}`, 'Run again with --apply.');
}

// 5. The design system package.
{
  const name = opt('system-package');
  if (!name) add('Design system package', 'skipped', 'pass --system-package <name> (the brand profile names it; FDC: @fdc/ui)');
  else {
    const declared = [pkg.dependencies, pkg.devDependencies, pkg.peerDependencies].some((d) => d && name in d);
    const installed = existsSync(join(root, 'node_modules', ...name.split('/'), 'package.json'));
    if (declared && installed) add('Design system package', 'ok', `${name} ${readJson(join(root, 'node_modules', ...name.split('/'), 'package.json'))?.version || ''}`.trim());
    else if (declared) add('Design system package', 'todo', `${name} is in package.json but not installed`, `Run ${pm} install.`);
    else add('Design system package', 'todo', `${name} is not a dependency of this app`, `Add ${name} the way your team distributes it, then run this again. /design cannot use components the app cannot import.`);
  }
}

// 6. Measuring tools for shots.mjs.
{
  const req = createRequire(join(root, 'noop.js'));
  const has = (n) => { try { req.resolve(n); return true; } catch { return false; } };
  const missing = ['playwright', 'axe-core'].filter((n) => !has(n === 'axe-core' ? 'axe-core/axe.min.js' : n));
  if (!missing.length) add('Measuring tools (playwright, axe-core)', 'ok', 'both resolve from this project', 'If shots.mjs says the browser is missing: npx playwright install chromium');
  else add('Measuring tools (playwright, axe-core)', 'todo', `missing ${missing.join(', ')}`, `${addDev} ${missing.join(' ')} && npx playwright install chromium`);
}

// 7. A browser for the live look (the Playwright MCP server drives the installed Chrome).
{
  const candidates = process.platform === 'win32'
    ? [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean).map((b) => join(b, 'Google', 'Chrome', 'Application', 'chrome.exe'))
    : process.platform === 'darwin'
      ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', join(process.env.HOME || '', 'Applications/Google Chrome.app/Contents/MacOS/Google Chrome')]
      : ['/opt/google/chrome/chrome', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable'];
  let found = candidates.find((p) => existsSync(p));
  if (!found && process.platform !== 'win32') { try { found = execFileSync('which', ['google-chrome'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { /* not on PATH */ } }
  if (found) add('Chrome for the live browser', 'ok', found);
  else add('Chrome for the live browser', 'todo', 'Google Chrome was not found', `Install Google Chrome, or run: npx -y ${MCP_PACKAGE} install-browser chrome`);
}

// 8. The app's own doc.
{
  const file = join(root, 'docs', 'apps', `${appSlug}.md`);
  if (ambiguousDocs) add('App doc (docs/apps/)', 'todo', `${appDocs.length} docs found (${appDocs.join(', ')}); none was created`, 'Run again with --app <name> to say which app this repo is.');
  else if (existsSync(file)) add(`App doc (docs/apps/${appSlug}.md)`, 'ok', 'exists; left untouched');
  else if (apply) {
    const d = new Date();
    const date = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, readFileSync(join(assets, 'app-doc.template.md'), 'utf8').replaceAll('{{APP_NAME}}', appName).replaceAll('{{DATE}}', date));
    add(`App doc (docs/apps/${appSlug}.md)`, 'fixed', 'created from the template', 'Fill in who uses the app and its screens.');
  } else add(`App doc (docs/apps/${appSlug}.md)`, 'todo', 'missing', 'Run again with --apply.');
}

// 9. The rule every session in this repo reads, whichever skill it starts from.
{
  const file = join(root, 'CLAUDE.md');
  const cur = existsSync(file) ? readFileSync(file, 'utf8') : '';
  if (cur.includes('<!-- atomic-design-system:start -->')) add('Design rules (CLAUDE.md)', 'ok', 'block present; left untouched');
  else if (ambiguousDocs) add('Design rules (CLAUDE.md)', 'todo', 'waiting for --app', null);
  else if (apply) {
    const block = readFileSync(join(assets, 'claude-md.template.md'), 'utf8').replaceAll('{{APP_SLUG}}', appSlug).replaceAll('{{SYSTEM_PACKAGE}}', opt('system-package') || 'the package the brand profile names');
    writeFileSync(file, cur ? `${cur.replace(/\s*$/, '')}\n\n${block}` : block);
    add('Design rules (CLAUDE.md)', 'fixed', cur ? 'block added at the end' : 'file created');
  } else add('Design rules (CLAUDE.md)', 'todo', 'block missing', 'Run again with --apply.');
}

// 10. The brief impeccable reads.
add('Product brief for impeccable (PRODUCT.md)', existsSync(join(root, 'PRODUCT.md')) ? 'ok' : 'todo', existsSync(join(root, 'PRODUCT.md')) ? 'exists; left untouched' : 'missing', existsSync(join(root, 'PRODUCT.md')) ? null : 'Write PRODUCT.md from assets/PRODUCT.template.md, filled from the brand profile and the app doc.');

if (args.includes('--json')) console.log(JSON.stringify({ app: appName, slug: appSlug, packageManager: pm, applied: apply, checks: rows }, null, 1));
else {
  console.log(`Design setup for "${appName}" (${apply ? 'applied' : 'check only; pass --apply to write files'})\n`);
  console.log('| Item | Status | Note |\n|---|---|---|');
  for (const r of rows) console.log(`| ${r.item} | ${r.status} | ${r.note} |`);
  const next = rows.filter((r) => r.next);
  if (next.length) { console.log('\nNext:'); for (const r of next) console.log(`- ${r.item}: ${r.next}`); }
}
