# {{APP_NAME}}: business rules and screens

This file holds **this app's own workflow**: who does what, its record states, its lists and counts, and the exact words on its screens. The principles and component rules every app shares live in the design system's guide and are only applied here. A rule moves from this file to the guide when a second app would use it unchanged.

Created by `/design-setup` on {{DATE}}. Fill each section as screens are designed; `/design` adds one states matrix per screen.

## Who uses it
| Role | Where and on what device | What they come to do |
|---|---|---|
| | | |

## Screens
One section per screen. Copy this block.

### <Screen name>
- **Route or file:**
- **The one task:**
- **Audience and density:**
- **Components used** (by level):

#### States
| State | How to reach | What the user sees |
|---|---|---|
| default | | |
| loading | | |
| empty | | |
| error | | |
| success | | |
| disabled | | |
| long text | | |
| slow network | | |

A state that cannot happen is "n/a" with the reason. Screenshots are run output under `visual-review/` and are not committed.

## Record states
If the app has records that move through states, list them here: the state, the event that sets it, the allowed actions, and what comes next. Each state is one real event.

| State | Means (the event that sets it) | Allowed actions | Next |
|---|---|---|---|
| | | | |

## Words on the screens
The exact labels, messages and confirmations the business has approved, so nobody rewrites them by accident.

## Open component requests
Parts this app needs that the design system does not have yet. Each row links a draft in `docs/component-requests/` and, once filed, the issue.

| Component | Needed on | Stand-in used meanwhile | Draft or issue |
|---|---|---|---|
| | | | |
