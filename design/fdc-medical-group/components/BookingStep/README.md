# BookingStep

Page template for one step of a booking flow: back link, progress, the question as the page heading, error summary, fields, one primary action and the hotline.

Ask one question per page; keep the title under about 60 characters. The consumer supplies the fields as children and handles `onContinue`. The hotline sits in the same place on every step (clinic number by default; pass the nursing home's for its flows).

From 768px the step is one white card (`radius-card`, `border-card`, `shadow-card`) on the page tint, and the title takes `text-heading`; on phones it fills the width (version 3). Place it inside SiteLayout, which provides the page's single `<main>` and the page tint. In a single-page flow pass `onBack` instead of `backHref`, and move focus to the new step after each change.
