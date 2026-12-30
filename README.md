# The Rise & The Record – Growth. Change. Uncertainty.

An interactive corporate filing story built for the FileSure take-home assignment, tracing the statutory history of **Tarangini Packaging Private Limited** from its 2016 incorporation through nine financial years.

> **Sample Data Notice:** As noted in `filings.json`, the company and every figure in the dataset are fictional and created for this assignment.
>
> **Live Application:** [https://filesure-company-story-taupe.vercel.app/](https://filesure-company-story-taupe.vercel.app/)

---

## Table of Contents

- [1. Project Overview](#1-project-overview)
- [2. About the Company](#2-about-the-company)
- [3. Project Features (The Five Chapters)](#3-project-features-the-five-chapters)
- [4. Interactive Features](#4-interactive-features)
- [Application Screenshots](#application-screenshots)
- [5. Technology Stack](#5-technology-stack)
- [6. Project Structure](#6-project-structure)
- [7. Data Processing](#7-data-processing)
- [8. Installation and Setup](#8-installation-and-setup)
- [9. Build and Testing](#9-build-and-testing)
- [10. Important Notes](#10-important-notes)

---

## 1. Project Overview

Raw corporate filings are often difficult to read as a coherent narrative: dates can be out of order, financial figures appear in mixed units, revisions coexist with original filings, and missing years are easy to overlook.

This application transforms a raw JSON list of 19 corporate filings (`filings.json`) into a structured, five-chapter documentary experience. Every figure, summary, and audit observation is derived directly from the supplied JSON without inventing business explanations or silently altering suspicious values.

---

## 2. About the Company

**Tarangini Packaging Private Limited** is a fictional private limited company used in `filings.json`:

- **Incorporated:** 11 July 2016 (`S1001`) with initial capital of ₹1,00,000 (₹1.00 Lakh).
- **Founding Directors:** Meera Joshi and Arvind Rao.
- **Board Transition:** Arvind Rao resigned on 02 December 2020 (`S1130`) and Farah Khan joined the board on the same day (`S1131`).
- **Equity & Debt:** Allotted 15,000 shares raising ₹45,00,000 in February 2019 (`S1077`), and recorded a ₹1,20,00,000 loan facility with Sample Bank (`S1102`, `S1190`).
- **Financial Span:** Covers `FY 2016-17` (₹18.40 L revenue, −₹3.10 L loss) through `FY 2024-25` (₹1,124.60 L revenue, ₹102.30 L profit).

---

## 3. Project Features (The Five Chapters)

The application is organized into five sequential chapters:

1. **Chapter I — Opening Credits (`ChapterOpeningCredits.tsx`):** Introduces the project title (*The Rise & The Record*), company name, incorporation year (`2016`), and tagline (*"Every company has a story. Every filing leaves a trace."*), with an **Enter Chapter II: The Birth of a Company** button.
2. **Chapter II — Birth (`ChapterBirth.tsx`):** Presents the July 2016 incorporation milestone, initial capital, founding directors, first financial year (`FY 2016-17`), and an expandable source-evidence panel (`S1001`, `S1014`, `S1015`).
3. **Chapter III — Financial Journey (`ChapterFinancialJourney.tsx`):** The core financial view featuring animated oversized revenue and profit figures, a 9-year interactive SVG revenue silhouette, a Recharts `ComposedChart` comparison, and the year-level Story Lens context.
4. **Chapter IV — Records (`ChapterRecords.tsx`):** An investigative archive displaying all filing records as individual document cards, board and debt summaries, and a two-part audit log separating verified filing facts from anomalies requiring investigation.
5. **Chapter V — Final Revelation (`ChapterRevelation.tsx`):** Summarizes the company's trajectory under the heading **"GROWTH. CHANGE. UNCERTAINTY."**, closes with *"The numbers tell us what was reported. The filings help us understand what happened."*, and lets the user revisit the evidence or replay the opening credits.

---

## 4. Interactive Features

- **Financial Year Selector:** Users can select any year (`2016-17` through `2024-25`) using the Previous/Next buttons, clicking bars in the SVG revenue silhouette or Recharts chart, clicking filing cards in Chapter IV, or using the `ArrowLeft` / `ArrowRight` keyboard keys.
- **Currency Unit Toggle:** A persistent toggle in the sticky header switches all displayed monetary values between **₹ Lakhs** (default) and **₹ Crores**.
- **Interactive Charts:**
  - *Revenue Silhouette:* An interactive 9-column SVG bar silhouette where positive profit years appear in muted green, net loss years (`2016-17`, `2019-20`) in warning red, `FY 2023-24` in antique copper, and missing `FY 2020-21` as a dashed gap.
  - *Multi-Year Comparison Chart:* A Recharts `ComposedChart` pairing annual revenue bars with a net profit line, zero-baseline reference line, and custom tooltips showing filing IDs and filing dates.
- **Filing Archive Filters:** Chapter IV supports filtering records by `All`, `Accounts`, `Governance`, `Financing`, and `Flagged`, along with a checkbox to show or hide `duplicate` and `superseded` records.
- **Story Lens (`storyLens.ts`):** Connects the selected financial year to its reported revenue, profit, net margin, plain-English factual summary, filing IDs, original-vs-revised comparison (`S1166` vs. `S1171` in `FY 2021-22`), and unverified alternative unit reading (`S1239` in `FY 2023-24`).

---

## Application Screenshots

### 1. Opening Credits
Title sequence introducing *The Rise & The Record* for Tarangini Packaging Private Limited (`2016`).

![Opening Credits](docs/screenshots/01-opening-credits.png)

### 2. Birth of a Company
July 2016 incorporation details, ₹1.00 L initial capital, original directors, and FY 2016–17 baseline (`S1001`, `S1014`, `S1015`).

![Birth of a Company](docs/screenshots/02-birth.png)

### 3. Financial Journey
Interactive nine-year revenue silhouette, year selector, Story Lens context, and `S1171` vs. `S1166` revised accounts comparison.

![Financial Journey](docs/screenshots/03-financial-journey.png)

### 4. Investigative Evidence Archive (Records)
Filterable source filing cards (`S1001`–`S1266`) with duplicate (`S1081`) and chronology (`S1190`) indicators.

![Records](docs/screenshots/04-records.png)

### 5. Final Revelation
Closing summary (*"GROWTH. CHANGE. UNCERTAINTY."*) with options to revisit the filing evidence or replay the opening credits.

![Final Revelation](docs/screenshots/05-final-revelation.png)

---

## 5. Technology Stack

- **Framework & Language:** React 18, TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Charts & Icons:** Recharts, Lucide React
- **Testing:** Vitest
- **Fonts:** Newsreader (display serif), Inter (UI sans-serif), JetBrains Mono (monospace filing IDs and numerals)

---

## 6. Project Structure

```text
filesure-company-story/
├── filings.json                        # Source corporate filing dataset (19 raw records)
├── index.html                          # Entry HTML and Google Fonts links
├── package.json                        # Scripts and dependencies
├── tsconfig.json                       # TypeScript configuration
├── vite.config.ts                      # Vite + React + Tailwind configuration
└── src/
    ├── App.tsx                         # Main application shell and chapter navigation
    ├── main.tsx                        # React DOM entry point
    ├── index.css                       # Global styles, keyframes, and reduced-motion rules
    ├── types/
    │   └── filing.ts                   # TypeScript interfaces for raw and normalized filings
    ├── hooks/
    │   ├── useCountUp.ts               # Animated number transitions
    │   ├── useInViewReveal.ts          # IntersectionObserver scroll reveals + reduced-motion check
    │   └── useParallaxOffset.ts        # Lightweight desktop scroll parallax hook
    ├── utils/
    │   ├── auditAndNormalize.ts        # Core normalization, deduplication, revision & audit engine
    │   ├── formatters.ts               # Indian numbering (en-IN), Lakhs/Crores, date & % formatters
    │   ├── storyLens.ts                # Maps filings to financial years and builds Story Lens context
    │   ├── auditAndNormalize.test.ts   # Unit & edge-case tests for data processing
    │   └── storyLens.test.ts           # Unit tests for Story Lens year mapping and anomalies
    └── components/
        ├── ChapterOpeningCredits.tsx   # Chapter I: Opening title sequence
        ├── ChapterBirth.tsx            # Chapter II: 2016 incorporation story
        ├── ChapterFinancialJourney.tsx # Chapter III: Interactive financial narrative & charts
        ├── ChapterRecords.tsx          # Chapter IV: Filing archive, governance, debt & audit log
        └── ChapterRevelation.tsx       # Chapter V: Final summary & navigation actions
```

---

## 7. Data Processing

All processing runs client-side in `src/utils/auditAndNormalize.ts` and `src/utils/storyLens.ts`:

- **Unit Normalization:** Monetary figures in `Accounts` filings appear in `rupees` (`S1014`), `lakhs`, and `crores` (`S1204`). All amounts are converted to a canonical INR rupees integer before formatting into ₹ Lakhs or ₹ Crores.
- **Date Normalization:** Both `YYYY-MM-DD` and `DD/MM/YYYY` (`S1081`) date strings are validated and normalized to ISO `YYYY-MM-DD` for chronological sorting while preserving the raw string for traceability.
- **Duplicate Records (`S1081`):** `S1081` (`FY 2018-19`) appears twice with identical figures and two date formats (`"29/10/2019"` and `"2019-10-29"`). The duplicate is collapsed from active totals and marked as `duplicate` in the archive.
- **Revised Filings (`S1171` vs. `S1166`):** `FY 2021-22` has an original filing (`S1166`, ₹402.90 L revenue / ₹31.50 L profit) and a revised filing (`S1171`, ₹412.90 L revenue / ₹29.80 L profit). `S1171` is used in primary charts and summaries, while `S1166` is marked `superseded` and remains inspectable side-by-side.
- **Missing Financial Years (`FY 2020-21`):** No `Accounts` filing exists for `FY 2020-21`. The year is rendered as an explicit gap without interpolation, and YoY growth is omitted for `FY 2021-22`.
- **Unusual Records:**
  - *Loan Chronology (`S1102` vs. `S1190`):* `Loan repaid` (`S1190`, `2019-06-30`) is dated before `Loan registered` (`S1102`, `2020-01-20`) for the same ₹1.20 Cr Sample Bank loan. Both are preserved and flagged for verification.
  - *Sharp Revenue Contraction (`S1239`, `FY 2023-24`):* Reported as `8.91` `lakhs` between `₹638.00 L` (`FY 2022-23`) and `₹1,124.60 L` (`FY 2024-25`). The reported value is kept verbatim in calculations, and an unverified alternative reading (`₹8.91 Cr`) is shown separately for inspection.

---

## 8. Installation and Setup

### Prerequisites
- Node.js (v18+ recommended) and npm

### Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the Vite development server
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`) in your browser.

---

## 9. Build and Testing

The following scripts are configured in `package.json`:

```bash
# Run the Vitest unit and edge-case test suite
npm test

# Type-check with TypeScript and build the production bundle
npm run build

# Preview the production build locally
npm run preview
```

---

## 10. Important Notes

- **Fictional Dataset:** All company details, filings, and numbers come from `filings.json` and are synthetic sample data.
- **No Silent Corrections:** Suspicious or anomalous figures (such as `S1239` in `FY 2023-24` and the `S1102`/`S1190` loan dates) are never silently modified; they are displayed as filed and flagged for review.
- **Incomplete Annual Returns:** Shareholder counts are only reported in `Annual return` filings (`FY 2016-17`, `FY 2017-18`, and `FY 2022-23`); intermediate years do not have shareholder figures in the source JSON.
- **Accessibility:** Animations respect the user's `prefers-reduced-motion` setting, and there is no autoplaying audio.
