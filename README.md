# Split with friends

A phone-first web app for splitting group trip expenses. Create a trip, add friends, add expenses (split equally, in whole rupees), and see each person's balance plus the fewest payments needed to settle up. There is no login.

## Open it

Double-click `index.html`, or open it in Chrome or Safari. There is nothing to install.

## What's where

- `index.html`: the front door. Opening it starts the app.
- `css/styles.css`: how it looks, following `design/DESIGN.md`.
- `js/money.js`: the maths for splitting, balances and settling up.
- `js/config.js`: the Supabase address and its public (publishable) key.
- `js/store.js`: saves and loads trips online.
- `js/app.js`: the screens and buttons.
- `docs/PRD.md`: what we're building and why.
- `design/`: the design system and screen pictures.
- `tests/`: test results.

## Where trips are saved

Trips are saved online in Supabase, so a shared link works on every phone. The app reaches the database only through a few database functions, and each one needs the trip's 22-character link code. Which friend you are ("Who are you?") is remembered on each phone.

The link code makes a trip impossible to guess, but it isn't real privacy. Anyone who has the link can see and change the trip, so don't put anything sensitive in it.
