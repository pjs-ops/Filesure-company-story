import { useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, FileCheck2 } from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useCountUp } from '../hooks/useCountUp';
import { prefersReducedMotion, useInViewReveal } from '../hooks/useInViewReveal';
import type { CompanyStoryModel, FinancialYearRow } from '../types/filing';
import {
  formatInrAmount,
  formatIsoDate,
  formatPercent,
  inrToDisplayValue,
  type DisplayUnit,
} from '../utils/formatters';
import { buildStoryLensForYear } from '../utils/storyLens';

interface ChapterFinancialJourneyProps {
  model: CompanyStoryModel;
  unit: DisplayUnit;
  selectedFy: string;
  onSelectFy: (fy: string) => void;
}

interface ChartDatum {
  fy: string;
  revenue: number | null;
  profit: number | null;
  row: FinancialYearRow;
}

export function ChapterFinancialJourney({
  model,
  unit,
  selectedFy,
  onSelectFy,
}: ChapterFinancialJourneyProps) {
  const { ref, isVisible } = useInViewReveal<HTMLElement>(0.08);
  const [showOriginal, setShowOriginal] = useState(true);
  const reduceMotion = prefersReducedMotion();

  const rows = model.financialYears;
  const currentIdx = rows.findIndex((r) => r.financialYear === selectedFy);
  const lens = buildStoryLensForYear(model, selectedFy, unit);

  const animatedRevenue = useCountUp(
    !lens || lens.row.status === 'missing' ? null : lens.row.revenueInr,
    520
  );
  const animatedProfit = useCountUp(
    !lens || lens.row.status === 'missing' ? null : lens.row.profitInr,
    520
  );
  const animatedMargin = useCountUp(
    !lens || lens.row.status === 'missing' ? null : lens.row.marginPct,
    520
  );

  if (rows.length === 0 || !lens) return null;

  const maxRevenueInr = Math.max(
    ...rows.map((r) => (r.revenueInr && r.revenueInr > 0 ? r.revenueInr : 0)),
    1
  );

  const unitLabel = unit === 'crores' ? '₹ Crores' : '₹ Lakhs';

  const chartData: ChartDatum[] = rows.map((row) => ({
    fy: row.financialYear,
    revenue:
      row.revenueInr !== null
        ? Number(inrToDisplayValue(row.revenueInr, unit).toFixed(2))
        : null,
    profit:
      row.profitInr !== null
        ? Number(inrToDisplayValue(row.profitInr, unit).toFixed(2))
        : null,
    row,
  }));

  const handleKeyStep = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight' && idx < rows.length - 1) {
      e.preventDefault();
      onSelectFy(rows[idx + 1].financialYear);
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      onSelectFy(rows[idx - 1].financialYear);
    }
  };

  const {
    row,
    headline,
    factualSummary,
    normalizationNotes,
    activeAccounts,
    supersededAccounts,
    alternativeReading,
  } = lens;

  return (
    <section
      ref={ref}
      id="chapter-financial-journey"
      aria-labelledby="chapter-financial-heading"
      className="scroll-mt-16 border-b border-[#1E2028] bg-[#070709] py-20 sm:py-28"
    >
      <div
        className={`mx-auto max-w-6xl space-y-10 px-5 transition-all duration-700 sm:px-10 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
      >
        {/* Chapter Header + Year Stepper */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#1E2028] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono-code text-xs tracking-[0.2em] text-[#C88D55] uppercase">
              Chapter III · The Financial Journey
            </p>
            <h2
              id="chapter-financial-heading"
              className="font-cinema mt-2 text-3xl font-medium text-[#F5F2EB] sm:text-5xl"
            >
              Nine Years in Motion
            </h2>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => currentIdx > 0 && onSelectFy(rows[currentIdx - 1].financialYear)}
              disabled={currentIdx <= 0}
              aria-label="Previous financial year"
              className="inline-flex h-9 w-9 items-center justify-center rounded border border-[#262830] bg-[#101114] text-[#F5F2EB] transition-colors hover:border-[#C88D55] disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-mono-code min-w-[96px] text-center text-xs font-semibold text-[#C88D55] tabular-nums">
              FY {selectedFy}
            </span>
            <button
              type="button"
              onClick={() =>
                currentIdx >= 0 &&
                currentIdx < rows.length - 1 &&
                onSelectFy(rows[currentIdx + 1].financialYear)
              }
              disabled={currentIdx < 0 || currentIdx >= rows.length - 1}
              aria-label="Next financial year"
              className="inline-flex h-9 w-9 items-center justify-center rounded border border-[#262830] bg-[#101114] text-[#F5F2EB] transition-colors hover:border-[#C88D55] disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Quick Year Selector Strip (Touch-Friendly for Mobile & Tablet) */}
        <div
          className="flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0"
          role="tablist"
          aria-label="Select financial year"
        >
          {rows.map((r) => {
            const isSelected = r.financialYear === selectedFy;
            return (
              <button
                key={r.financialYear}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectFy(r.financialYear)}
                className={`font-mono-code shrink-0 rounded border px-2.5 py-1.5 text-xs transition-colors tabular-nums ${
                  isSelected
                    ? 'border-[#C88D55] bg-[#18191E] font-semibold text-[#F5F2EB]'
                    : 'border-[#262830] bg-[#101114] text-[#78736A] hover:border-[#3E404A] hover:text-[#F5F2EB]'
                }`}
              >
                {r.financialYear}
              </button>
            );
          })}
        </div>

        {/* Oversized Animated Financial Typography Stage */}
        <div
          key={selectedFy}
          className="animate-cinema-fade grid grid-cols-1 gap-8 rounded-lg border border-[#1E2028] bg-[#101114] p-6 sm:p-8 lg:grid-cols-12"
        >
          <div className="space-y-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono-code text-xs font-semibold text-[#C88D55]">
                FY {selectedFy}
              </span>
              <span className="text-[#3E404A]">·</span>
              <span className="text-sm font-medium text-[#B5B0A6]">{headline}</span>
              {row.filingId && (
                <span className="font-mono-code rounded border border-[#262830] bg-[#070709] px-2 py-0.5 text-[11px] text-[#F5F2EB]">
                  {row.filingId}
                </span>
              )}
            </div>

            {row.status === 'missing' ? (
              <div className="rounded border border-dashed border-[#C88D55]/50 bg-[#070709] p-6">
                <div className="font-cinema text-3xl text-[#C88D55] sm:text-4xl">
                  Accounts Missing
                </div>
                <p className="mt-2 text-sm text-[#B5B0A6]">
                  No annual Accounts filing was supplied for FY 2020–21. This interruption
                  is preserved without interpolating values.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <div className="font-mono-code text-[11px] tracking-wider text-[#78736A] uppercase">
                    Reported Revenue
                  </div>
                  <div className="font-cinema mt-1 text-4xl font-medium text-[#F5F2EB] tabular-nums sm:text-5xl">
                    {formatInrAmount(animatedRevenue, unit)}
                  </div>
                  {row.hasScaleAnomaly && (
                    <div className="mt-1.5 text-xs font-medium text-[#C88D55]">
                      Sharp contraction flagged (reported in {row.rawUnit})
                    </div>
                  )}
                </div>

                <div>
                  <div className="font-mono-code text-[11px] tracking-wider text-[#78736A] uppercase">
                    Net Profit / Loss
                  </div>
                  <div
                    className={`font-cinema mt-1 text-4xl font-medium tabular-nums sm:text-5xl ${
                      (row.profitInr ?? 0) < 0 ? 'text-[#C45B5B]' : 'text-[#629E82]'
                    }`}
                  >
                    {formatInrAmount(animatedProfit, unit)}
                  </div>
                  <div className="mt-1.5 text-xs text-[#B5B0A6] tabular-nums">
                    Margin: {formatPercent(animatedMargin)}
                  </div>
                </div>
              </div>
            )}

            {/* Factual Story */}
            <ul className="space-y-2 border-t border-[#1E2028] pt-5 text-sm leading-relaxed text-[#B5B0A6]">
              {factualSummary.map((line, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C88D55]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            {/* Revised S1171 vs Original S1166 */}
            {supersededAccounts.length > 0 && activeAccounts && (
              <div className="rounded border border-[#4B7F67]/40 bg-[#4B7F67]/10 p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#F5F2EB]">
                    <FileCheck2 className="h-4 w-4 text-[#629E82]" />
                    Revised Filing {activeAccounts.id} Supersedes {supersededAccounts[0].id}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowOriginal((v) => !v)}
                    className="inline-flex items-center gap-1 text-[#C88D55] hover:underline"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {showOriginal ? 'Hide original' : 'Inspect original'}
                  </button>
                </div>
                {showOriginal && (
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded border border-[#262830] bg-[#070709] p-3">
                      <div className="text-[#78736A]">Original ({supersededAccounts[0].id})</div>
                      <div className="mt-1 text-[#F5F2EB] tabular-nums">
                        Rev {formatInrAmount(supersededAccounts[0].revenueInr, unit)} · Profit{' '}
                        {formatInrAmount(supersededAccounts[0].profitInr, unit)}
                      </div>
                    </div>
                    <div className="rounded border border-[#4B7F67]/50 bg-[#070709] p-3">
                      <div className="text-[#629E82]">Revised ({activeAccounts.id})</div>
                      <div className="mt-1 text-[#F5F2EB] tabular-nums">
                        Rev {formatInrAmount(activeAccounts.revenueInr, unit)} · Profit{' '}
                        {formatInrAmount(activeAccounts.profitInr, unit)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {alternativeReading && (
              <div className="rounded border border-[#C88D55]/40 bg-[#C88D55]/10 p-4 text-xs">
                <div className="font-semibold text-[#DDA16B]">
                  Alternative Reading (Unverified)
                </div>
                <p className="mt-1 leading-relaxed text-[#B5B0A6]">
                  {alternativeReading.note}
                </p>
              </div>
            )}

            {normalizationNotes.length > 0 && (
              <div className="rounded border border-[#262830] bg-[#070709] p-3.5 text-xs text-[#B5B0A6]">
                <div className="font-mono-code text-[10px] tracking-wider text-[#78736A] uppercase">
                  Data Handling Note
                </div>
                <ul className="mt-1.5 space-y-1">
                  {normalizationNotes.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right: Morphing SVG Revenue Silhouette */}
          <div className="flex flex-col justify-between rounded border border-[#1E2028] bg-[#070709] p-4 lg:col-span-5">
            <div className="font-mono-code text-[10px] tracking-wider text-[#78736A] uppercase">
              Interactive Revenue Silhouette ({unitLabel})
            </div>

            <svg
              viewBox="0 0 380 210"
              className="my-3 w-full overflow-visible"
              role="img"
              aria-label="Interactive revenue silhouette across nine financial years"
            >
              <line x1="12" y1="176" x2="368" y2="176" stroke="#262830" strokeWidth="1" />
              {rows.map((r, idx) => {
                const colW = 36;
                const gap = 4;
                const x = 14 + idx * (colW + gap);
                const isSelected = r.financialYear === selectedFy;
                const isMissing = r.status === 'missing';
                const isLoss = r.profitInr !== null && r.profitInr < 0;

                const barH =
                  r.revenueInr && r.revenueInr > 0
                    ? Math.max(8, Math.round((r.revenueInr / maxRevenueInr) * 145))
                    : 0;
                const y = 176 - barH;

                let fill = '#4B7F67';
                if (isLoss) fill = '#C45B5B';
                if (r.hasScaleAnomaly) fill = '#C88D55';

                return (
                  <g
                    key={r.financialYear}
                    className="cursor-pointer"
                    tabIndex={0}
                    role="button"
                    aria-pressed={isSelected}
                    aria-label={`Select FY ${r.financialYear}`}
                    onClick={() => onSelectFy(r.financialYear)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectFy(r.financialYear);
                      } else {
                        handleKeyStep(e, idx);
                      }
                    }}
                  >
                    {isMissing ? (
                      <rect
                        x={x + 6}
                        y="112"
                        width={colW - 12}
                        height="64"
                        fill="none"
                        stroke="#C88D55"
                        strokeWidth="1.2"
                        strokeDasharray="3 3"
                        opacity={isSelected ? 1 : 0.55}
                      />
                    ) : (
                      <rect
                        x={x + 4}
                        y={y}
                        width={colW - 8}
                        height={barH}
                        rx="2"
                        fill={fill}
                        fillOpacity={isSelected ? 1 : 0.35}
                        stroke={isSelected ? '#F5F2EB' : 'none'}
                        strokeWidth={isSelected ? 1.5 : 0}
                        className="transition-all duration-500 ease-out"
                      />
                    )}
                    <text
                      x={x + colW / 2}
                      y="194"
                      textAnchor="middle"
                      fontSize="9"
                      fill={isSelected ? '#F5F2EB' : '#78736A'}
                      className="font-mono-code"
                    >
                      {r.financialYear.slice(2)}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1E2028] pt-3 text-[11px] text-[#78736A]">
              <span>Green: Profit · Red: Loss · Copper: Anomaly</span>
              <span className="font-mono-code">Use ← / → keys</span>
            </div>
          </div>
        </div>

        {/* Accurate Multi-Year Recharts Comparison */}
        <div className="rounded-lg border border-[#1E2028] bg-[#101114] p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono-code text-xs text-[#B5B0A6]">
              Exact Financial Comparison ({unitLabel})
            </span>
            <div className="flex items-center gap-4 text-xs text-[#78736A]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#4B7F67]" /> Revenue
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-[#F5F2EB]" /> Net Profit
              </span>
            </div>
          </div>

          <div className="h-64 w-full sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={chartData}
                margin={{ top: 10, right: 10, left: 0, bottom: 4 }}
                onClick={(state) => {
                  const clickedFy = state?.activeLabel;
                  if (typeof clickedFy === 'string') onSelectFy(clickedFy);
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2028" vertical={false} />
                <ReferenceLine y={0} stroke="#3E404A" strokeWidth={1} />
                <XAxis
                  dataKey="fy"
                  interval={0}
                  tick={{ fontSize: 10, fill: '#B5B0A6' }}
                  axisLine={{ stroke: '#262830' }}
                  tickLine={false}
                  angle={-25}
                  textAnchor="end"
                  height={44}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#78736A' }}
                  axisLine={false}
                  tickLine={false}
                  width={56}
                  tickFormatter={(v: number) => `₹${v}`}
                />
                <Tooltip
                  cursor={{ fill: '#C88D55', fillOpacity: 0.06 }}
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    const datum = payload[0].payload as ChartDatum;
                    const r = datum.row;
                    return (
                      <div className="rounded border border-[#262830] bg-[#070709] p-3 text-xs shadow-xl">
                        <div className="flex items-center justify-between gap-4 font-semibold text-[#F5F2EB]">
                          <span>FY {r.financialYear}</span>
                          {r.filingId && (
                            <span className="font-mono-code text-[#C88D55]">
                              {r.filingId}
                            </span>
                          )}
                        </div>
                        {r.status === 'missing' ? (
                          <p className="mt-1.5 text-[#C88D55]">Missing Accounts filing</p>
                        ) : (
                          <div className="mt-1.5 space-y-1 text-[#B5B0A6] tabular-nums">
                            <div>
                              Revenue:{' '}
                              <strong className="text-[#F5F2EB]">
                                {formatInrAmount(r.revenueInr, unit)}
                              </strong>
                            </div>
                            <div>
                              Profit:{' '}
                              <strong
                                className={
                                  (r.profitInr ?? 0) < 0
                                    ? 'text-[#C45B5B]'
                                    : 'text-[#629E82]'
                                }
                              >
                                {formatInrAmount(r.profitInr, unit)}
                              </strong>
                            </div>
                            {r.filedDate && (
                              <div className="text-[11px] text-[#78736A]">
                                Filed {formatIsoDate(r.filedDate)}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey="revenue"
                  name="Revenue"
                  radius={[2, 2, 0, 0]}
                  maxBarSize={42}
                  className="cursor-pointer"
                  isAnimationActive={!reduceMotion}
                  animationDuration={800}
                >
                  {chartData.map((entry) => {
                    const isSelected = entry.fy === selectedFy;
                    const fill = entry.row.hasScaleAnomaly ? '#C88D55' : '#4B7F67';
                    return (
                      <Cell
                        key={entry.fy}
                        fill={fill}
                        fillOpacity={isSelected ? 0.95 : 0.38}
                        stroke={isSelected ? '#F5F2EB' : 'none'}
                        strokeWidth={isSelected ? 1.5 : 0}
                      />
                    );
                  })}
                </Bar>
                <Line
                  type="monotone"
                  dataKey="profit"
                  name="Net Profit"
                  stroke="#F5F2EB"
                  strokeWidth={2}
                  dot={{ r: 3.5, fill: '#F5F2EB', strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: '#C88D55', stroke: '#070709', strokeWidth: 2 }}
                  connectNulls={false}
                  isAnimationActive={!reduceMotion}
                  animationDuration={950}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
