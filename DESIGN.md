---
name: SetuDesk
description: Citizen Passbook and Public Service Register for multilingual voice, 2G SMS/IVR, offline CSC kiosks, and Block Officer oversight.
colors:
  paper-ground: "#f6f1e6"
  paper-sheet: "#fffdf8"
  paper-ledger: "#ede5d4"
  paper-slip: "#faf5e8"
  ink-carbon: "#1b365d"
  ink-muted: "#3c5477"
  rule-hairline: "#c9bea8"
  stamp-vermilion: "#b83a24"
  stamp-vermilion-hover: "#9c2f1c"
  stamp-green: "#1f6b4e"
  stamp-amber: "#9a5b13"
typography:
  display:
    fontFamily: "Bitter, Georgia, serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Bitter, Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.3
  mono:
    fontFamily: "Spline Sans Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.06em"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.stamp-vermilion}"
    textColor: "{colors.paper-sheet}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  button-primary-hover:
    backgroundColor: "{colors.stamp-vermilion-hover}"
  button-secondary:
    backgroundColor: "{colors.paper-slip}"
    textColor: "{colors.ink-carbon}"
    rounded: "{rounded.md}"
    padding: "10px 14px"
  passbook-sheet:
    backgroundColor: "{colors.paper-sheet}"
    textColor: "{colors.ink-carbon}"
    rounded: "{rounded.lg}"
    padding: "24px"
  stamp-badge:
    backgroundColor: "{colors.paper-slip}"
    textColor: "{colors.ink-carbon}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  input-field:
    backgroundColor: "{colors.paper-sheet}"
    textColor: "{colors.ink-carbon}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
---

# Design System: SetuDesk

## Overview
**Creative North Star: "The Post Passbook"**

SetuDesk organizes multilingual public-service intake, zero-paperwork eligibility checks, offline CSC synchronization, and Block Officer approvals inside the visual grammar of an Indian neighborhood post-office passbook and stamped counter register. Every screen replaces sterile white SaaS card grids and dark neon AI tropes with warm rag-stock paper, crisp carbon-blue ink ruling, and vermilion or forest-green verification stamps.

The system balances civic warmth on the entry hub with operational clarity across daily work screens. Rural citizens and CSC operators see high-contrast action slips, clear `<160-char` SMS receipts, and optional extra-large dark high-contrast kiosk mode, while officers read dense tabular audit trails and masked eligibility badges without visual noise.

**Key Characteristics:**
- Warm cream rag-paper grounds (`#f6f1e6` and `#fffdf8`) paired with a deeper ledger folio (`#ede5d4`).
- Two-page passbook spreads divided by a dashed `2px` carbon-blue spine on desktop.
- Strict semantic stamp hierarchy reserving India-Post vermilion (`#b83a24`) for primary submissions, consent gates, and critical failure controls.
- Self-hosted variable fonts (`Bitter`, `Public Sans`, `Spline Sans Mono`) with Oriya and Devanagari fallbacks.

## Colors
The palette pairs bleached-cream stationery stocks with high-contrast carbon-blue ink and semantic postal stamps.

### Primary & Semantic
- **Stamp Vermilion** (`#b83a24`, hover `#9c2f1c`): Primary submission actions, top navigation header, consent authorization slips, and active 503/offline failure switches.
- **Ink Carbon** (`#1b365d`): Primary body ink, passbook borders (`1.5px`), dashed center spine, and Officer approval controls.
- **Stamp Green** (`#1f6b4e`): Verified state registry flags, resolved cases, and online operational status.
- **Stamp Amber** (`#9a5b13`): Pending consent or awaiting officer sign-off indicators.

### Neutral Stocks & Rules
- **Paper Ground** (`#f6f1e6`): Root canvas background across all pages.
- **Paper Sheet** (`#fffdf8`): Primary left-page ledger surface and form inputs.
- **Paper Ledger** (`#ede5d4`): Secondary right-page folio and footer strip.
- **Paper Slip** (`#faf5e8`): Interactive preset rows, secondary buttons, and empty-state frames.
- **Ink Muted** (`#3c5477`): Secondary descriptions and metadata labels tinted directly from carbon blue (never neutral gray).
- **Rule Hairline** (`#c9bea8`): Horizontal tabular dividers between ledger entries and safeguards.

### Named Rules
**The Tinted Ink Rule.** Secondary prose and metadata on cream stocks must stay tinted from Ink Carbon (`#3c5477`) so contrast remains above 4.5:1 without introducing cold gray.
**The Vermilion Reservation Rule.** Stamp Vermilion (`#b83a24`) is reserved for the header band, primary CTAs, DPDP consent slips, and active failure states—never decorative backgrounds.

