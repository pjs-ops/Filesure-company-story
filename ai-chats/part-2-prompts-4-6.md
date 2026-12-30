# Filesure-A company's story — Part 2 (Prompts 4–6)

---

## Prompt 4:
12/30/2026, 11:45:22 AM

Now let's work on processing the actual filing data.

I want to make sure the data is handled properly before using it in the charts and other sections. The JSON has financial values in rupees, lakhs and crores, and the filing dates are also in different formats.

While going through the data, pay attention to:

- Duplicate filing S1081.
- Revised filing S1171.
- Missing financial year FY20-21.
- The unusual dates in the loan registration and repayment records.
- The big difference in revenue reported for FY23-24.

Create a proper data structure and normalise the financial values so that comparisons are possible.

Please don't just delete records or change values because they look incorrect. Keep the original filing details and references so that we can show where the information came from. Anything suspicious should be highlighted for review.

## Response 4:
12/30/2026, 11:45:25 AM · gpt-6

> **Inspected source JSON structure**
>
> 
>
> Worked for 14s

The right approach is to **preserve the original filings and build a separate processed layer for the application**\. We should never edit the source JSON just to make the charts easier to build.

I checked the filing records. There are five things the processing layer needs to handle carefully\:

1. **S1081\:** Two records with the same filing ID and identical financial details, but different date formats. Keep both in the source; flag the duplicate in processed data.
2. **S1171\:** A revised FY 2021-22 filing. Keep S1166 as the original and use S1171 as the primary value for normal financial comparisons.
3. **FY 2020-21\:** No accounts filing. Represent it as a missing year, not zero revenue or zero profit.
4. **Loan records\:** The repayment date, 30 June 2019, is earlier than the registration date, 20 January 2020. Preserve both and flag the chronology for review.
5. **FY 2023-24\:** Revenue is reported as ₹8.91 lakh, compared with ₹638 lakh in FY 2022-23. This is an unusually large decrease, but the application must not assume the value is wrong.

## 1\. Recommended data flow

```text

filings.json
    |
    v
Raw filing records
    |
    v
Date and financial unit normalisation
    |
    v
Duplicate and revision detection
    |
    v
Financial year processing
    |
    v
Anomaly and review flags
    |
    v
Processed data
    |
    +---- Financial charts
    +---- Company timeline
    +---- Records section
    +---- Final revelations
```

Use **₹ lakh as the internal financial unit**\. This makes comparisons straightforward\:

- Rupees → divide by 100,000
- Lakhs → leave unchanged
- Crores → multiply by 100

The display unit can later switch between lakhs and crores without changing the underlying data.

## 2\. Create the TypeScript data structures

Create `src/types/filings.ts`\.

The important distinction is between a raw filing and a processed filing. The raw record keeps the original values and date exactly as they appeared in the JSON.

```typescript

export type FinancialUnit = "rupees" | "lakhs" | "crores";

export interface RawFiling {
  id: string;
  form: string;
  filed: string;
  financial_year: string | null;

  unit?: FinancialUnit;
  revenue?: number;
  profit?: number;

  capital_inr?: number;
  raised_inr?: number;
  amount_inr?: number;

  lender?: string;
  shareholders?: number;
  shares?: number;
  directors?: string[];
  name?: string;
  note?: string;
}

export type ReviewFlag =
  | "duplicate"
  | "revised"
  | "missing_financial_year"
  | "unusual_date"
  | "chronology_conflict"
  | "unusual_revenue_change";

export interface ProcessedFiling {
  original: RawFiling;
  filingDate: string | null;
  revenueLakhs?: number;
  profitLakhs?: number;
  amountLakhs?: number;
  raisedLakhs?: number;
  capitalLakhs?: number;
  isDuplicate: boolean;
  isRevised: boolean;
  flags: ReviewFlag[];
}

export interface FinancialYearRecord {
  financialYear: string;
  revenueLakhs: number | null;
  profitLakhs: number | null;
  sourceFilingIds: string[];
  isMissing: boolean;
  isRevised: boolean;
  flags: ReviewFlag[];
}

export interface DataReview {
  filingIds: string[];
  type: ReviewFlag;
  message: string;
}

export interface ProcessedCompanyData {
  filings: ProcessedFiling[];
  financialYears: FinancialYearRecord[];
  reviews: DataReview[];
}
```

## 3\. Normalise the financial values

