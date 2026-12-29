import type {
  CompanyStoryModel,
  DataObservation,
  FinancialYearRow,
  NormalizedFiling,
} from '../types/filing';
import { formatInrAmount, formatIsoDate, formatPercent, type DisplayUnit } from './formatters';

export interface AlternativeReading {
  unitLabel: string;
  revenueInr: number;
  profitInr: number | null;
  note: string;
}

export interface StoryLensView {
  financialYear: string;
  headline: string;
  row: FinancialYearRow;
  relatedFilings: NormalizedFiling[];
  activeAccounts: NormalizedFiling | null;
  supersededAccounts: NormalizedFiling[];
  duplicateAccounts: NormalizedFiling[];
  observations: DataObservation[];
  factualSummary: string[];
  normalizationNotes: string[];
  alternativeReading: AlternativeReading | null;
}

export function getFilingFinancialYear(filing: NormalizedFiling): string | null {
  if (filing.financialYear) return filing.financialYear;
  if (!filing.normalizedDate) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(filing.normalizedDate);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const startYear = month >= 4 ? year : year - 1;
  return `${startYear}-${String((startYear + 1) % 100).padStart(2, '0')}`;
}

export function buildStoryLensForYear(
  model: CompanyStoryModel,
  financialYear: string,
  unit: DisplayUnit
): StoryLensView | null {
  const row = model.financialYears.find((r) => r.financialYear === financialYear);
  if (!row) return null;

  const relatedFilings = model.allFilings.filter(
    (f) => getFilingFinancialYear(f) === financialYear
  );

  const activeAccounts =
    relatedFilings.find((f) => f.form === 'Accounts' && f.status === 'active') ?? null;
  const supersededAccounts = relatedFilings.filter(
    (f) => f.form === 'Accounts' && f.status === 'superseded'
  );
  const duplicateAccounts = relatedFilings.filter(
    (f) => f.form === 'Accounts' && f.status === 'duplicate'
  );

  const relatedIds = new Set(relatedFilings.map((f) => f.id));
  const observations = model.observations.filter((obs) => {
    if (obs.affectedIds.some((id) => relatedIds.has(id))) return true;
    if (obs.id === 'obs-missing-fys' && row.status === 'missing') return true;
    if (
      obs.id === 'obs-mixed-units' &&
      activeAccounts &&
      (activeAccounts.unit === 'rupees' || activeAccounts.unit === 'crores')
    ) {
      return true;
    }
    return false;
  });

  const factualSummary: string[] = [];
  const normalizationNotes: string[] = [];

  if (row.status === 'missing') {
    factualSummary.push(
      `No Accounts filing was submitted for FY ${financialYear} in the source dataset.`
    );
    normalizationNotes.push(
      'Preserved as an explicit missing-year gap in the financial series without interpolation; YoY growth is omitted for the following year.'
    );
  } else {
    const revStr = formatInrAmount(row.revenueInr, unit);
    const profStr = formatInrAmount(row.profitInr, unit);
    const marginStr = row.marginPct !== null ? ` (${formatPercent(row.marginPct)} net margin)` : '';
    factualSummary.push(
      `Reported revenue of ${revStr} and net profit of ${profStr}${marginStr} via filing ${row.filingId ?? '—'}${row.filedDate ? ` on ${formatIsoDate(row.filedDate)}` : ''}.`
    );

    if (row.yoyRevenuePct !== null && !row.hasScaleAnomaly) {
      factualSummary.push(
        `Revenue changed ${formatPercent(row.yoyRevenuePct, { signed: true })} compared to the prior financial year.`
      );
    } else if (row.yoyNote) {
      factualSummary.push(`${row.yoyNote}.`);
    }

    if (activeAccounts?.unit) {
      normalizationNotes.push(
        `Source accounts were filed in "${activeAccounts.unit}" and normalized to exact INR before converting to ${unit === 'crores' ? '₹ Crores' : '₹ Lakhs'}.`
      );
    }
  }

  // Non-accounts corporate events in this FY
  for (const f of relatedFilings) {
    if (f.form === 'Accounts' || f.status !== 'active') continue;
    if (f.form === 'Incorporation') {
      factualSummary.push(
        `Company incorporated on ${formatIsoDate(f.normalizedDate)} (${f.id}) with initial capital of ${formatInrAmount(f.capitalInr ?? null, unit)}.`
      );
    } else if (f.form === 'Annual return') {
      factualSummary.push(
        `Annual return (${f.id}) reported ${f.shareholders ?? '—'} shareholders.`
      );
    } else if (f.form === 'Share allotment') {
      factualSummary.push(
        `Allotted ${(f.shares ?? 0).toLocaleString('en-IN')} shares raising ${formatInrAmount(f.raisedInr ?? null, unit)} (${f.id}).`
      );
    } else if (f.form === 'Director joined') {
      factualSummary.push(
        `${f.personName ?? 'Director'} joined the board on ${formatIsoDate(f.normalizedDate)} (${f.id}).`
      );
    } else if (f.form === 'Director left') {
      factualSummary.push(
        `${f.personName ?? 'Director'} left the board on ${formatIsoDate(f.normalizedDate)} (${f.id}).`
      );
    } else if (f.form === 'Loan registered') {
      factualSummary.push(
        `Loan of ${formatInrAmount(f.amountInr ?? null, unit)} from ${f.lender ?? 'lender'} registered on ${formatIsoDate(f.normalizedDate)} (${f.id}).`
      );
    } else if (f.form === 'Loan repaid') {
      factualSummary.push(
        `Loan repayment of ${formatInrAmount(f.amountInr ?? null, unit)} to ${f.lender ?? 'lender'} dated ${formatIsoDate(f.normalizedDate)} (${f.id}).`
      );
    }
  }

  if (supersededAccounts.length > 0 && activeAccounts) {
    const sup = supersededAccounts[0];
    normalizationNotes.push(
      `Revised filing ${activeAccounts.id} supersedes earlier filing ${sup.id}. Primary charts and KPIs use ${activeAccounts.id}; ${sup.id} remains inspectable below.`
    );
  }

  if (duplicateAccounts.length > 0 && activeAccounts) {
    normalizationNotes.push(
      `Duplicate record for ${activeAccounts.id} (with "${duplicateAccounts[0].rawFiled}" vs "${activeAccounts.rawFiled}") was collapsed to one canonical entry; both raw dates remain traceable.`
    );
  }

  if (row.hasScaleAnomaly) {
    normalizationNotes.push(
      `Reported values (${row.rawUnit}) show a sharp single-year drop and rebound. Displayed verbatim without altering source numbers; flagged for unit verification.`
    );
  }

  let alternativeReading: AlternativeReading | null = null;
  if (
    row.hasScaleAnomaly &&
    activeAccounts &&
    typeof activeAccounts.rawRevenue === 'number' &&
    activeAccounts.unit === 'lakhs'
  ) {
    alternativeReading = {
      unitLabel: 'crores',
      revenueInr: Math.round(activeAccounts.rawRevenue * 10_000_000),
      profitInr:
        typeof activeAccounts.rawProfit === 'number'
          ? Math.round(activeAccounts.rawProfit * 10_000_000)
          : null,
      note: `If ${activeAccounts.id} was intended in crores instead of lakhs, revenue would be ₹${activeAccounts.rawRevenue.toFixed(2)} Cr (consistent with FY 2022–23 and FY 2024–25). This is shown for inspection only and is not substituted into calculations.`,
    };
  }

  let headline = `FY ${financialYear} Filing Record`;
  if (row.status === 'missing') {
    headline = 'Missing Accounts · Board Transition';
  } else if (supersededAccounts.length > 0) {
    headline = 'Revised Financial Statements';
  } else if (row.hasScaleAnomaly) {
    headline = 'Unusual Drop · Unit Ambiguity';
  } else if (relatedFilings.some((f) => f.form === 'Incorporation')) {
    headline = 'Incorporation & First Year';
  } else if (relatedFilings.some((f) => f.form === 'Share allotment')) {
    headline = 'Equity Capital Raised';
  } else if (relatedFilings.some((f) => f.form === 'Loan registered' || f.form === 'Loan repaid')) {
    headline = 'Debt Facility & Chronology Flag';
  } else if (activeAccounts?.unit === 'crores') {
    headline = 'Crore-Scale Revenue & New Shareholders';
  } else if (financialYear === model.latestFinancials?.financialYear) {
    headline = 'Latest Reported Milestone';
  }

  return {
    financialYear,
    headline,
    row,
    relatedFilings,
    activeAccounts,
    supersededAccounts,
    duplicateAccounts,
    observations,
    factualSummary,
    normalizationNotes,
    alternativeReading,
  };
}
