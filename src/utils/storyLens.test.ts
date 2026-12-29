import { describe, expect, it } from 'vitest';
import rawFilings from '../../filings.json';
import { processCompanyFilings } from './auditAndNormalize';
import { buildStoryLensForYear } from './storyLens';

describe('buildStoryLensForYear', () => {
  const model = processCompanyFilings(rawFilings);

  it('connects revised S1171 and original S1166 for FY 2021-22', () => {
    const lens = buildStoryLensForYear(model, '2021-22', 'lakhs');
    expect(lens).not.toBeNull();
    expect(lens?.activeAccounts?.id).toBe('S1171');
    expect(lens?.supersededAccounts.map((s) => s.id)).toEqual(['S1166']);
    expect(lens?.row.revenueInr).toBe(41_290_000);
    expect(lens?.normalizationNotes.some((n) => n.includes('S1166'))).toBe(true);
  });

  it('surfaces director changes in FY 2020-21 even though Accounts are missing', () => {
    const lens = buildStoryLensForYear(model, '2020-21', 'lakhs');
    expect(lens?.row.status).toBe('missing');
    const ids = lens?.relatedFilings.map((f) => f.id);
    expect(ids).toEqual(expect.arrayContaining(['S1130', 'S1131']));
  });

  it('surfaces S1081 duplicate and S1077 share allotment in FY 2018-19', () => {
    const lens = buildStoryLensForYear(model, '2018-19', 'lakhs');
    expect(lens?.duplicateAccounts.map((d) => d.id)).toEqual(['S1081']);
    expect(lens?.relatedFilings.some((f) => f.id === 'S1077')).toBe(true);
  });

  it('flags FY 2023-24 unit anomaly and provides alternative reading in Story Lens', () => {
    const lens = buildStoryLensForYear(model, '2023-24', 'lakhs');
    expect(lens?.row.hasScaleAnomaly).toBe(true);
    expect(lens?.observations.some((o) => o.id === 'obs-scale-anomaly')).toBe(true);
    expect(lens?.alternativeReading?.revenueInr).toBe(89_100_000);
    expect(lens?.alternativeReading?.profitInr).toBe(7_700_000);
  });
});
