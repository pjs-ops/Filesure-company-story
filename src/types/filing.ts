export type FinancialUnit = 'rupees' | 'lakhs' | 'crores';

export interface RawFiling {
  id?: string;
  form?: string;
  filed?: string;
  financial_year?: string | null;
  unit?: string;
  revenue?: number | null;
  profit?: number | null;
  note?: string;
  directors?: string[];
  capital_inr?: number;
  shareholders?: number;
  shares?: number;
  raised_inr?: number;
  lender?: string;
  amount_inr?: number;
  name?: string;
}

export interface RawCompanyDataset {
  note?: string;
  company?: string;
  filings?: unknown[];
}

export type FilingRecordStatus = 'active' | 'superseded' | 'duplicate' | 'invalid';

export type FilingFlag =
  | 'duplicate-id'
  | 'date-format'
  | 'revised'
  | 'superseded'
  | 'unit-anomaly'
  | 'chronology-anomaly'
  | 'missing-financial-values'
  | 'invalid-record';

export interface NormalizedFiling {
  index: number;
  id: string;
  form: string;
  rawFiled: string;
  normalizedDate: string | null;
  financialYear: string | null;
  status: FilingRecordStatus;
  supersededBy?: string;
  duplicateOfIndex?: number;
  duplicateCount?: number;
  unit?: FinancialUnit | string;
  revenueInr: number | null;
  profitInr: number | null;
  rawRevenue?: number | null;
  rawProfit?: number | null;
  note?: string;
  directors?: string[];
  capitalInr?: number;
  shareholders?: number;
  shares?: number;
  raisedInr?: number;
  lender?: string;
  amountInr?: number;
  personName?: string;
  flags: FilingFlag[];
  summary: string;
}

export interface FinancialYearRow {
  financialYear: string;
  startYear: number;
  status: 'reported' | 'revised' | 'missing';
  filingId: string | null;
  supersededFilingId?: string | null;
  filedDate: string | null;
  rawUnit: string | null;
  revenueInr: number | null;
  profitInr: number | null;
  marginPct: number | null;
  yoyRevenuePct: number | null;
  yoyProfitPct: number | null;
  yoyNote: string | null;
  hasScaleAnomaly: boolean;
  missingValuesNote?: string | null;
}

export interface DataObservation {
  id: string;
  category: 'confirmed_issue' | 'investigation_required';
  severity: 'warning' | 'info';
  title: string;
  affectedIds: string[];
  description: string;
  handling: string;
}

export interface DirectorRecord {
  name: string;
  status: 'active' | 'resigned';
  joinedDate: string | null;
  joinedFilingId: string;
  leftDate?: string | null;
  leftFilingId?: string;
}

export interface LoanRecord {
  lender: string;
  amountInr: number;
  registeredDate: string | null;
  registeredFilingId: string | null;
  repaidDate: string | null;
  repaidFilingId: string | null;
  hasChronologyAnomaly: boolean;
}

export interface CompanyStoryModel {
  isValidDataset: boolean;
  isEmptyDataset: boolean;
  validationErrors: string[];
  companyName: string;
  disclaimerNote: string | null;
  incorporationDate: string | null;
  incorporationFilingId: string | null;
  incorporationCapitalInr: number | null;
  equityRaisedInr: number;
  sharesAllotted: number;
  latestShareholders: number | null;
  latestShareholdersFy: string | null;
  directors: DirectorRecord[];
  loans: LoanRecord[];
  financialYears: FinancialYearRow[];
  latestFinancials: FinancialYearRow | null;
  previousFinancials: FinancialYearRow | null;
  timelineFilings: NormalizedFiling[];
  allFilings: NormalizedFiling[];
  rawCount: number;
  observations: DataObservation[];
}
