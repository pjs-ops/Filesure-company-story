import type { CompanyStoryModel, FinancialYearRow } from '../types/filing';
import { formatInrAmount, type DisplayUnit } from '../utils/formatters';
import { buildStoryLensForYear } from '../utils/storyLens';
import { JourneySceneIllustration, type SceneKind } from './JourneyScenes';

interface CompanyJourneyProps {
  model: CompanyStoryModel;
  unit: DisplayUnit;
  selectedFy: string;
  onSelectFy: (fy: string) => void;
}

function getSceneKind(
  model: CompanyStoryModel,
  row: FinancialYearRow,
  unit: DisplayUnit
): { kind: SceneKind; label: string; filingIds: string[] } {
  const lens = buildStoryLensForYear(model, row.financialYear, unit);
  const filings = lens?.relatedFilings ?? [];
  const filingIds = Array.from(new Set(filings.map((f) => f.id)));

  if (row.status === 'missing') {
    return { kind: 'missing', label: 'Missing Accounts', filingIds };
  }
  if (row.hasScaleAnomaly) {
    return { kind: 'anomaly', label: 'Unit Ambiguity', filingIds };
  }
  if (row.status === 'revised') {
    return { kind: 'revised', label: 'Revised Accounts', filingIds };
  }
  if (filings.some((f) => f.form === 'Incorporation')) {
    return { kind: 'incorporation', label: 'Incorporation', filingIds };
  }
  if (filings.some((f) => f.form === 'Share allotment')) {
    return { kind: 'allotment', label: 'Equity Allotment', filingIds };
  }
  if (filings.some((f) => f.form === 'Loan registered' || f.form === 'Loan repaid')) {
    return { kind: 'loan', label: 'Loan Chronology Flag', filingIds };
  }
  if (row.rawUnit === 'crores') {
    return { kind: 'crores', label: 'Crore Scale-Up', filingIds };
  }
  if (row.financialYear === model.latestFinancials?.financialYear) {
    return { kind: 'peak', label: 'Latest Milestone', filingIds };
  }
  return { kind: 'standard', label: 'Annual Accounts', filingIds };
}

function getStrokeWidth(revenueInr: number | null, maxRevenueInr: number): number {
  if (!revenueInr || revenueInr <= 0 || maxRevenueInr <= 0) return 3;
  const ratio = Math.sqrt(revenueInr / maxRevenueInr);
  return Math.max(3.5, Math.min(13, 3.5 + ratio * 9.5));
}

