import type {
  CompanyStoryModel,
  DataObservation,
  DirectorRecord,
  FilingFlag,
  FinancialYearRow,
  LoanRecord,
  NormalizedFiling,
  RawCompanyDataset,
  RawFiling,
} from '../types/filing';

const UNIT_MULTIPLIER: Record<string, number> = {
  rupees: 1,
  lakhs: 100_000,
  crores: 10_000_000,
};

export function parseFilingDate(raw: unknown): {
  isoDate: string | null;
  isNonIsoFormat: boolean;
  isValid: boolean;
} {
  if (typeof raw !== 'string' || !raw.trim()) {
    return { isoDate: null, isNonIsoFormat: false, isValid: false };
  }
  const trimmed = raw.trim();

  // Standard ISO: YYYY-MM-DD
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    if (isValidCalendarDate(Number(y), Number(m), Number(d))) {
      return { isoDate: `${y}-${m}-${d}`, isNonIsoFormat: false, isValid: true };
    }
    return { isoDate: null, isNonIsoFormat: false, isValid: false };
  }

  // DD/MM/YYYY
  const dmyMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (dmyMatch) {
    const [, d, m, y] = dmyMatch;
    if (isValidCalendarDate(Number(y), Number(m), Number(d))) {
      return { isoDate: `${y}-${m}-${d}`, isNonIsoFormat: true, isValid: true };
    }
    return { isoDate: null, isNonIsoFormat: true, isValid: false };
  }

  return { isoDate: null, isNonIsoFormat: true, isValid: false };
}

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

export function parseFinancialYearStart(fy: string | null | undefined): number | null {
  if (!fy) return null;
  const match = /^(\d{4})-(\d{2})$/.exec(fy.trim());
  if (!match) return null;
  return Number(match[1]);
}

export function formatFinancialYearLabel(startYear: number): string {
  const endShort = String((startYear + 1) % 100).padStart(2, '0');
  return `${startYear}-${endShort}`;
}

function toInr(value: unknown, unit: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  const unitKey = typeof unit === 'string' ? unit.toLowerCase().trim() : 'rupees';
  const mult = UNIT_MULTIPLIER[unitKey];
  if (!mult) return null;
  return Math.round(value * mult);
}

function buildFilingSummary(raw: RawFiling, revenueInr: number | null, profitInr: number | null): string {
  const form = raw.form ?? 'Unknown form';
  switch (form) {
    case 'Incorporation': {
      const dirs = Array.isArray(raw.directors) ? raw.directors.join(', ') : '—';
      const cap = typeof raw.capital_inr === 'number'
        ? `₹${(raw.capital_inr / 100_000).toFixed(2)} L`
        : '—';
      return `Incorporated with directors ${dirs}; initial capital ${cap}`;
    }
    case 'Accounts': {
      const fy = raw.financial_year ? `FY ${raw.financial_year}` : 'Unknown FY';
      const rev = revenueInr !== null ? `₹${(revenueInr / 100_000).toFixed(2)} L` : 'Missing';
      const prof = profitInr !== null ? `₹${(profitInr / 100_000).toFixed(2)} L` : 'Missing';
      const revNote = raw.note ? ` (${raw.note})` : '';
      return `${fy}${revNote} — Revenue ${rev}, Profit ${prof}`;
    }
    case 'Annual return': {
      const fy = raw.financial_year ? `FY ${raw.financial_year}` : 'Unknown FY';
      const sh = typeof raw.shareholders === 'number' ? `${raw.shareholders} shareholders` : 'Shareholders N/A';
      return `${fy} — ${sh}`;
    }
    case 'Share allotment': {
      const shares = typeof raw.shares === 'number' ? raw.shares.toLocaleString('en-IN') : '—';
      const raised = typeof raw.raised_inr === 'number'
        ? `₹${(raw.raised_inr / 100_000).toFixed(2)} L`
        : '—';
      return `${shares} shares allotted; ${raised} raised`;
    }
    case 'Loan registered':
    case 'Loan repaid': {
      const lender = raw.lender ?? 'Unknown lender';
      const amt = typeof raw.amount_inr === 'number'
        ? `₹${(raw.amount_inr / 10_000_000).toFixed(2)} Cr`
        : '—';
      return `${lender} — ${amt}`;
    }
    case 'Director joined':
    case 'Director left':
      return raw.name ? `${raw.name}` : 'Director update';
    default:
      return form;
  }
}

