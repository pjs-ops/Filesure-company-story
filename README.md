# FileSure — The Rise & The Record

An interactive five-chapter corporate filing documentary for **Tarangini Packaging Private Limited**, built with React, TypeScript, Vite, Tailwind CSS, and Recharts.

> **Sample Data Notice:** All figures and entities in `filings.json` are fictional sample data created for the FileSure take-home assignment.

---

## Chapters & Features

1. **Chapter I — The Opening Credits:** Atmospheric obsidian title sequence with masked typography reveals and copper-line draw.
2. **Chapter II — The Birth of a Company:** July 2016 incorporation (`S1001`), initial capital (`₹1.00 L`), founding directors (`Meera Joshi`, `Arvind Rao`), and FY 2016–17 baseline.
3. **Chapter III — The Financial Journey:** Interactive 9-year revenue silhouette, animated oversized financial typography, `₹ Lakhs` / `₹ Crores` unit toggle, and Recharts `ComposedChart` comparison.
4. **Chapter IV — The Records Behind the Story:** Filterable investigative evidence archive (`S1001`–`S1266`), board & debt summary, and transparent separation of verified filing facts from anomalies requiring investigation.
5. **Chapter V — The Final Revelation:** Concise corporate summary with direct links to revisit evidence or replay opening credits.

---

## Data Normalization & Integrity Handling

All monetary figures are normalized to exact INR rupees at ingestion (`rupees` × 1, `lakhs` × 100,000, `crores` × 10,000,000) and all dates (`YYYY-MM-DD` and `DD/MM/YYYY`) are normalized to ISO `YYYY-MM-DD`:

- **Duplicate Filing (`S1081`, FY 2018–19):** Collapsed to one canonical record for financial summaries while preserving the duplicate entry in the evidence archive.
- **Revised Accounts (`S1171` vs. `S1166`, FY 2021–22):** `S1171` (`Revised`) is used in primary financial totals and charts; `S1166` remains inspectable side-by-side.
- **Missing Accounts (`FY 2020–21`):** Rendered as an explicit gap without interpolation; YoY growth is omitted across the gap.
- **Loan Chronology Discrepancy (`S1102` vs. `S1190`):** Repayment (`2019-06-30`) precedes registration (`2020-01-20`); both records are preserved and flagged for verification.
- **Sharp Contraction (`S1239`, FY 2023–24):** Reported `₹8.91 L` revenue is displayed verbatim without silent correction, with an unverified alternative-unit reading (`₹8.91 Cr`) surfaced for inspection.

---

## Local Setup & Verification

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run unit & edge-case tests (Vitest)
npm test

# Type-check and build production bundle
npm run build
```

---

## Project Structure

- `filings.json` — Source corporate filing dataset.
- `src/types/filing.ts` — Raw and normalized TypeScript domain models.
- `src/utils/auditAndNormalize.ts` — Pure normalization, deduplication, revision resolution, and audit engine.
- `src/utils/storyLens.ts` — Financial-year narrative and evidence builder.
- `src/utils/formatters.ts` — `en-IN` currency, unit, date, and percentage formatters.
- `src/hooks/` — `useInViewReveal.ts`, `useCountUp.ts`, `useParallaxOffset.ts`.
- `src/components/` — Five-chapter documentary components (`ChapterOpeningCredits`, `ChapterBirth`, `ChapterFinancialJourney`, `ChapterRecords`, `ChapterRevelation`) and supporting views.
- `src/utils/*.test.ts` — 14 unit and edge-case tests covering `filings.json`, empty/invalid inputs, missing values, duplicates, revisions, and long histories.