export function CompanyJourney({
  model,
  unit,
  selectedFy,
  onSelectFy,
}: CompanyJourneyProps) {
  const rows = model.financialYears;
  if (rows.length === 0) return null;

  const maxRevenueInr = Math.max(
    ...rows.map((r) => (r.revenueInr && r.revenueInr > 0 ? r.revenueInr : 0)),
    1
  );

  // Group into serpentine rows of 3 for the desktop winding path
  const serpentineRows: Array<{
    rowIndex: number;
    reversed: boolean;
    items: Array<{ row: FinancialYearRow; globalIndex: number }>;
  }> = [];

  for (let i = 0; i < rows.length; i += 3) {
    const chunk = rows.slice(i, i + 3).map((row, idx) => ({
      row,
      globalIndex: i + idx,
    }));
    const rowIndex = Math.floor(i / 3);
    const reversed = rowIndex % 2 === 1;
    serpentineRows.push({
      rowIndex,
      reversed,
      items: reversed ? [...chunk].reverse() : chunk,
    });
  }

  return (
    <section
      id="company-journey"
      aria-labelledby="company-journey-heading"
      className="scroll-mt-16 space-y-5"
    >
      <div className="flex flex-col justify-between gap-2 border-b border-[#E2DDD3] pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-[#47766F] uppercase">
            The Company Journey
          </p>
          <h2
            id="company-journey-heading"
            className="font-editorial mt-0.5 text-2xl font-medium tracking-tight text-[#202D35]"
          >
            Nine-Year Filing Path
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[#5C6970]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-5 rounded-full bg-[#47766F]" />
            Path width = Revenue scale
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0 w-5 border-t-2 border-dashed border-[#B98761]" />
            Missing / Flagged segment
          </span>
        </div>
      </div>

      {/* Desktop Winding Serpentine Path */}
      <div className="hidden rounded-lg border border-[#E2DDD3] bg-[#FCFBF8] p-6 shadow-[0_1px_2px_rgba(32,45,53,0.04)] md:block">
        <div className="space-y-6">
          {serpentineRows.map((group, gIdx) => {
            const hasNextRow = gIdx < serpentineRows.length - 1;
            const turnOnRight = !group.reversed;

            return (
              <div key={group.rowIndex} className="relative">
                <div className="grid grid-cols-3 items-stretch gap-5">
                  {group.items.map(({ row }, colIdx) => {
                    const isSelected = row.financialYear === selectedFy;
                    const scene = getSceneKind(model, row, unit);
                    const isDotted = row.status === 'missing' || row.hasScaleAnomaly;
                    const widthPx = getStrokeWidth(row.revenueInr, maxRevenueInr);
                    const showRightConnector = colIdx < group.items.length - 1;

                    return (
                      <div key={row.financialYear} className="relative flex items-center">
                        <button
                          type="button"
                          onClick={() => onSelectFy(row.financialYear)}
                          aria-pressed={isSelected}
                          className={`group relative z-10 flex w-full flex-col justify-between rounded-lg border p-4 text-left transition-all duration-200 ${
                            isSelected
                              ? 'border-[#47766F] bg-[#F6F4EF] ring-2 ring-[#47766F]/20'
                              : row.status === 'missing'
                                ? 'border-dashed border-[#B98761]/60 bg-[#F6F4EF]/50 hover:border-[#B98761]'
                                : 'border-[#E2DDD3] bg-[#FCFBF8] hover:border-[#47766F]/60 hover:bg-[#F6F4EF]/40'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold tracking-wide text-[#202D35]">
                                  FY {row.financialYear}
                                </span>
                                {isSelected && (
                                  <span className="h-1.5 w-1.5 rounded-full bg-[#47766F]" />
                                )}
                              </div>
                              <div
                                className={`mt-0.5 text-[11px] font-medium ${
                                  row.status === 'missing' || row.hasScaleAnomaly
                                    ? 'text-[#9A6A45]'
                                    : row.status === 'revised'
                                      ? 'text-[#47766F]'
                                      : 'text-[#5C6970]'
                                }`}
                              >
                                {scene.label}
                              </div>
                            </div>
                            <JourneySceneIllustration kind={scene.kind} />
                          </div>

                          <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-[#EAE5DC] pt-2.5">
                            <span className="text-sm font-semibold text-[#202D35] tabular-nums">
                              {row.status === 'missing'
                                ? 'No Accounts'
                                : formatInrAmount(row.revenueInr, unit)}
                            </span>
                            <span className="font-mono-code truncate text-[10px] text-[#6D7A82]">
                              {scene.filingIds.slice(0, 2).join(', ')}
                            </span>
                          </div>
                        </button>

                        {/* Horizontal Path Connector */}
                        {showRightConnector && (
                          <div
                            className="pointer-events-none absolute -right-5 top-1/2 z-0 flex w-5 -translate-y-1/2 items-center"
                            aria-hidden="true"
                          >
                            <svg viewBox="0 0 24 20" className="h-5 w-full overflow-visible">
                              <line
                                x1="0"
                                y1="10"
                                x2="24"
                                y2="10"
                                stroke={isDotted ? '#B98761' : '#47766F'}
                                strokeWidth={widthPx}
                                strokeDasharray={isDotted ? '4 4' : undefined}
                                strokeOpacity={isDotted ? 0.8 : 0.55}
                              />
                            </svg>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Vertical Turn Connector to Next Serpentine Row */}
                {hasNextRow && (
                  <div
                    className={`mt-1 flex ${turnOnRight ? 'justify-end pr-[15%]' : 'justify-start pl-[15%]'}`}
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 40 24" className="h-6 w-10">
                      <path
                        d={
                          turnOnRight
                            ? 'M 20 0 C 20 12, 20 12, 20 24'
                            : 'M 20 0 C 20 12, 20 12, 20 24'
                        }
                        fill="none"
                        stroke="#47766F"
                        strokeWidth={getStrokeWidth(
                          group.items[group.items.length - 1]?.row.revenueInr ?? null,
                          maxRevenueInr
                        )}
                        strokeOpacity={0.5}
                      />
                    </svg>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile Vertical Proportional Journey */}
      <div className="space-y-3 md:hidden">
        {rows.map((row, idx) => {
          const isSelected = row.financialYear === selectedFy;
          const scene = getSceneKind(model, row, unit);
          const isDotted = row.status === 'missing' || row.hasScaleAnomaly;
          const widthPx = Math.max(3, Math.round(getStrokeWidth(row.revenueInr, maxRevenueInr) * 0.75));
          const hasNext = idx < rows.length - 1;

          return (
            <div key={row.financialYear} className="relative flex gap-3.5">
              {/* Left Proportional Vertical Path */}
              <div className="flex w-5 shrink-0 flex-col items-center" aria-hidden="true">
                <div
                  className={`mt-4 h-3 w-3 rounded-full border-2 ${
                    isSelected
                      ? 'border-[#202D35] bg-[#47766F]'
                      : isDotted
                        ? 'border-[#B98761] bg-[#F6F4EF]'
                        : 'border-[#47766F] bg-[#FCFBF8]'
                  }`}
                />
                {hasNext && (
                  <div
                    className="mt-1 flex-1"
                    style={{
                      width: `${widthPx}px`,
                      borderLeft: isDotted ? '2px dashed #B98761' : undefined,
                      backgroundColor: isDotted ? 'transparent' : 'rgba(71, 118, 111, 0.45)',
                    }}
                  />
                )}
              </div>

              <button
                type="button"
                onClick={() => onSelectFy(row.financialYear)}
                aria-pressed={isSelected}
                className={`mb-1 flex-1 rounded-lg border p-3.5 text-left transition-colors ${
                  isSelected
                    ? 'border-[#47766F] bg-[#FCFBF8] ring-2 ring-[#47766F]/20'
                    : row.status === 'missing'
                      ? 'border-dashed border-[#B98761]/60 bg-[#FCFBF8]/70'
                      : 'border-[#E2DDD3] bg-[#FCFBF8]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-[#202D35]">
                      FY {row.financialYear}
                    </div>
                    <div className="text-[11px] font-medium text-[#5C6970]">
                      {scene.label}
                    </div>
                  </div>
                  <JourneySceneIllustration kind={scene.kind} />
                </div>
                <div className="mt-2 flex items-baseline justify-between border-t border-[#EAE5DC] pt-2 text-xs">
                  <span className="font-semibold text-[#202D35] tabular-nums">
                    {row.status === 'missing'
                      ? 'No Accounts'
                      : formatInrAmount(row.revenueInr, unit)}
                  </span>
                  <span className="font-mono-code text-[10px] text-[#6D7A82]">
                    {scene.filingIds.slice(0, 2).join(', ')}
                  </span>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
