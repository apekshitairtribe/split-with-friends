---
name: "Lime Pop"
description: "High-energy, mobile-first fintech design system for Split with friends, pairing electric lime hero surfaces with deep violet actions."
---

## Overview

Lime Pop is built for **Split with friends**, a mobile-first group trip expense splitter for friends in India. The interface feels lively, immediate, and trustworthy — combining a punchy electric lime hero surface with deep violet calls to action, crisp off-white cards, and high-legibility rupee figures.

The visual style is **High-Contrast / Modern Mobile Fintech**: generous rounded corners, large thumb-friendly tap targets (minimum 44px–56px), flat tonal layering with subtle hairline borders, and zero visual clutter.

## Colors

Every color has a single, clear job so balances and actions scan in under a second on a phone:

- **Primary (`#5B21B6`) / On-Primary (`#FFFFFF`):** Used for primary CTAs ("Add expense", "Create trip", "Mark paid"), active chips, and key text links.
- **Primary Container (`#EDE9FE`) / On-Primary Container (`#250059`):** Used for soft icon badges, selected friend pills, and active filter chips.
- **Secondary (`#C8F72B`) / On-Secondary (`#11160B`):** The signature Lime Pop surface — reserved for the Trip Home total spend hero card, positive highlight badges, and the `+` icon badge inside the primary CTA.
- **Surface (`#F7F8F4`) / On-Surface (`#111827`):** Warm off-white app canvas behind all cards.
- **Surface Container (`#FFFFFF`) / Surface Container Low (`#EFF1EA`):** Pure white for cards, list rows, and input fields; muted sage-grey (`#EFF1EA`) for secondary tiles, empty-state wells, and inactive chips.
- **On-Surface Variant (`#525866`):** Secondary metadata such as dates, "Paid by" subtitles, and per-person breakdowns.
- **Outline (`#E5E7EB`):** Crisp 1px hairline borders on cards, list dividers, and form inputs.
- **Success (`#047857`) / Success Container (`#D1FAE5`):** Strictly for positive balances ("Gets back +₹7,970") and settled confirmations.
- **Error (`#B91C1C`) / Error Container (`#FEE2E2`):** Strictly for negative balances ("Owes -₹1,530"), form validation errors, and offline/not-found error banners.

```yaml
colors:
  primary: "#5B21B6"
  on-primary: "#FFFFFF"
  primary-container: "#EDE9FE"
  on-primary-container: "#250059"
  secondary: "#C8F72B"
  on-secondary: "#11160B"
  surface: "#F7F8F4"
  on-surface: "#111827"
  surface-container: "#FFFFFF"
  surface-container-low: "#EFF1EA"
  on-surface-variant: "#525866"
  outline: "#E5E7EB"
  success: "#047857"
  on-success: "#FFFFFF"
  success-container: "#D1FAE5"
  on-success-container: "#064E3B"
  error: "#B91C1C"
  on-error: "#FFFFFF"
  error-container: "#FEE2E2"
  on-error-container: "#7F1D1D"
```

## Typography

Lime Pop pairs **Space Grotesk** for bold, geometric headlines and rupee totals with **Instrument Sans** for clean, readable UI labels and **Space Mono** for reference codes or split ratios. All currency amounts use `tabular-nums` so rupee columns align vertically.

```yaml
typography:
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Space Grotesk"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Space Grotesk"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "Space Mono"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Designed for a **390px mobile-first viewport** (max container width `430px` centered on larger screens) with `20px` horizontal page margins and a strict **4px base grid** (`8px` / `16px` / `24px` rhythm). All interactive tap targets are at least `44px` tall, with primary bottom CTAs at `56px` (`h-14`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  page-margin: 20px
  section: 24px
```

## Elevation & Depth

Hierarchy relies on **tonal surface contrast and crisp 1px `outline` hairlines** rather than heavy drop shadows. Cards sit on `surface-container` (`#FFFFFF`) over `surface` (`#F7F8F4`). Only the sticky bottom CTA bar uses a subtle ambient shadow and a soft gradient fade so scrolling content tucks cleanly underneath.

## Shapes

Generous, friendly corner roundness softens financial numbers:

- **Buttons:** Full pill (`9999px`) for primary CTAs and status chips; `16px` (`md`) for compact inline action buttons.
- **Cards:** `24px` (`lg`) for hero summary cards and grouped list containers; `16px` (`md`) for individual balance cards.
- **List Rows:** Grouped inside a `24px` (`lg`) container with `1px` `outline` dividers and `16px` internal padding.
- **Inputs:** `16px` (`md`) rounded rectangles, `52px`–`56px` tall, `surface-container` fill with `1px` `outline` border and a `2px` `primary` focus ring.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and immediate so tapping feels responsive without slowing down expense entry.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Friendly, direct, and clear — like a sharp friend keeping score on a Goa trip. Avoid banking jargon or stiff phrasing.
- **Capitalisation:** Sentence case for all headings, buttons, and labels ("Add expense", "Who paid", "Trip not found").
- **Currency & Numbers:** Always format Indian Rupees with the `₹` symbol and Indian comma grouping (`₹48,650`, `₹1,200`) with `tabular-nums`.
- **Actions & Errors:** Buttons name the exact outcome ("Create trip", "Save expense", "Try again"). Error states explain what happened in one short line and offer one clear recovery button.

## Components

The main pieces are buttons (primary, icon, and with an icon), cards (hero, action and balance cards), input fields (text, and with an icon) and lists (one-line, two-line, with a leading icon, and with a trailing action). Build them from the colours, type, spacing and shapes above.

## Screens

The screens in this folder show what each part of the app should look like: `create-trip`, `trip-home`, `add-expense`, `settle-up`, `empty` (a new trip with no expenses) and `error-states`. **They are pictures only.** Open them to see the design, but never copy their code into the app. Write the app's own code from this document.