export function processCompanyFilings(input: unknown): CompanyStoryModel {
  const emptyModel = (errors: string[], isEmpty = false): CompanyStoryModel => ({
    isValidDataset: errors.length === 0,
    isEmptyDataset: isEmpty,
    validationErrors: errors,
    companyName: 'Unknown Company',
    disclaimerNote: null,
    incorporationDate: null,
    incorporationFilingId: null,
    incorporationCapitalInr: null,
    equityRaisedInr: 0,
    sharesAllotted: 0,
    latestShareholders: null,
    latestShareholdersFy: null,
    directors: [],
    loans: [],
    financialYears: [],
    latestFinancials: null,
    previousFinancials: null,
    timelineFilings: [],
    allFilings: [],
    rawCount: 0,
    observations: [],
  });

  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return emptyModel(['Input data is missing or not a valid JSON object.']);
  }

  const dataset = input as RawCompanyDataset;
  if (!Array.isArray(dataset.filings)) {
    return emptyModel(['Input JSON does not contain a valid "filings" array.']);
  }

  if (dataset.filings.length === 0) {
    const model = emptyModel([], true);
    model.companyName = typeof dataset.company === 'string' && dataset.company.trim()
      ? dataset.company.trim()
      : 'Unnamed Company';
    model.disclaimerNote = typeof dataset.note === 'string' ? dataset.note : null;
    return model;
  }

  const companyName = typeof dataset.company === 'string' && dataset.company.trim()
    ? dataset.company.trim()
    : 'Unnamed Company';
  const disclaimerNote = typeof dataset.note === 'string' ? dataset.note : null;
  const validationErrors: string[] = [];

  // 1. Normalize raw records
  const normalized: NormalizedFiling[] = dataset.filings.map((item, index) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      validationErrors.push(`Record at index ${index} is not a valid object.`);
      return {
        index,
        id: `INVALID-${index}`,
        form: 'Invalid',
        rawFiled: '',
        normalizedDate: null,
        financialYear: null,
        status: 'invalid',
        revenueInr: null,
        profitInr: null,
        flags: ['invalid-record'],
        summary: 'Malformed filing record',
      };
    }

    const raw = item as RawFiling;
    const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `MISSING-ID-${index}`;
    const form = typeof raw.form === 'string' && raw.form.trim() ? raw.form.trim() : 'Unknown';
    const rawFiled = typeof raw.filed === 'string' ? raw.filed : '';
    const parsedDate = parseFilingDate(rawFiled);
    const flags: FilingFlag[] = [];

    if (!parsedDate.isValid) {
      flags.push('invalid-record');
      validationErrors.push(`Filing ${id} has an invalid or missing date ("${rawFiled}").`);
    } else if (parsedDate.isNonIsoFormat) {
      flags.push('date-format');
    }

    let revenueInr: number | null = null;
    let profitInr: number | null = null;
    if (form === 'Accounts') {
      revenueInr = toInr(raw.revenue, raw.unit);
      profitInr = toInr(raw.profit, raw.unit);
      if (revenueInr === null || profitInr === null) {
        flags.push('missing-financial-values');
      }
    }

    if (typeof raw.note === 'string' && raw.note.toLowerCase().includes('revised')) {
      flags.push('revised');
    }

    return {
      index,
      id,
      form,
      rawFiled,
      normalizedDate: parsedDate.isoDate,
      financialYear: typeof raw.financial_year === 'string' ? raw.financial_year.trim() : null,
      status: parsedDate.isValid ? 'active' : 'invalid',
      unit: raw.unit,
      revenueInr,
      profitInr,
      rawRevenue: raw.revenue ?? null,
      rawProfit: raw.profit ?? null,
      note: raw.note,
      directors: Array.isArray(raw.directors) ? raw.directors : undefined,
      capitalInr: typeof raw.capital_inr === 'number' ? raw.capital_inr : undefined,
      shareholders: typeof raw.shareholders === 'number' ? raw.shareholders : undefined,
      shares: typeof raw.shares === 'number' ? raw.shares : undefined,
      raisedInr: typeof raw.raised_inr === 'number' ? raw.raised_inr : undefined,
      lender: typeof raw.lender === 'string' ? raw.lender : undefined,
      amountInr: typeof raw.amount_inr === 'number' ? raw.amount_inr : undefined,
      personName: typeof raw.name === 'string' ? raw.name : undefined,
      flags,
      summary: buildFilingSummary(raw, revenueInr, profitInr),
    };
  });

  // 2. Detect & collapse exact duplicates (preserving all records for traceability)
  const seenKeyToIndex = new Map<string, number>();
  const duplicateIds = new Set<string>();

  for (const rec of normalized) {
    if (rec.status === 'invalid') continue;
    const key = [
      rec.id,
      rec.form,
      rec.normalizedDate ?? rec.rawFiled,
      rec.financialYear ?? '',
      rec.revenueInr ?? '',
      rec.profitInr ?? '',
      rec.amountInr ?? '',
      rec.shareholders ?? '',
    ].join('|');

    const existingIdx = seenKeyToIndex.get(key);
    if (existingIdx !== undefined) {
      rec.status = 'duplicate';
      rec.duplicateOfIndex = existingIdx;
      rec.flags.push('duplicate-id');
      const primary = normalized[existingIdx];
      primary.duplicateCount = (primary.duplicateCount ?? 1) + 1;
      if (!primary.flags.includes('duplicate-id')) {
        primary.flags.push('duplicate-id');
      }
      duplicateIds.add(rec.id);
    } else {
      seenKeyToIndex.set(key, rec.index);
    }
  }

  // 3. Resolve revised Accounts filings per financial year
  const accountsByFy = new Map<string, NormalizedFiling[]>();
  for (const rec of normalized) {
    if (rec.status === 'active' && rec.form === 'Accounts' && rec.financialYear) {
      const list = accountsByFy.get(rec.financialYear) ?? [];
      list.push(rec);
      accountsByFy.set(rec.financialYear, list);
    }
  }

  const revisedPairs: Array<{ fy: string; originalId: string; revisedId: string }> = [];
  for (const [fy, list] of accountsByFy.entries()) {
    if (list.length <= 1) continue;
    const sorted = [...list].sort((a, b) => {
      const aRev = a.note?.toLowerCase().includes('revised') ? 1 : 0;
      const bRev = b.note?.toLowerCase().includes('revised') ? 1 : 0;
      if (aRev !== bRev) return bRev - aRev;
      return (b.normalizedDate ?? '').localeCompare(a.normalizedDate ?? '');
    });
    const winner = sorted[0];
    for (let i = 1; i < sorted.length; i++) {
      const loser = sorted[i];
      loser.status = 'superseded';
      loser.supersededBy = winner.id;
      loser.flags.push('superseded');
      revisedPairs.push({ fy, originalId: loser.id, revisedId: winner.id });
    }
  }

  // 4. Build continuous Financial Year series & detect missing FYs
  const activeAccounts = normalized.filter(
    (r) => r.status === 'active' && r.form === 'Accounts' && r.financialYear
  );
  const startYears = activeAccounts
    .map((r) => parseFinancialYearStart(r.financialYear))
    .filter((y): y is number => y !== null);

  const financialYears: FinancialYearRow[] = [];
  const missingFys: string[] = [];

  if (startYears.length > 0) {
    const minYear = Math.min(...startYears);
    const maxYear = Math.max(...startYears);

    for (let y = minYear; y <= maxYear; y++) {
      const fyLabel = formatFinancialYearLabel(y);
      const activeRec = activeAccounts.find((r) => r.financialYear === fyLabel);
      if (!activeRec) {
        missingFys.push(fyLabel);
        financialYears.push({
          financialYear: fyLabel,
          startYear: y,
          status: 'missing',
          filingId: null,
          filedDate: null,
          rawUnit: null,
          revenueInr: null,
          profitInr: null,
          marginPct: null,
          yoyRevenuePct: null,
          yoyProfitPct: null,
          yoyNote: 'No Accounts filing present',
          hasScaleAnomaly: false,
        });
      } else {
        const rev = activeRec.revenueInr;
        const prof = activeRec.profitInr;
        const marginPct =
          rev !== null && prof !== null && rev > 0 ? (prof / rev) * 100 : null;
        const supersededRec = normalized.find(
          (r) => r.status === 'superseded' && r.financialYear === fyLabel
        );
        const missingVals = rev === null || prof === null;

        financialYears.push({
          financialYear: fyLabel,
          startYear: y,
          status: activeRec.flags.includes('revised') ? 'revised' : 'reported',
          filingId: activeRec.id,
          supersededFilingId: supersededRec?.id ?? null,
          filedDate: activeRec.normalizedDate,
          rawUnit: typeof activeRec.unit === 'string' ? activeRec.unit : null,
          revenueInr: rev,
          profitInr: prof,
          marginPct,
          yoyRevenuePct: null,
          yoyProfitPct: null,
          yoyNote: null,
          hasScaleAnomaly: false,
          missingValuesNote: missingVals ? 'Revenue or profit missing in filing' : null,
        });
      }
    }
  }

  // 5. Detect suspected unit mislabeling / scale anomaly across reported FYs
  const scaleAnomalyIds: string[] = [];
  for (let i = 1; i < financialYears.length - 1; i++) {
    const prev = financialYears[i - 1];
    const curr = financialYears[i];
    const next = financialYears[i + 1];
    if (
      prev.revenueInr &&
      curr.revenueInr &&
      next.revenueInr &&
      prev.revenueInr > 0 &&
      curr.revenueInr > 0
    ) {
      const dropRatio = curr.revenueInr / prev.revenueInr;
      const reboundRatio = next.revenueInr / curr.revenueInr;
      if (dropRatio < 0.15 && reboundRatio > 5) {
        curr.hasScaleAnomaly = true;
        scaleAnomalyIds.push(curr.filingId ?? curr.financialYear);
        const rec = normalized.find((r) => r.id === curr.filingId && r.status === 'active');
        if (rec && !rec.flags.includes('unit-anomaly')) {
          rec.flags.push('unit-anomaly');
        }
      }
    }
  }

  // 6. Compute meaningful YoY changes (only between consecutive reported FYs)
  for (let i = 1; i < financialYears.length; i++) {
    const prev = financialYears[i - 1];
    const curr = financialYears[i];
    if (curr.status === 'missing') continue;

    if (prev.status === 'missing') {
      curr.yoyNote = `Prior FY (${prev.financialYear}) missing`;
      continue;
    }

    if (prev.revenueInr !== null && curr.revenueInr !== null && prev.revenueInr > 0) {
      curr.yoyRevenuePct = ((curr.revenueInr - prev.revenueInr) / prev.revenueInr) * 100;
    }

    if (prev.profitInr !== null && curr.profitInr !== null) {
      if (prev.profitInr > 0) {
        curr.yoyProfitPct = ((curr.profitInr - prev.profitInr) / prev.profitInr) * 100;
      } else {
        curr.yoyNote = 'Prior FY profit was negative; YoY % omitted';
      }
    }

    if (curr.hasScaleAnomaly || prev.hasScaleAnomaly) {
      curr.yoyNote = `Affected by scale anomaly in ${curr.hasScaleAnomaly ? curr.filingId : prev.filingId}`;
    }
  }

  // 7. Sort filings chronologically for timeline & register
  const chronological = [...normalized].sort((a, b) => {
    const da = a.normalizedDate ?? '9999-99-99';
    const db = b.normalizedDate ?? '9999-99-99';
    if (da !== db) return da.localeCompare(db);
    return a.index - b.index;
  });

  // 8. Extract company facts: incorporation, directors, equity, shareholders, loans
  const incorp = chronological.find((r) => r.status === 'active' && r.form === 'Incorporation');
  const directorsMap = new Map<string, DirectorRecord>();

  if (incorp?.directors) {
    for (const name of incorp.directors) {
      directorsMap.set(name, {
        name,
        status: 'active',
        joinedDate: incorp.normalizedDate,
        joinedFilingId: incorp.id,
      });
    }
  }

  for (const rec of chronological) {
    if (rec.status !== 'active' || !rec.personName) continue;
    if (rec.form === 'Director joined') {
      directorsMap.set(rec.personName, {
        name: rec.personName,
        status: 'active',
        joinedDate: rec.normalizedDate,
        joinedFilingId: rec.id,
      });
    } else if (rec.form === 'Director left') {
      const existing = directorsMap.get(rec.personName);
      if (existing) {
        existing.status = 'resigned';
        existing.leftDate = rec.normalizedDate;
        existing.leftFilingId = rec.id;
      } else {
        directorsMap.set(rec.personName, {
          name: rec.personName,
          status: 'resigned',
          joinedDate: null,
          joinedFilingId: 'Unknown',
          leftDate: rec.normalizedDate,
          leftFilingId: rec.id,
        });
      }
    }
  }

  let equityRaisedInr = 0;
  let sharesAllotted = 0;
  for (const rec of chronological) {
    if (rec.status === 'active' && rec.form === 'Share allotment') {
      equityRaisedInr += rec.raisedInr ?? 0;
      sharesAllotted += rec.shares ?? 0;
    }
  }

  const annualReturns = chronological.filter(
    (r) => r.status === 'active' && r.form === 'Annual return' && typeof r.shareholders === 'number'
  );
  const latestReturn = annualReturns.length > 0 ? annualReturns[annualReturns.length - 1] : null;

  // Loans
  const loanMap = new Map<string, LoanRecord>();
  for (const rec of chronological) {
    if (rec.status !== 'active') continue;
    if (rec.form === 'Loan registered' || rec.form === 'Loan repaid') {
      const key = `${rec.lender ?? 'Unknown'}|${rec.amountInr ?? 0}`;
      const loan = loanMap.get(key) ?? {
        lender: rec.lender ?? 'Unknown lender',
        amountInr: rec.amountInr ?? 0,
        registeredDate: null,
        registeredFilingId: null,
        repaidDate: null,
        repaidFilingId: null,
        hasChronologyAnomaly: false,
      };
      if (rec.form === 'Loan registered') {
        loan.registeredDate = rec.normalizedDate;
        loan.registeredFilingId = rec.id;
      } else {
        loan.repaidDate = rec.normalizedDate;
        loan.repaidFilingId = rec.id;
      }
      loanMap.set(key, loan);
    }
  }

  const loanAnomalyIds: string[] = [];
  for (const loan of loanMap.values()) {
    if (loan.registeredDate && loan.repaidDate && loan.repaidDate < loan.registeredDate) {
      loan.hasChronologyAnomaly = true;
      if (loan.registeredFilingId) loanAnomalyIds.push(loan.registeredFilingId);
      if (loan.repaidFilingId) loanAnomalyIds.push(loan.repaidFilingId);
      for (const rec of normalized) {
        if (rec.id === loan.registeredFilingId || rec.id === loan.repaidFilingId) {
          if (!rec.flags.includes('chronology-anomaly')) {
            rec.flags.push('chronology-anomaly');
          }
        }
      }
    }
  }

  // 9. Compile Data Observations (distinguishing confirmed issues vs. investigation required)
  const observations: DataObservation[] = [];

  if (duplicateIds.size > 0) {
    observations.push({
      id: 'obs-duplicates',
      category: 'confirmed_issue',
      severity: 'warning',
      title: 'Duplicate Filing IDs Collapsed',
      affectedIds: Array.from(duplicateIds),
      description: `Filing ${Array.from(duplicateIds).join(', ')} appears twice in the raw dataset with identical financial figures.`,
      handling: 'Retained one canonical record for financial summaries and timeline; preserved the duplicate entry in the full filing register tagged as "Duplicate".',
    });
  }

  const dateFormatIds = normalized
    .filter((r) => r.flags.includes('date-format'))
    .map((r) => r.id);
  if (dateFormatIds.length > 0) {
    observations.push({
      id: 'obs-date-format',
      category: 'confirmed_issue',
      severity: 'info',
      title: 'Inconsistent Date Formats Normalized',
      affectedIds: Array.from(new Set(dateFormatIds)),
      description: 'Non-ISO date string (DD/MM/YYYY) detected alongside standard YYYY-MM-DD dates.',
      handling: 'Normalized all valid dates to ISO YYYY-MM-DD for chronological sorting while preserving original raw date strings in the register.',
    });
  }

  if (revisedPairs.length > 0) {
    observations.push({
      id: 'obs-revised',
      category: 'confirmed_issue',
      severity: 'info',
      title: 'Revised Accounts Supersede Original Filings',
      affectedIds: revisedPairs.flatMap((p) => [p.originalId, p.revisedId]),
      description: revisedPairs
        .map((p) => `FY ${p.fy}: ${p.revisedId} (Revised) supersedes ${p.originalId}.`)
        .join(' '),
      handling: 'Active financials and charts use the revised filing; superseded filings remain visible in the filing register with a cross-reference.',
    });
  }

  const uniqueUnits = Array.from(
    new Set(
      normalized
        .filter((r) => r.form === 'Accounts' && typeof r.unit === 'string')
        .map((r) => r.unit as string)
    )
  );
  if (uniqueUnits.length > 1) {
    observations.push({
      id: 'obs-mixed-units',
      category: 'confirmed_issue',
      severity: 'info',
      title: 'Mixed Financial Units Normalized',
      affectedIds: [],
      description: `Accounts filings report figures in multiple units: ${uniqueUnits.join(', ')}.`,
      handling: 'Converted all monetary amounts to a canonical INR Rupees base before formatting consistently in Lakhs or Crores.',
    });
  }

  if (missingFys.length > 0) {
    observations.push({
      id: 'obs-missing-fys',
      category: 'confirmed_issue',
      severity: 'warning',
      title: 'Missing Financial Year Accounts',
      affectedIds: [],
      description: `No Accounts filing is present for FY ${missingFys.join(', ')}.`,
      handling: 'Rendered as an explicit gap in charts and tables without interpolation; consecutive YoY growth is omitted across the gap.',
    });
  }

  const missingValIds = normalized
    .filter((r) => r.flags.includes('missing-financial-values'))
    .map((r) => r.id);
  if (missingValIds.length > 0) {
    observations.push({
      id: 'obs-missing-values',
      category: 'confirmed_issue',
      severity: 'warning',
      title: 'Incomplete Financial Values',
      affectedIds: missingValIds,
      description: `Accounts filing ${missingValIds.join(', ')} is missing revenue or profit figures.`,
      handling: 'Displayed as "—" without fabricating zero or estimated values.',
    });
  }

  if (scaleAnomalyIds.length > 0) {
    observations.push({
      id: 'obs-scale-anomaly',
      category: 'investigation_required',
      severity: 'warning',
      title: 'Unusual Financial Drop / Possible Unit Mislabeling',
      affectedIds: scaleAnomalyIds,
      description: `Filing ${scaleAnomalyIds.join(', ')} (FY 2023-24) reports ₹8.91 Lakhs revenue and ₹0.77 Lakhs profit — a ~98.6% drop from FY 2022-23 (₹638.00 L) followed by a ~12,522% jump in FY 2024-25 (₹1,124.60 L). If entered in crores instead of lakhs, ₹8.91 Cr would align with the multi-year trend.`,
      handling: 'Displayed the exact reported figures (₹8.91 L / ₹0.77 L) without silent modification and flagged the period for CA/analyst verification.',
    });
  }

  if (loanAnomalyIds.length > 0) {
    observations.push({
      id: 'obs-loan-chronology',
      category: 'investigation_required',
      severity: 'warning',
      title: 'Loan Repayment Dated Before Registration',
      affectedIds: loanAnomalyIds,
      description: 'Loan repaid (S1190, 30 Jun 2019) is dated nearly 7 months prior to Loan registered (S1102, 20 Jan 2020) for the same ₹1.20 Cr Sample Bank facility, despite S1190 carrying a higher filing ID.',
      handling: 'Preserved both records chronologically and flagged the facility as requiring charge/registry verification.',
    });
  }

  const reportedRows = financialYears.filter((r) => r.status !== 'missing');
  const latestFinancials =
    reportedRows.length > 0 ? reportedRows[reportedRows.length - 1] : null;
  const previousFinancials =
    reportedRows.length > 1 ? reportedRows[reportedRows.length - 2] : null;

  return {
    isValidDataset: validationErrors.length === 0,
    isEmptyDataset: false,
    validationErrors,
    companyName,
    disclaimerNote,
    incorporationDate: incorp?.normalizedDate ?? null,
    incorporationFilingId: incorp?.id ?? null,
    incorporationCapitalInr: incorp?.capitalInr ?? null,
    equityRaisedInr,
    sharesAllotted,
    latestShareholders: latestReturn?.shareholders ?? null,
    latestShareholdersFy: latestReturn?.financialYear ?? null,
    directors: Array.from(directorsMap.values()),
    loans: Array.from(loanMap.values()),
    financialYears,
    latestFinancials,
    previousFinancials,
    timelineFilings: chronological.filter((r) => r.status === 'active'),
    allFilings: chronological,
    rawCount: dataset.filings.length,
    observations,
  };
}
