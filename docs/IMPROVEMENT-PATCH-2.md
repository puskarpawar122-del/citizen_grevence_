# Improvement Patch 2 — Frontend accessibility and responsiveness

This patch builds on the hardened backend patch and makes a focused frontend quality pass.

## Changes
- Memoized complaint filtering so unrelated React renders do not repeat the full filter operation.
- Added a labelled main-navigation landmark and `aria-current="page"` for the active section.
- Added a descriptive accessible name to the language-switch control.
- Marked the registration overlay as a modal dialog and labelled it from its heading.
- Exposed toast messages as a polite live status region for assistive technology.
- Added a reduced-motion media query and touch interaction hint.

## Verification
These are source-level changes. Run `npm.cmd install` and `npm.cmd run build` in `frontend/` on the target machine. Then test keyboard-only navigation, screen-reader announcements, Hindi/English switching, and the registration dialog in a browser. This patch does not claim WCAG conformance or replace a manual accessibility audit.
