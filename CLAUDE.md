# Working with me

- I'm a product manager learning to build small web apps with AI. I'm semi-technical, not a developer, so lean non-technical.
- Explain everything in plain English. Avoid jargon. If you must use a technical term, explain it in one short line.
- Ask me about the product and its users (what should happen, and for whom), not about technology.
- Make sensible technical choices yourself, and tell me in one line what you chose and why.
- Keep answers short.

# Project: Split with friends
A phone-first web app for group trips. Someone creates a trip and shares the link, and anyone with the link adds friends and expenses (split equally). The app shows each person's balance and the fewest "who pays whom" payments to settle up. There is no login. Trips are saved online in Supabase (project `split-with-friends`, Mumbai) through database functions that need the trip's link code; "who you are" stays on each phone. Full details are in docs/PRD.md.

## Folders
- `index.html`: the front door. Opening it starts the app.
- `css/`: styles (how the app looks).
- `js/`: JavaScript (how the app behaves).
- `docs/`: the PRD and other product documents.
- `design/`: screen designs and sketches.
- `tests/`: test results.

## Rules
- Keep it simple: plain HTML, CSS and JavaScript files that open in a browser, with nothing extra to install.
- Never put passwords or secret keys in any file.
- Amounts are in whole rupees, with no paise.
- All screens follow design/DESIGN.md.
