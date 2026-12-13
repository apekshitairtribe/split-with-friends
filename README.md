# Split with friends

A phone-first web app for splitting group trip expenses. Create a trip, add friends, add expenses (split equally, in whole rupees), and see each person's balance plus the fewest payments needed to settle up. There is no login.

## Open it

Double-click `index.html`, or open it in Chrome or Safari. There is nothing to install.

## What's where

- `index.html`: the front door. Opening it starts the app.
- `css/styles.css`: how it looks, following `design/DESIGN.md`.
- `js/money.js`: the maths for splitting, balances and settling up.
- `js/store.js`: where trips are saved.
- `js/app.js`: the screens and buttons.
- `docs/PRD.md`: what we're building and why.
- `design/`: the design system and screen pictures.
- `tests/`: test results.

## Version 1 limits

Trips are saved in this browser only, so a shared link opens the trip only on the device that created it. Clearing browser data deletes your trips. Version 2 will save trips online.
