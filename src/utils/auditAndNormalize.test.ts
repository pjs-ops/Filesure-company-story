import { describe, expect, it } from 'vitest';
import rawFilings from '../../filings.json';
import { parseFilingDate, processCompanyFilings } from './auditAndNormalize';

describe('parseFilingDate', () => {
  it('parses ISO and DD/MM/YYYY dates and rejects invalid dates', () => {
    expect(parseFilingDate('2024-10-30')).toEqual({
      isoDate: '2024-10-30',
      isNonIsoFormat: false,
      isValid: true,
    });
    expect(parseFilingDate('29/10/2019')).toEqual({
      isoDate: '2019-10-29',
      isNonIsoFormat: true,
      isValid: true,
    });
    expect(parseFilingDate('2024-02-30').isValid).toBe(false);
    expect(parseFilingDate('').isValid).toBe(false);
  });
});

describe('processCompanyFilings — Tarangini Packaging (filings.json)', () => {
  const model = processCompanyFilings(rawFilings);

  it('extracts company metadata and active/resigned directors', () => {
    expect(model.companyName).toBe('Tarangini Packaging Private Limited');
    expect(model.incorporationDate).toBe('2016-07-11');
    expect(model.incorporationCapitalInr).toBe(100_000);
    expect(model.equityRaisedInr).toBe(4_500_000);
    expect(model.sharesAllotted).toBe(15_000);
    expect(model.latestShareholders).toBe(5);
    expect(model.latestShareholdersFy).toBe('2022-23');

    const activeNames = model.directors
      .filter((d) => d.status === 'active')
      .map((d) => d.name);
    expect(activeNames).toEqual(['Meera Joshi', 'Farah Khan']);
    const resigned = model.directors.find((d) => d.name === 'Arvind Rao');
    expect(resigned?.status).toBe('resigned');
    expect(resigned?.leftDate).toBe('2020-12-02');
  });

  it('deduplicates S1081 and resolves revised S1171 over S1166 without deleting records', () => {
    expect(model.rawCount).toBe(19);
    expect(model.allFilings).toHaveLength(19);

    const duplicates = model.allFilings.filter((f) => f.status === 'duplicate');
    expect(duplicates).toHaveLength(1);
    expect(duplicates[0].id).toBe('S1081');

    const superseded = model.allFilings.filter((f) => f.status === 'superseded');
    expect(superseded).toHaveLength(1);
    expect(superseded[0].id).toBe('S1166');
    expect(superseded[0].supersededBy).toBe('S1171');

    const fy2122 = model.financialYears.find((r) => r.financialYear === '2021-22');
    expect(fy2122?.filingId).toBe('S1171');
    expect(fy2122?.revenueInr).toBe(41_290_000);
    expect(fy2122?.profitInr).toBe(2_980_000);
    expect(fy2122?.status).toBe('revised');
  });

  it('explicitly represents missing FY 2020-21 and flags S1239 unit anomaly', () => {
    const fy2021 = model.financialYears.find((r) => r.financialYear === '2020-21');
    expect(fy2021?.status).toBe('missing');
    expect(fy2021?.revenueInr).toBeNull();

    const fy2122 = model.financialYears.find((r) => r.financialYear === '2021-22');
    expect(fy2122?.yoyRevenuePct).toBeNull();
    expect(fy2122?.yoyNote).toContain('2020-21');

    const fy2324 = model.financialYears.find((r) => r.financialYear === '2023-24');
    expect(fy2324?.hasScaleAnomaly).toBe(true);
    expect(fy2324?.revenueInr).toBe(891_000);
  });

  it('flags loan chronology inconsistency between S1102 and S1190', () => {
    expect(model.loans).toHaveLength(1);
    expect(model.loans[0].hasChronologyAnomaly).toBe(true);
    expect(model.loans[0].registeredDate).toBe('2020-01-20');
    expect(model.loans[0].repaidDate).toBe('2019-06-30');
  });

  it('distinguishes confirmed issues from patterns requiring investigation', () => {
    const confirmed = model.observations.filter((o) => o.category === 'confirmed_issue');
    const investigations = model.observations.filter(
      (o) => o.category === 'investigation_required'
    );
    expect(confirmed.length).toBeGreaterThanOrEqual(4);
    expect(investigations.map((i) => i.id)).toEqual(
      expect.arrayContaining(['obs-scale-anomaly', 'obs-loan-chronology'])
    );
  });
});

describe('processCompanyFilings — Edge cases', () => {
  it('handles empty filings array gracefully', () => {
    const model = processCompanyFilings({ company: 'Empty Co', filings: [] });
    expect(model.isEmptyDataset).toBe(true);
    expect(model.isValidDataset).toBe(true);
    expect(model.companyName).toBe('Empty Co');
    expect(model.financialYears).toHaveLength(0);
  });

  it('handles invalid input and malformed records', () => {
    expect(processCompanyFilings(null).isValidDataset).toBe(false);
    expect(processCompanyFilings({}).isValidDataset).toBe(false);

    const badRecord = processCompanyFilings({
      company: 'Broken Co',
      filings: [
        { id: 'B1', form: 'Accounts', filed: 'not-a-date', financial_year: '2023-24' },
      ],
    });
    expect(badRecord.isValidDataset).toBe(false);
    expect(badRecord.validationErrors).toHaveLength(1);
  });

  it('handles missing financial values without fabricating zeros', () => {
    const model = processCompanyFilings({
      company: 'Partial Co',
      filings: [
        {
          id: 'P1',
          form: 'Accounts',
          filed: '2024-10-15',
          financial_year: '2023-24',
          unit: 'lakhs',
          revenue: null,
          profit: 12.5,
        },
      ],
    });
    expect(model.financialYears[0].revenueInr).toBeNull();
    expect(model.financialYears[0].profitInr).toBe(1_250_000);
    expect(model.financialYears[0].missingValuesNote).toBeTruthy();
  });

  it('handles long filing histories (250 records) cleanly', () => {
    const filings = Array.from({ length: 250 }, (_, i) => ({
      id: `L${1000 + i}`,
      form: 'Annual return',
      filed: `${2000 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}-15`,
      financial_year: `${2000 + Math.floor(i / 12)}-${String((Math.floor(i / 12) + 1) % 100).padStart(2, '0')}`,
      shareholders: 2 + (i % 5),
    }));
    const model = processCompanyFilings({ company: 'Long History Ltd', filings });
    expect(model.rawCount).toBe(250);
    expect(model.allFilings).toHaveLength(250);
    expect(model.latestShareholders).toBe(2 + (249 % 5));
  });
});
