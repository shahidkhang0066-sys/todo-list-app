# Project memory

## Product intent & audience

- Simple to-do list web app (HTML/CSS/JS): add tasks, mark complete, delete tasks.
- Audience: general users; expected to work well on phones.

## Brand personality & voice

- Friendly, helpful tone in UI copy (e.g., friendly error messages when saves fail).

## Visual design & UX direction

- Clean, minimal card layout sized for mobile screens: light gray page background, white card, near-black text, medium gray secondary text, clean blue buttons.
- Theme is intentionally pinned to light (via theme meta/color-scheme) so browser/device dark mode cannot flip it — dark appearance previously caused unreadable contrast.
- Green checkmarks + strikethrough for completed tasks; X control per task row.
- Interactions: text field + Enter key or plus button to add; tap circle to toggle complete; "Clear completed" blue link-style bulk action appears when finished tasks exist.
- Shows counts of remaining vs. done tasks.

## Decisions, constraints & rationale

- Task persistence via Supabase (tasks table with appropriate row access rules) so tasks survive reloads/closures — chosen over localStorage for durability.
- `.env` created with standard Supabase variable names containing **placeholder values only**; real connection details must be supplied via secure env storage (never hardcode secrets in code or memory).
- App is built against those env variables; preview won't load tasks until real credentials are configured.
- Removed leftover starter files; build verified passing.
- Contrast bug root-caused to forced dark rendering, not stylesheet colors; fixed by locking light theme rather than rewriting palette.

## Open questions & assumptions

- Assume Supabase is the intended backend; confirm if user prefers local-only storage.
- `.env` placeholders need to be replaced with real Supabase project credentials before the app functions.
- Possible future needs (unconfirmed): editing tasks, task ordering/due dates, auth per user.