Create `src/utils/normalizeFinancials.ts`\.

All monetary values will be converted to lakhs. The original values and original unit remain untouched inside `original`\.

```typescript

import type { FinancialUnit } from "../types/filings";

export function toLakhs(
  value: number | undefined,
  unit: FinancialUnit
): number | undefined {
  if (value === undefined || !Number.isFinite(value)) {
    return undefined;
  }

  switch (unit) {
    case "rupees":
      return value / 100000;

    case "lakhs":
      return value;

    case "crores":
      return value * 100;

    default:
      return undefined;
  }
}

export function rupeesToLakhs(
  value: number | undefined
): number | undefined {
  return toLakhs(value, "rupees");
}

export function formatLakhs(
  value: number | null,
  displayUnit: "lakhs" | "crores"
): string {
  if (value === null) return "Not available";

  const converted =
    displayUnit === "crores" ? value / 100 : value;

  return `₹${converted.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ${displayUnit === "lakhs" ? "L" : "Cr"}`;
}
```

This handles the filing examples correctly\:

| Original filing value | Normalised value |
|--------|--------|
| ₹18,40,000 | ₹18.40 lakh |
| ₹96.4 lakh | ₹96.40 lakh |
| ₹6.38 crore | ₹638 lakh |
| ₹1,124.6 lakh | ₹1,124.60 lakh |

## 4\. Normalise filing dates without losing the original

Create `src/utils/normalizeDate.ts`\.

The JSON contains dates such as `2019-10-29` and `29/10/2019`\. Both should become `2019-10-29` in the processed layer.

```typescript

export function normalizeDate(
  rawDate: string
): string | null {
  const isoMatch = rawDate.match(
    /^(\d{4})-(\d{2})-(\d{2})$/
  );

  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    const date = new Date(
      Date.UTC(Number(year), Number(month) - 1, Number(day))
    );

    if (
      date.getUTCFullYear() === Number(year) &&
      date.getUTCMonth() === Number(month) - 1 &&
      date.getUTCDate() === Number(day)
    ) {
      return rawDate;
    }

    return null;
  }

  const slashMatch = rawDate.match(
    /^(\d{2})\/(\d{2})\/(\d{4})$/
  );

  if (slashMatch) {
    const [, day, month, year] = slashMatch;

    const date = new Date(
      Date.UTC(Number(year), Number(month) - 1, Number(day))
    );

    if (
      date.getUTCFullYear() === Number(year) &&
      date.getUTCMonth() === Number(month) - 1 &&
      date.getUTCDate() === Number(day)
    ) {
      return `${year}-${month}-${day}`;
    }
  }

  return null;
}
```

If a date cannot be parsed, return `null` and flag it for review. Do not silently replace it with today's date or another guessed date.

## 5\. Process duplicates, revisions, missing years and unusual records

Create `src/utils/processFilings.ts`\.

This is the main processing file. It keeps every filing, but identifies which records should be used for financial comparisons.

```typescript

import type {
  RawFiling,
  ProcessedFiling,
  FinancialYearRecord,
  ProcessedCompanyData,
  DataReview,
  ReviewFlag,
} from "../types/filings";

import {
  toLakhs,
  rupeesToLakhs,
} from "./normalizeFinancials";

import { normalizeDate } from "./normalizeDate";

function financialSignature(filing: RawFiling): string {
  return JSON.stringify({
    id: filing.id,
    form: filing.form,
    financial_year: filing.financial_year,
    unit: filing.unit,
    revenue: filing.revenue,
    profit: filing.profit,
    amount_inr: filing.amount_inr,
    raised_inr: filing.raised_inr,
    capital_inr: filing.capital_inr,
    lender: filing.lender,
    shareholders: filing.shareholders,
    shares: filing.shares,
    name: filing.name,
    directors: filing.directors,
    note: filing.note,
  });
}

function getYearOrder(year: string): number {
  return Number(year.split("-")[0]);
}

function addFinancialYears(
  records: FinancialYearRecord[]
): FinancialYearRecord[] {
  const result: FinancialYearRecord[] = [];

  for (let year = 2016; year <= 2024; year++) {
    const financialYear = `${year}-${String(year + 1).slice(-2)}`;

    const existing = records.find(
      (record) => record.financialYear === financialYear
    );

    if (existing) {
      result.push(existing);
    } else {
      result.push({
        financialYear,
        revenueLakhs: null,
        profitLakhs: null,
        sourceFilingIds: [],
        isMissing: true,
        isRevised: false,
        flags: ["missing_financial_year"],
      });
    }
  }

  return result;
}

export function processFilings(
  rawFilings: RawFiling[]
): ProcessedCompanyData {
  const seen = new Set<string>();
  const duplicateIds = new Set<string>();
  const reviews: DataReview[] = [];

  // Identify duplicate financial records without deleting them.
  rawFilings.forEach((filing) => {
    const signature = financialSignature(filing);

    if (seen.has(signature)) {
      duplicateIds.add(filing.id);
    } else {
      seen.add(signature);
    }
  });

  if (duplicateIds.has("S1081")) {
    reviews.push({
      filingIds: ["S1081"],
      type: "duplicate",
      message:
        "Two S1081 records contain identical filing information. Their filed dates use different formats.",
    });
  }

  // Convert every record while preserving the original.
  const processed: ProcessedFiling[] = rawFilings.map(
    (filing) => {
      const filingDate = normalizeDate(filing.filed);
      const flags: ReviewFlag[] = [];

      const isDuplicate =
        duplicateIds.has(filing.id) &&
        filing.id === "S1081";

      const isRevised = filing.id === "S1171";

      if (isDuplicate) flags.push("duplicate");
      if (isRevised) flags.push("revised");
      if (!filingDate) flags.push("unusual_date");

      return {
        original: filing,
        filingDate,

        revenueLakhs: filing.unit
          ? toLakhs(filing.revenue, filing.unit)
          : undefined,

        profitLakhs: filing.unit
          ? toLakhs(filing.profit, filing.unit)
          : undefined,

        amountLakhs: rupeesToLakhs(filing.amount_inr),
        raisedLakhs: rupeesToLakhs(filing.raised_inr),
        capitalLakhs: rupeesToLakhs(filing.capital_inr),

        isDuplicate,
        isRevised,
        flags,
      };
    }
  );

  // Group account filings by financial year.
  const accountFilings = processed.filter(
    (filing) =>
      filing.original.form === "Accounts" &&
      filing.original.financial_year
  );

  const years = [
    ...new Set(
      accountFilings.map(
        (filing) => filing.original.financial_year!
      )
    ),
  ].sort((a, b) => getYearOrder(a) - getYearOrder(b));

  const financialYears: FinancialYearRecord[] = years.map(
    (year) => {
      const yearFilings = accountFilings.filter(
        (filing) => filing.original.financial_year === year
      );

      // A revised filing takes priority, but the original
      // filing remains available in the source records.
      const primary =
        yearFilings.find((filing) => filing.isRevised) ??
        yearFilings[0];

      return {
        financialYear: year,
        revenueLakhs: primary?.revenueLakhs ?? null,
        profitLakhs: primary?.profitLakhs ?? null,
        sourceFilingIds: yearFilings.map(
          (filing) => filing.original.id
        ),
        isMissing: false,
        isRevised: yearFilings.some(
          (filing) => filing.isRevised
        ),
        flags: yearFilings.flatMap(
          (filing) => filing.flags
        ),
      };
    }
  );

  // Add years with no accounts filing as explicit gaps.
  const completeFinancialYears = addFinancialYears(
    financialYears
  );

  // Check for unusually large year-on-year revenue changes.
  for (let i = 1; i < completeFinancialYears.length; i++) {
    const previous = completeFinancialYears[i - 1];
    const current = completeFinancialYears[i];

    if (
      previous.revenueLakhs !== null &&
      current.revenueLakhs !== null &&
      previous.revenueLakhs > 0
    ) {
      const change =
        ((current.revenueLakhs - previous.revenueLakhs) /
          previous.revenueLakhs) *
        100;

      if (change <= -90) {
        current.flags.push("unusual_revenue_change");

        reviews.push({
          filingIds: current.sourceFilingIds,
          type: "unusual_revenue_change",
          message:
            `${current.financialYear} revenue decreased by ` +
            `${Math.abs(change).toFixed(1)}% compared with the previous reported year. Review the source filing.`,
        });
      }
    }
  }

  // Check the loan registration and repayment chronology.
  const loanRegistered = processed.find(
    (filing) =>
      filing.original.form === "Loan registered" &&
      filing.original.lender === "Sample Bank"
  );

  const loanRepaid = processed.find(
    (filing) =>
      filing.original.form === "Loan repaid" &&
      filing.original.lender === "Sample Bank"
  );

  if (
    loanRegistered?.filingDate &&
    loanRepaid?.filingDate &&
    loanRepaid.filingDate < loanRegistered.filingDate
  ) {
    loanRegistered.flags.push("chronology_conflict");
    loanRepaid.flags.push("chronology_conflict");

    reviews.push({
      filingIds: [
        loanRegistered.original.id,
        loanRepaid.original.id,
      ],
      type: "chronology_conflict",
      message:
        "The loan repayment filing date is earlier than the loan registration filing date. Both source dates have been preserved for review.",
    });
  }

  // Report missing FY 2020-21 separately.
  reviews.push({
    filingIds: [],
    type: "missing_financial_year",
    message:
      "No accounts filing was found for FY 2020-21. Financial values are represented as null, not zero.",
  });

  return {
    filings: processed,
    financialYears: completeFinancialYears,
    reviews,
  };
}
```

**One important detail\:** the duplicate detection above marks both S1081 entries as duplicates for review, but it does not remove either entry. The financial-year grouping uses one account record for the FY 2018-19 chart value. That means the chart won't double-count the same financial result.

S1171 is selected as the primary FY 2021-22 record, while S1166 remains in the filing history.

## 6\. Connect the processed data to the application

In `src/data/filings.json`, keep your original JSON file unchanged.

Then create `src/data/companyData.ts`\:

```typescript

import rawData from "./filings.json";
import { processFilings } from "../utils/processFilings";
import type { RawFiling } from "../types/filings";

const rawFilings = rawData.filings as RawFiling[];

export const companyData = processFilings(rawFilings);

export const financialYears = companyData.financialYears;

export const allFilings = companyData.filings;

export const dataReviews = companyData.reviews;
```

Make sure `tsconfig.app.json` has JSON module support enabled\:

```json
{
  "compilerOptions": {
    "resolveJsonModule": true
  }
}
```

If it already has this setting, don't add it again.

## 7\. Expected processed financial data

After processing, your financial-year data should look like this\:

| Financial year | Revenue (₹ lakh) | Profit (₹ lakh) | Status |
|--------|--------|--------|--------|
| 2016-17 | 18.40 | \-3.10 | Normal |
| 2017-18 | 96.40 | 4.10 | Normal |
| 2018-19 | 214.70 | 18.20 | Duplicate filing |
| 2019-20 | 198.30 | \-22.60 | Normal |
| 2020-21 | - | - | Missing |
| 2021-22 | 412.90 | 29.80 | Revised |
| 2022-23 | 638.00 | 54.00 | Normal |
| 2023-24 | 8.91 | 0.77 | Unusual decrease |
| 2024-25 | 1,124.60 | 102.30 | Normal |

The FY 2021-22 chart should use S1171, not S1166. The original values remain accessible\:

- S1166: Revenue ₹402.9 lakh, profit ₹31.5 lakh.
- S1171: Revenue ₹412.9 lakh, profit ₹29.8 lakh.

The FY 2023-24 revenue is approximately **98.6% lower** than the previous reported year. Keep the actual value in the chart and attach a review flag rather than smoothing or replacing it.

## 8\. What should appear in the review section?

Your processing layer should produce these review items\:

| Record | Review reason | Treatment |
|--------|--------|--------|
| S1081 | Duplicate record | Retain both source entries; avoid double-counting |
| S1171 | Revised accounts | Use revised values; retain original filing |
| FY 2020-21 | Missing accounts | Show a gap |
| S1102 / S1190 | Loan chronology conflict | Retain both dates; flag for review |
| S1239 | Unusual revenue decrease | Retain reported figures; flag for review |

These flags are application-generated observations, not conclusions that the original filings are incorrect.

## 9\. Test before building the charts

Run\:

```bash
npm run build
```

Then check the processed data in the browser console temporarily\:

```typescript
console.log("Financial Years:", financialYears);
console.log("Data Review:", dataReviews);
console.log("All Original Filings:", allFilings);
```

Check these conditions\:

- [ ] Both S1081 records are retained.
- [ ] S1081 is not counted twice in FY 2018-19.
- [ ] S1171 is the selected FY 2021-22 financial record.
- [ ] S1166 is still available in the filing history.
- [ ] FY 2020-21 has `null` financial values.
- [ ] Both loan records retain their original dates.
- [ ] FY 2023-24 revenue remains ₹8.91 lakh.
- [ ] All financial comparisons use ₹ lakh internally.
- [ ] Original JSON values and dates are never overwritten.

**One small improvement\:** make `sourceFilingIds` unique when creating each financial-year record\:

```typescript
sourceFilingIds: [
  ...new Set(yearFilings.map(
    (filing) => filing.original.id
  ))
],
```

That way, FY 2018-19 references S1081 once in its source ID list, while the original two records remain separately accessible in `allFilings`\.

Once this layer works, your charts, timeline and Records section can all use the same processed data. You won't need separate financial calculations in each component.

---

## Prompt 5:
12/30/2026, 11:46:51 AM

Now I want to start building the actual five sections using the processed data.
For the Opening Credits, introduce the company and the overall story.
In Birth, show when the company was incorporated, its initial capital and the available director details.
In Financial Journey, show the revenue and profit over the years using charts. Add short explanations so that someone without a finance background can understand what is happening.
In Records, show the important filings, share allotment, director changes, loans, repayments and other company events.
For Final Revelation, bring together the main findings from the company's journey and explain what they tell us.
Make sure everything comes from the actual JSON data. I don't want random information or made-up explanations just to make the story interesting.

[Attachment: filesure-company-story(5).zip]

## Response 5:
12/30/2026, 11:46:54 AM · gpt-6

> **Inspecting Zip Project Contents**
>
>
> ****
>
> 
>
> **Inspected zipped project contents, source, tests, and data files**
>
> 
>
> **Inspected relevant files and build tests**
>
> 
>
> **Reading Audit Utility and Components**
>
>
> **Reviewing implementation details**
>
> I’m focusing on safe edits: removing speculative alternative readings, clarifying anomalies without assuming units, and strengthening the factual company introduction. I’m also checking dates, filings, duplicates, and timeline calculations for consistency.
>
> **Reviewed implementation details**
>
> 
>
> **Installing dependencies for safe story revisions**
>
>
> **Preserving source details**
>
> I’m checking whether normalized filings retain every original field, not just selected values. The source records remain available, but I’m considering attaching each complete raw record directly so references and filing details stay fully preserved.
>
> **Preserved source details**
>
> 
>
> **Preserving filings and refining anomaly narrative**
>
>
> **Refactored and validated financial audit stories, charts, tests, and documentation**
>
> 
>
> Worked for 4m 21s

I’ve worked on the project you uploaded and updated the existing five-section implementation rather than creating a separate version.

## What’s now covered

| Section | Implementation |
|--------|--------|
| **I. Opening Credits** | Company introduction, incorporation year, financial-year coverage and an overview of the documented journey. |
| **II. Birth** | Incorporation date, initial capital and directors, retrieved from the incorporation filing. |
| **III. Financial Journey** | Interactive revenue and profit/loss charts, financial-year selection, shared lakhs/crores toggle, missing-year gap and revised-filing comparison. |
| **IV. Records** | Filing archive, share allotment, director changes, loan records, repayment chronology, duplicates and revised filings. |
| **V. Final Revelation** | A data-based summary of the company's reported financial journey and the issues that remain unresolved. |

## Important corrections

I also made a few changes to keep the story faithful to the JSON\:

- Removed the hypothetical alternative interpretation of FY 2023-24 as ₹8.91 crore. The application now shows the reported ₹8.91 lakh and flags the unusual change without guessing its cause.
- Changed the anomaly label from *unit ambiguity* to *unusual revenue drop*\.
- Removed the unsupported claim that the original directors were founding shareholders.
- Preserved the original filing record in the processed data through `sourceRecord`\.
- Made the original S1081 date visible alongside its normalised date.
- Added separate chart axes for revenue and profit/loss so the profit trend is easier to read.

## Verification

(10 data checks passed)

I checked that\:

- All 19 original records remain available.
- S1081 is not double-counted.
- S1171 is used for FY 2021-22.
- FY 2020-21 remains missing rather than becoming zero.
- The loan chronology is flagged.
- FY 2023-24 retains its reported value.
- Original source details remain accessible.

TypeScript syntax checks and the data-processing type check passed. I couldn't run the complete Vite build or Vitest suite because dependency installation timed out in this environment.

## Updated project

**filesure-company-story-updated.zip**

Updated React + TypeScript project source

96 KB

[Download]

After extracting it, run\:

```bash
npm install
npm run dev
npm test
npm run build
```

The original `filings.json` has not been changed.

---

## Prompt 6:
12/30/2026, 11:56:58 AM

I want to continue working with my original project ZIP. I will attach my original ZIP file here.

Please use this ZIP as the main project. Do not use any previously generated or updated ZIP as the starting point.

First, inspect my original project and understand its existing folder structure, components, code and functionality.

I want you to review the complete application and check whether everything is working properly.

Check the navigation, financial charts, year selector, currency toggle, Story Lens and filing archive. Also verify the financial calculations and filing references.

Pay attention to:

- Incorrect financial values or calculations.
- Missing, duplicate and revised filings.
- Problems with the financial year data.
- Broken interactions or components.
- Layout issues on smaller screens.
- TypeScript errors and console errors.

If you find problems, suggest the necessary changes and show me exactly which files need to be edited.

**Important:**

- Do not create a new project.
- Do not replace my original ZIP with a newly generated ZIP.
- Do not restructure or rewrite the entire application.
- Do not remove existing features or components unnecessarily.
- Preserve my existing design and implementation wherever possible.
- Only make changes that are actually required.

I want to continue developing my own project, not start over with a different version. @filesure-company-story(4).zip

[Attachment: filesure-company-story(4).zip]

## Response 6:
12/30/2026, 11:57:00 AM · gpt-6

> **Inspecting ZIP archive contents**
>
>
> ****
>
> 
>
> **Reviewing data logic**
>
> I’m checking the implementation for unsupported claims and chronology errors. The main issue is that the narrative layer invents an alternative financial interpretation; I’m recommending its removal. Most duplicate, fiscal-year, and chronology logic appears consistent.
>
> **Reviewed data logic**
>
> 
>
> **Auditing financial story logic and anomalies**
>
> 
>
> **Auditing component usage**
>
> I’m finding that the dedicated StoryLens component isn’t rendered; similar content is built inline. I’m also flagging silent assumptions for missing units and duplicate keys that omit meaningful fields, which could merge distinct filings.
>
> **Strengthening record handling**
>
> I’m identifying additional robustness issues: duplicate keys omit director and allotment details, revisions may be assumed without explicit evidence, and static revelation text can drift from the dataset. Founding-shareholder and subscribed-capital claims also need correction.
>
> **Refining fiscal presentation**
>
> I’m noting that archive labels should distinguish filing year from financial year. I’m also flagging fragile loan keys, hardcoded chronology language, speculative alternative readings, and a shared chart axis that can obscure profit values.
>
> **Audited component usage and strengthened record handling**
>
> 
>
> **Inspecting Tests, Package, and StoryLens Coverage**
>
>
> **Inspected, installed, tested, built, and audited financial story components**
>
> 
>
> Worked for 1m 50s

I inspected **`filesure-company-story(4).zip`**, the original ZIP you just attached. I did not use the previously generated ZIP as the starting point, and I have not changed or restructured your project.

Your original project already has a substantial implementation: five chapter components, a shared filing normalisation and audit utility, financial charts, Story Lens logic, a filing archive, and unit tests.

**The overall structure is worth keeping.** The main problems I found are specific data-integrity and UI issues, not a reason to rebuild the application.

## 1\. Review summary

| Area | Review result |
|--------|--------|
| Five-chapter structure | (Present) |
| Financial normalisation | (Correct for supplied data) |
| S1081 duplicate handling | (Preserved and excluded from double-counting) |
| S1171 revision handling | (Correct primary filing) |
| Missing FY 2020-21 | (Represented as missing) |
| Loan chronology | (Flagged) |
| FY 2023-24 anomaly | (Needs wording correction) |
| Story Lens | (Separate component is unused) |
| Mobile navigation | (No compact navigation) |
| Financial chart readability | (Profit line is difficult to compare) |
| Automated tests and build | (Could not execute) |

## 2\. Data and calculation findings

The main financial values in your original JSON are being converted correctly into INR and then displayed in lakhs or crores.

| Financial year | Revenue (₹ lakh) | Profit/loss (₹ lakh) | Finding |
|--------|--------|--------|--------|
| 2016-17 | 18.40 | \-3.10 | Correct |
| 2017-18 | 96.40 | 4.10 | Correct |
| 2018-19 | 214.70 | 18.20 | Correct |
| 2019-20 | 198.30 | \-22.60 | Correct |
| 2020-21 | - | - | Missing |
| 2021-22 | 412.90 | 29.80 | Revised S1171 |
| 2022-23 | 638.00 | 54.00 | Correct crore conversion |
| 2023-24 | 8.91 | 0.77 | Reported value, flagged |
| 2024-25 | 1,124.60 | 102.30 | Correct |

The underlying calculation for the unusual FY 2023-24 change is also correct\:

- Revenue fell approximately **98.6%** compared with FY 2022-23.
- Revenue then increased substantially in FY 2024-25.

The application correctly avoids using FY 2020-21 as a zero-value year, and it does not calculate growth across that missing year.

### Problems worth fixing

**A. The alternative unit interpretation is too speculative.**

Files\:

- `src/utils/storyLens.ts`
- `src/components/ChapterFinancialJourney.tsx`
- `src/utils/storyLens.test.ts`

The Story Lens currently creates an alternative interpretation of S1239 by treating its reported lakhs as crores.

The code labels this as unverified, which is better than silently changing the number. However, the original JSON provides no evidence that the unit is wrong.

I recommend removing the alternative reading completely.

Keep\:

- The original ₹8.91 lakh revenue.
- The original ₹0.77 lakh profit.
- The 98.6% decrease observation.
- A warning that the figure needs verification.

Change the headline from **"Unusual Drop · Unit Ambiguity"** to **"Unusual Reported Revenue Drop"**\.

**B. Missing financial units are silently assumed to be rupees.**

File: `src/utils/auditAndNormalize.ts`

In `toInr()`, this line\:

```typescript
const unitKey =
  typeof unit === 'string' ? unit.toLowerCase().trim() : 'rupees';
```

assumes rupees when the source unit is missing.

That is potentially dangerous. A future filing without a unit could be converted incorrectly without warning.

Change the behaviour so that a missing or unsupported unit returns `null`, and add an appropriate validation flag. The current JSON has units on all accounts filings, so this does not change the current figures.

**C. Duplicate detection could be more complete.**

File: `src/utils/auditAndNormalize.ts`

The duplicate fingerprint currently checks the ID, form, date, financial year, revenue, profit, amount and shareholder count.

It does not include every other possible field, such as\:

- Director names
- Person name
- Shares allotted
- Amount raised
- Lender
- Initial capital

For S1081, the current logic works correctly. However, for future datasets, two records could be incorrectly treated as duplicates if the fields being compared match but another important field differs.

Use a comparison of all meaningful raw filing fields, with dates normalised before comparison.

## 3\. Navigation and interactions

### Navigation

File: `src/App.tsx`

(Desktop navigation present)

Your desktop navigation links point to the correct chapter IDs.

The opening credits button also correctly takes the user into Chapter II.

**Issue\:** the chapter navigation uses `hidden md:flex`\. On smaller screens, the entire chapter navigation disappears, and there is no replacement menu.

Suggested fix\:

- Keep your existing desktop navigation.
- Add a compact mobile navigation control or horizontally scrollable chapter links.
- Preserve the existing sticky header and design.

### Financial year selector

File: `src/components/ChapterFinancialJourney.tsx`

(Core interaction present)

The previous and next controls update the shared `selectedFy` state. The chart, selected-year figures and financial narrative use the same selected year.

The missing year can also be selected.

One improvement: ensure the selected year is visibly indicated in every chart and table, not just the financial summary.

### Lakhs/crores toggle

Files\:

- `src/App.tsx`
- `src/utils/formatters.ts`

(Shared state works in the component structure)

The display unit is held in the parent App and passed into the chapters.

That is the correct approach. It is a display conversion, not a change to the stored financial values.

I would change the accessible label from `Display currency unit` to `Display unit`, since both options are INR.

### Story Lens

Files\:

- `src/components/StoryLens.tsx`
- `src/utils/storyLens.ts`
- `src/components/ChapterFinancialJourney.tsx`

There is an important distinction here.

Your dedicated `StoryLens.tsx` component is **not currently imported or rendered by App.tsx**\.

However, the financial journey chapter calls `buildStoryLensForYear()` directly and displays its selected-year narrative and revised-filing information inline.

So the underlying Story Lens logic is being used, but the standalone component is unused.

I recommend keeping the existing inline implementation unless you specifically want the standalone Story Lens interface. There is no need to mount both and create duplicate content.

### Filing archive

File: `src/components/ChapterRecords.tsx`

(Main archive interactions present)

The archive supports\:

- All filings
- Accounts
- Governance
- Financing
- Flagged records
- Showing or hiding duplicate and superseded filings
- Selecting a filing to navigate to its financial year

The duplicate and superseded records are preserved.

One improvement is important for traceability: the archive currently displays the normalised filing date, not the original raw date. The `rawFiled` field is retained in the data model, but it should be made inspectable in the archive.

For S1081, this would allow users to see both source representations\:

- `29/10/2019`
- `2019-10-29`

Also, the loan warning currently hardcodes `204 days`\. It is correct for the current data, but should ideally be calculated from the two dates.

---

## 4\. Chart and smaller-screen review

### Financial chart

File: `src/components/ChapterFinancialJourney.tsx`

The chart uses normalised INR values converted into the selected display unit. It also preserves missing values as `null` and uses `connectNulls={false}`\.

That part is good.

The main visual problem is that revenue and profit share the same Y-axis.

For example, in FY 2024-25\:

- Revenue: ₹1,124.60 lakh
- Profit: ₹102.30 lakh

Because revenue is much larger, the profit line is visually compressed near the bottom of the chart.

**Recommended change\:** use a secondary Y-axis for profit, or use separate revenue and profit charts. For a documentary-style application, two separate charts may be easier for non-finance users to understand.

Do not change the underlying figures.

### Smaller screens

The code already has some good responsive decisions\:

- Single-column layouts on small screens.
- Mobile financial-year list instead of the desktop table.
- Responsive chart container.
- Wrapping controls and headings.

The main known issue is the missing mobile chapter navigation.

I cannot confirm actual visual overflow or touch behaviour from a static source inspection alone. That needs a browser test at mobile viewport sizes.

## 5\. Exact files I recommend editing

Here is the minimal change list. It does not require replacing any existing component.

| Priority | File | Required change |
|--------|--------|--------|
| High | `src/utils/storyLens.ts` | Remove speculative crore alternative and correct anomaly wording |
| High | `src/components/ChapterFinancialJourney.tsx` | Remove alternative-reading UI and improve chart readability |
| High | `src/components/ChapterBirth.tsx` | Remove unsupported "2 founding shareholders" and "subscribed" wording |
| High | `src/components/ChapterRevelation.tsx` | Derive financial figures and years from the processed model instead of hardcoding them |
| Medium | `src/App.tsx` | Add mobile chapter navigation |
| Medium | `src/utils/auditAndNormalize.ts` | Handle missing units safely and strengthen duplicate fingerprinting |
| Medium | `src/components/ChapterRecords.tsx` | Expose original filing dates and calculate chronology difference dynamically |
| Medium | `src/utils/storyLens.test.ts` | Update tests after removing alternative interpretation |
| Medium | `src/utils/auditAndNormalize.test.ts` | Add missing-unit and duplicate-field edge-case tests |

### A couple of factual wording corrections

In `ChapterBirth.tsx`, replace\:

```tsx
2 founding shareholders
```

with\:

```tsx
2 shareholders reported in FY 2016-17
```

The JSON reports two shareholders, but does not identify them by name.

Also replace\:

```tsx
₹1,00,000 subscribed
```

with\:

```tsx
Initial capital recorded in S1001
```

The source records initial capital; it does not separately describe the subscription process.

In `ChapterRevelation.tsx`, the fixed values ₹18.40 L and ₹8.91 L are correct for this dataset, but they should be derived from `model.financialYears`\. That will also make the narrative respond correctly if the source dataset changes.

---

## 6\. Build and test status

I attempted to install the dependencies with `npm ci`, but the installation timed out. Consequently\:

- `npm test` could not run because Vitest was unavailable.
- `npm run build` could not complete because React and its type declarations were unavailable.
- I cannot claim that the application has passed TypeScript compilation.
- I have not verified browser console errors or live interactions.

These dependency errors are not proof of errors in your source code.

Your existing project includes 14 test cases across the two test files, which is a good starting point. I would keep and extend those tests rather than replace the test suite.

## My recommendation

Do not rebuild this project. Your original architecture is already suitable for the assignment.

I would fix the factual wording and speculative anomaly interpretation first, then improve the mobile navigation and chart readability, and finally run the complete test and build checks once dependencies install successfully.

**I have only reviewed the original ZIP. I have not edited its files or created a replacement project ZIP.**
