# TextField

A labeled input or textarea for every FDC form, 48px tall with a `border-control` outline.

Always pass `label`; use `hideLabel` only where a visible heading already names the field. A regular field shows its hint and error above the input. On Desk, a FieldRow containing a NumberField aligns the inputs and puts messages below them. `error` adds a 2px `status-error-text` border, a red circle with "!" before the words (the type as a sign, not only red: in the nursing-home theme red sits next to the orange brand; hidden from screen readers) and a hidden "Lỗi:" prefix for screen readers. The red edge is drawn inside the box (a 1px border plus a 1px inset shadow), so the box keeps its height and nothing under it moves when the error comes or goes. When a field with an error has focus, the red edge stays and the focus ring is dark ink (`text-default`), 3px wide with the usual 2px gap, in both themes: a brand ring beside the red edge read as one red-orange frame in the nursing-home theme, even 3px off. Every field in error does the same (NumberField, DateInput, Select, Combobox, CodeList, RadioGroup, Checkbox), as does ErrorSummary. Use `type="tel"` (or PhoneInput) for phones, `icon` for the nursing home's icon-led fields, and `multiline` for free text. `required` shows a red asterisk. Placeholders never carry required information. Text is 18px so phones do not zoom in. The consumer owns value handling and validation.

Pass `lineIcon="thermometer"` to place a decorative LineIcon before the text inside the label. The separate `icon` prop still draws inside the input.

Placeholders use `text-placeholder` and show an example, never the label ("ví dụ 78"). Put fields side by side with **FieldRow**, so labels and inputs line up when only some fields have a hint or an error.

`unit` shows a unit inside the box on the right ("kg", "lần/phút") and is read after the label. For measurements use **NumberField**, which builds on it.

An array in `reserve` keeps space for the tallest message. TextField measures strings, `{ error }` and `{ measurement }` nodes in a hidden grid. Use `reserve="auto"` for a single message that collapses when empty. Errors replace hints in both modes. Desk shows this message below the box. For numeric inputs use the [NumberField](../NumberField/README.md) `messageRow` prop.

`after` (a tag beside the box) is deprecated since 2.4: it took the box's width, so a value could be cut off and boxes in a column stopped lining up. Put a tag in the message line instead. It still renders; it goes in 3.0.

`readOnly` (not `disabled`) shows a computed value in place, such as BMI from height and weight: a `surface-alt` fill and the light `border` edge, so it does not look like a field to type in. The text stays `text-default` because it is real data, it can still be focused and copied, and the hint says where the value comes from ("Tự tính từ chiều cao và cân nặng"). `disabled` is unchanged (grey fill, `text-disabled`) and means "not available now".

### Bounded multiline entry

Use `<TextField label="Ghi chú" multiline rows={2} growToRows={5} />` for a short editable note that can wrap.
The visible height follows the text between two and five lines, then the field scrolls internally.
It never truncates the value. Omit `growToRows` for the existing manually resizable field.
Without CSS content sizing the native `rows` and resize handle still work. Keep an explicit
width on the form column and check the longest translation at your smallest supported viewport.
