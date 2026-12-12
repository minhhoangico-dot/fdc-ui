# States matrix: every screen in eight states

Read this for Mode C and for the `/design` pipeline. A screen that only works with ten tidy rows on a fast connection is not finished: people meet it while it loads, when the list is empty, when the save fails, and with a name that is 34 characters long. The matrix makes each of those a thing you can open, look at and measure.

## The eight states

| State | The user sees | Common failure |
|---|---|---|
| **default** | Realistic content in a typical amount | Only ever tested with this one |
| **loading** | The layout keeps its shape and words say what is loading ("Đang tải danh sách…"); a pressed button shows its loading label and cannot be pressed twice | A blank page, or a spinner with no words |
| **empty** | Why there is nothing ("Không tìm thấy hồ sơ nào khớp") and what to do next; the search text and filters stay | An empty table with headers and no explanation |
| **error** | What went wrong in plain words with a sign, how to fix it or retry, and everything typed is kept | Red color alone; "Đã xảy ra lỗi"; the form is cleared |
| **success** | What happened and what comes next (a code, the next step, who acts now) | A green flash that is gone before it is read |
| **disabled** | The control that cannot be used says why, next to it | A grey button with no reason; a submit button disabled because fields are empty (show the errors on press instead) |
| **long text** | The longest realistic content in the target language at phone width: it wraps, nothing is cut off, codes stay whole | A name ends in "…"; a button grows off the screen |
| **slow network** | The request is still pending after about 3 seconds: the words change to say it is taking longer, the layout stays put, typed data is kept, and there is a way to wait, retry or cancel | The loading state forever, with no words and no way out |

For Vietnamese, long text means real worst cases, with stacked tone marks: "Nguyễn Hoàng Phương Thảo Nguyên", "Khám sức khỏe tổng quát định kỳ cho người cao tuổi", a full address with ward and district.

## Rules

1. **All eight rows are filled for every screen.** A state that cannot happen on this screen is written "n/a" with the reason in one line (a read-only page has no disabled control). Never leave a row blank.
2. **Each state is reachable on demand**, by a URL that shows it without a real backend:
   - a Storybook page story (first choice): `iframe.html?id=<story-id>`;
   - a development-only query parameter read where the page gets its data: `?state=loading`;
   - a mock preset (a fixture or a mock-server handler) selected the same way.
   The switch lives in the page's data layer or fixtures, never inside a component (rule 5 of `SKILL.md`), and never reaches production (`import.meta.env.DEV` or the build tool's equivalent).
   The switch shows the named state at once and holds it: `?state=default` opens with the data in place, `?state=loading` stays loading, `?state=slow` stays on what the user sees after the first seconds of waiting. A state that depends on a timer is photographed at a random moment, and the measurement means nothing.
3. **Each state is screenshotted and measured** with `shots.mjs` at every width and in every theme (commands below). Looking in a live browser while you build is useful; the screenshots that count are the measured ones.
4. **The matrix is written down in the product's docs** (for FDC: `docs/apps/<app>.md`): the state, how to reach it, and the words the user sees. Screenshots are run output under `visual-review/` and are not committed.
5. **A state that needs a part the system lacks is a gap, not a reason to invent one.** No skeleton, empty-state or banner component yet? Use the closest existing part (a status line, a notice) and follow the contribution flow in `governance.md` §5.

## Template

```markdown
### <Screen name>: states
| State | How to reach | What the user sees |
|---|---|---|
| default | /tiep-don?state=default | 12 people waiting, the first row is next |
| loading | /tiep-don?state=loading | "Đang tải danh sách…", table keeps its height |
| empty | … | … |
| error | … | … |
| success | … | … |
| disabled | … | … |
| long text | … | … |
| slow network | … | … |
```

## Commands

```bash
# Storybook page stories: one story per state
node scripts/shots.mjs --storybook storybook-static --filter '^pages-<screen>--' \
  --themes <every theme> --shots all --out visual-review/states/<screen>

# A running app: one URL per state; --start runs the dev server for the length of the measurement
node scripts/shots.mjs --start "npm run dev" \
  --page 'http://localhost:5173/<route>?state=default' \
  --page 'http://localhost:5173/<route>?state=loading' … \
  --themes <every theme> --shots all --wait-until load --out visual-review/states/<screen>
```

Leave `--start` out when the server is already running. `--wait-until load` matters for loading and slow network: a request that is held open never reaches "network idle", and the default wait would report it as a failed navigation. A state that animates in can be given more time with `--settle <ms>` (default 250). A page that does not load (server down, wrong route, HTTP error) is a Blocker and gets no screenshot. Screenshots land in `<out>/shots/<id>--<theme>--<width>.png`; `report.md` lists what was measured.
