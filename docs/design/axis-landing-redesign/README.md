# Axis landing page redesign (proposal)

A standalone proposal for the tryaxis.io homepage. Not wired into the app and not deployed.

- `index.html` – the full page, self-contained (fonts from Google Fonts; posters, screenshot and icons embedded).
- `viewer.html` – shows `index.html` in a desktop frame and an iPhone frame side by side.
- `axis-desktop.png`, `axis-phone.png` – full-page screenshots.

## The idea

The current homepage matches the generic "launch page" look (black, orange glow, blurred app screenshot, feature bento). This version is built around one interaction: a tuning dial of Axis collections. Turning it (drag, scroll, arrow keys or clicking a name) retints the page, swaps the posters and updates the "Tuned to" panel.

## What is real and what is not

- Real: collection names, plans and prices (`src/lib/plans.ts`), device statuses, the Mac screenshot, the landing avatars, and posters from the `tmdb-popular` function.
- Placeholder: the one-line description per collection, and which posters appear under which collection (matched by genre by hand). In the app these would come from `useCollectionPreviews()`.