## Typography
**Display / Body / Mono Fonts:** `Bitter` (variable slab serif) for passbook headings and summary numerals, `Public Sans` (variable humanist sans with Noto Oriya/Devanagari fallback) for all UI controls and body prose, and `Spline Sans Mono` for ticket IDs, UUID keys, SMS digests, and stamp badges.

### Hierarchy
- **Display** (`Bitter`, weight `700`, `2.25rem` desktop / `1.5rem` mobile, line-height `1.12`, tracking `-0.02em`): Primary passbook spread heading and page titles.
- **Headline** (`Bitter`, weight `700`, `1.25rem`, line-height `1.2`, tracking `-0.01em`): Right-page ledger titles and safeguard section headers.
- **Body** (`Public Sans`, weight `400–600`, `0.875rem–1rem`, line-height `1.55–1.6`, max measure `62ch`): Citizen grievances, consent prompts, and status copy.
- **Label / Mono** (`Spline Sans Mono`, weight `600`, `0.75rem`, uppercase tracking `0.06em`, `font-variant-numeric: tabular-nums`): Ticket IDs (`SD-2026-1001`), `<160-char` SMS counters, and status stamps.

## Layout
All routes sit inside a centered container (`max-width: 64rem` / `1024px`) with `16px` (`px-4`) mobile and `24px` (`px-6`) desktop gutters. Citizen flows (`/`, `/citizen`, `/assisted`) use a calm, single-column focus (`max-w-2xl` on home, `max-w-xl` on citizen/kiosk desks) with progressive step-by-step disclosure. The Officer Admin portal (`/officer`) uses a 12-column two-page split (`lg:grid-cols-12`) separated by a `2px dashed` carbon-blue spine (`border-b-2` on mobile, `lg:border-r-2` on desktop) and collapsible audit/drill panels.

## Elevation & Depth
Surfaces remain flat and paper-authentic, relying on tonal contrast between Paper Ground (`#f6f1e6`), Paper Sheet (`#fffdf8`), and Paper Ledger (`#ede5d4`) plus crisp `1.5px` Ink Carbon framing.

### Shadow Vocabulary
- **Sheet Lift** (`0 3px 10px rgba(27, 54, 93, 0.07)`): Subtle paper elevation applied solely to `.passbook-sheet` containers; no hard offset shadows or colored glow halos.

## Shapes
Containers use restrained postal-stationery radii: `4px` (`rounded`) for inputs, stamps, and inline action chips; `6px` (`rounded-md`) for primary buttons and navigation tabs; and `8px` (`rounded-lg`) for outer passbook sheets. Tear-off DPDP consent slips use `2px dashed` borders (`#b83a24`).

## Components
- **Top Navigation (`TopNav`):** Citizen routes use a vermilion header (`#b83a24`) with only citizen links (`Home`, `File Grievance`, `CSC Kiosk`); the Officer Admin portal (`/officer`) switches to a deep Ink Carbon header (`#1b365d`) with a `← Citizen Site` return link, keeping citizen and admin roles visually separate.
- **Primary Button (`button-primary`):** Solid Stamp Vermilion (`#b83a24`), `6px` radius, `10px 16px` padding, bold cream label, darkening to `#9c2f1c` on hover and `50%` opacity when disabled.
- **Secondary Button (`button-secondary`):** Paper Slip (`#faf5e8`) or Paper Sheet (`#fffdf8`) with `1.5px` Ink Carbon border, shifting to Paper Ledger (`#ede5d4`) on hover.
- **Passbook Stamp Badge (`passbook-stamp`):** Monospace uppercase badge with `1.5px` semantic border (`#9a5b13` consent pending, `#b83a24` 503 verification, `#1b365d` officer review, `#1f6b4e` approved/resolved, `#9f1239` consent withdrawn).
- **Inputs & Ruled Textareas:** `1.5px` Ink Carbon border (`#1b365d`), `#b83a24` caret and `2px` focus-visible outline (`2px` offset); grievance textareas use `.ledger-ruled` horizontal guidelines.

## Do's and Don'ts
### Do:
- **Do** keep all ticket numbers, character counts, and cost metrics in `tabular-nums` (`Spline Sans Mono` or `Public Sans`).
- **Do** separate distinct workflow stages with horizontal hairline rules (`#c9bea8`) or the dashed passbook spine (`#1b365d`) instead of nesting cards inside cards.
- **Do** preserve high-contrast dark mode (`#0d1826` ground with `#f7d154` accents) exclusively for the CSC Assisted accessibility toggle.

### Don't:
- **Don't** place small uppercase eyebrow/kicker labels above page headings.
- **Don't** use neutral grays, gradient text, decorative backdrop blurs, or one-sided accent stripes (`border-l-4`) on rounded boxes.
- **Don't** expose raw PII fields in Officer views; always display masked green verification stamps.
