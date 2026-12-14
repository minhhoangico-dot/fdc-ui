# NumberField

A number with its unit, for measurements and results: "52,5 kg", "78 lần/phút". Built on TextField (`unit` inside the box on the right, read after the label).

- Use `lineIcon="pressure"` to put a decorative icon in the label. Keep the full label text.
- **Choose a message row for the whole FieldRow.** Desk puts messages below the input to keep it close to its label. Other appearances show messages above the input. In both cases the input describes its unit and current message through `aria-describedby`.
  - **`messageRow="reserved"` (default)** keeps room for the tallest hint, validation message, previous page error or wrapped range flag. Use this for continuous entry so a click on the next control lands even when leaving the field changes the message.
  - **`messageRow="auto"`** collapses the row when there is no message. Adding or removing a message can move subsequent controls during a click. Use this for saved values. An empty value still says "Chưa điền" unless you pass `hint=""` to suppress automatic hints. Errors and range flags still show.
  - **`readOnly`** keeps the value selectable. Focus does not show an example and leaving the field skips local validation and reformatting.

  ```tsx
  <NumberField label="Nhiệt độ" lineIcon="thermometer" unit="°C" decimals={1}
    value="36,8" readOnly messageRow="auto" />
  ```

- **Messages during entry**

  | Moment | The line shows |
  |---|---|
  | Empty, not focused | grey "Chưa điền" |
  | Focused (empty or typing) | grey "ví dụ 78" |
  | Filled and left, value normal | nothing |
  | Outside the normal range, typing or left | amber tag "Cao" or "Thấp", then "· bình thường 60–100" |
  | Its own check failed on leaving | red "!" and "Từ 30 đến 250" (or "Từ 30 trở lên", "Tối đa 250"), "Chỉ nhập số", "Chỉ số nguyên" or "Chỉ 1 số lẻ" |
  | The page's error (after "Xem lại", while still empty) | red "!" and the page's short text, as given: "Điền mạch" |

- **The tag never sits beside the box.** The box always has its column's full width, so "112 lần/phút" shows whole at every width, the box does not change width when "Cao" appears, and boxes in one column share their right edge.
- **Outside the normal range is not an error**: `normalRange` adds the word tag (StatusTag `attention`, amber, sm), so color is never the only signal and an abnormal value never looks like an input error. The reference range wraps below the tag when needed. Allow enough width for the longest value and unit.
- **Errors carry a sign**: a red circle with "!" before the words, as on FormNotice, because in the nursing-home theme red sits next to the orange brand. Screen readers hear "Lỗi:" instead.
- **Range first, then decimals**: "1,58" in a field for centimetres gets "Từ 50 đến 250", not "Chỉ số nguyên". The field's own check runs on leaving, not while typing, and its message clears as soon as the value is valid. The texts do not repeat the label or the unit: both are on screen.
- **The page's error wins** and shows in the same line, as given (no example is added: it would take a second line in a phone column). Keep it short and name the measure: "Điền mạch", "Điền tâm thu", "Điền tâm trương" (the group label says "Huyết áp"); the error summary links with the short names. **Pass an "Điền …" only while the field is empty**: once something is typed the line shows the field's own message (a pulse of 112 gets the amber "Cao · bình thường 60–100" with no red edge; 300 gets "Từ 30 đến 250" on leaving), even while the page keeps its error summary as it was until the next press. In reserved mode the row keeps the room of the page's last error, so dropping it moves nothing. A `hint` passed by the screen replaces the automatic hint; an error or a tag takes its place while they show.
- **Decimal comma or dot**: "52,5" and "52.5" both work; on leaving the field a valid entry is tidied to "52,5". `decimals` sets how many digits may follow the comma (default 0).
- `inputmode` numeric or decimal opens the number keypad on phones; no spinner, no scroll-wheel changes.

Blood pressure is two fields ("Tâm thu", "Tâm trương" under a "Huyết áp (mmHg)" group label), not "120/80" in one.
