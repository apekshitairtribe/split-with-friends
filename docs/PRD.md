# PRD: Split with friends

**What it is:** A simple web app for splitting group trip expenses. One person creates a trip and shares the link. Anyone with the link can add friends and expenses. The app shows who owes what and the fewest payments needed to settle up. There is no login, and it is built for phones first.

## 1. Problem statement

On group trips, one person pays for the cab, another pays for dinner, and someone else books the hotel. By the end, nobody knows who owes whom. People keep track in WhatsApp messages, notes apps or their heads. Settling up turns into long calculations and awkward conversations, and the person who did the maths often ends up out of pocket. Existing apps make everyone sign up first, so half the group never joins.

## 2. Target users

Groups of 3 to 10 friends in India on a short trip (a weekend getaway, a wedding, a holiday). They share costs in rupees and pay each other back by UPI. They mostly use their phones, and they won't install an app or create an account for a one-off trip.

## 3. User personas

- **Priya, the organiser (28):** She plans the trip and pays for most of the bookings. She wants a fair, clear record so she gets paid back without having to chase anyone.
- **Rahul, the casual payer (26):** He pays for a few meals and cabs. He wants to add an expense in a few seconds, right at the table, and then forget about it.
- **Ananya, the late joiner (30):** She opens the shared link after the trip. She wants one clear line that tells her how much she owes and to whom.

## 4. User journey

1. Priya opens the app and creates a trip ("Goa, Dec 2026").
2. She adds her own name first (the app treats her as "you"), then the friends' names, and shares the trip link in the WhatsApp group.
3. When a friend opens the link for the first time, the app asks "Who are you?". They tap their name once, and that phone remembers it.
4. During the trip, whoever pays adds the expense: what it was for, who paid, the amount in ₹, and who shared it.
5. Each person sees their own balance at the top ("You owe ₹1,200") and everyone else's below.
6. At the end, the group opens "Settle up" and sees a short list like "Ananya pays Priya ₹1,200".
7. People pay each other by UPI, and the trip is settled.

## 5. Key pain points

- Keeping track by hand is slow and full of mistakes.
- Working out "who pays whom" across many expenses is hard, and the result has too many payments.
- Sign-ups and app installs stop friends from joining in.
- Money talk is awkward. A neutral, visible record makes it feel fair.
- Most of the trip happens on phones, often on a weak connection.

## 6. Success metrics

- **Speed:** A person can add an expense in under 20 seconds on a phone.
- **Accuracy:** All balances add up to ₹0, and the settle-up payments clear every balance.
- **Fewest payments:** For a group of N people, settling up never needs more than N − 1 payments.
- **Adoption (once online):** At least 70% of the people on a trip open the link, and at least 50% of trips reach "Settle up".
- **Ease:** In testing, first-time users finish the journey without help.

## 7. MVP scope

**Version 1 (this build):** Create a trip, add friends, choose "Who are you?" once per trip on each phone, add, edit and delete expenses split equally, see balances and the settle-up list. It works well on a phone. Data is saved **in this browser only**, so the link works only on the device that created the trip. This lets us test the core experience quickly.

**Version 2 (next step):** Save trips online so the shared link works on every phone.

**Not in scope:** Logins, unequal splits, multiple currencies, receipt photos, payments inside the app, notifications.

## 8. Assumptions

- Friends trust each other, so anyone with the link may edit. We don't need permissions.
- Each trip uses one currency, the rupee (₹). Amounts can include paise.
- Equal splits cover most trip expenses.
- The link is private enough for the group, because it is hard to guess.
- Version 1 users accept that the data lives on one device. People who clear their browser data will lose their trips.
- Users have a modern phone browser (Chrome or Safari).

## 9. Features

| Must-have (Version 1) | Nice-to-have (later) |
|---|---|
| Create a trip with a name | Save online so the link works for everyone (Version 2) |
| Add and remove friends | Unequal splits (by amount, share or percentage) |
| "Who are you?": pick your name once per trip, remembered on that phone (no login). The app then shows "You owe" or "You are owed" and highlights your payments | |
| Add an expense: description, payer, ₹ amount, who shares it (equal split) | Categories (food, travel, stay) and totals per category |
| Edit and delete an expense | "Mark as paid" on settle-up payments |
| Expense list, newest first | UPI payment link from a settle-up line |
| Each person's balance (owed or owes) | Export or share a summary on WhatsApp |
| Settle-up list with the fewest payments | Several trips on one device |
| Shareable trip link | Receipt photos |
| Phone-first layout with large buttons | Works offline and syncs later |
| Data kept after a page refresh (this browser) | Dark mode |
