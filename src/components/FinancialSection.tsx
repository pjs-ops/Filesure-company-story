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
import { prefersReducedMotion, useInViewReveal } from '../hooks/useInViewReveal';
import type { FinancialYearRow } from '../types/filing';
import {
  formatInrAmount,
  formatIsoDate,
  formatPercent,
  inrToDisplayValue,
  type DisplayUnit,
} from '../utils/formatters';

interface FinancialSectionProps {
  financialYears: FinancialYearRow[];
  unit: DisplayUnit;
  selectedFy: string;
  onSelectFy: (fy: string) => void;
}

interface ChartDatum {
  fy: string;
  shortFy: string;
  revenue: number | null;
  profit: number | null;
  row: FinancialYearRow;
}

export function FinancialSection({
  financialYears,
  unit,
  selectedFy,
  onSelectFy,
}: FinancialSectionProps) {
  const unitLabel = unit === 'crores' ? '₹ Crores' : '₹ Lakhs';
  const { ref: sectionRef, isVisible } = useInViewReveal<HTMLElement>(0.1);
  const reduceMotion = prefersReducedMotion();

  const chartData: ChartDatum[] = financialYears.map((row) => ({
    fy: row.financialYear,
    shortFy: row.financialYear,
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

  return (
    <section
      ref={sectionRef}
      id="financial-overview"
      aria-labelledby="financial-overview-heading"
      className="scroll-mt-16 space-y-6"
    >
      <div className="flex flex-col justify-between gap-2 border-b border-[#E2DDD3] pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-[#47766F] uppercase">
            Financial Performance
          </p>
          <h2
            id="financial-overview-heading"
            className="font-editorial mt-0.5 text-2xl font-medium tracking-tight text-[#202D35]"
          >
            Revenue &amp; Net Profit Trajectory
          </h2>
        </div>
        <p className="text-xs text-[#5C6970]">
          Select any year on the chart or table to inspect it in{' '}
          <span className="font-medium text-[#202D35]">The Story Lens</span>.
        </p>
      </div>

      {financialYears.length === 0 ? (
        <div className="rounded-lg border border-[#E2DDD3] bg-[#FCFBF8] p-8 text-center text-sm text-[#5C6970]">
          No annual accounts filings are available in this dataset.
        </div>
      ) : (
        <>
          {/* Centerpiece Chart */}
          <div
            className={`rounded-lg border border-[#E2DDD3] bg-[#FCFBF8] p-4 transition-all duration-500 sm:p-6 ${
              isVisible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
            }`}
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-medium text-[#5C6970]">
                Normalized figures in <strong className="text-[#202D35]">{unitLabel}</strong>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#4A5861]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#47766F]" />
                  Revenue (selected)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#B98761]" />
                  Unit anomaly
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-4 bg-[#202D35]" />
                  Net Profit
                </span>
              </div>
            </div>

            <div className="h-72 w-full sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={chartData}
                  margin={{ top: 12, right: 12, left: 0, bottom: 4 }}
                  onClick={(state) => {
                    const clickedFy = state?.activeLabel;
                    if (typeof clickedFy === 'string') {
                      const match = chartData.find((d) => d.shortFy === clickedFy);
                      if (match) onSelectFy(match.fy);
                    }
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6E1D7" vertical={false} />
                  <ReferenceLine y={0} stroke="#C8C1B4" strokeWidth={1} />
                  <XAxis
                    dataKey="shortFy"
                    interval={0}
                    tick={{ fontSize: 10, fill: '#4A5861' }}
                    axisLine={{ stroke: '#D5CFC3' }}
                    tickLine={false}
                    angle={-25}
                    textAnchor="end"
                    height={44}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#5C6970' }}
                    axisLine={false}
                    tickLine={false}
                    width={58}
                    tickFormatter={(v: number) => `₹${v}`}
                  />
                  <Tooltip
                    cursor={{ fill: '#202D35', fillOpacity: 0.04 }}
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const datum = payload[0].payload as ChartDatum;
                      const r = datum.row;
                      return (
                        <div className="rounded-md border border-[#DCD6CA] bg-[#FCFBF8] p-3 text-xs shadow-sm">
                          <div className="flex items-center justify-between gap-4 font-semibold text-[#202D35]">
                            <span>FY {r.financialYear}</span>
                            {r.filingId && (
                              <span className="font-mono-code font-normal text-[#5C6970]">
                                {r.filingId}
                              </span>
                            )}
                          </div>
                          {r.status === 'missing' ? (
                            <p className="mt-1.5 text-[#8A5A36]">
                              Missing Accounts filing — click to inspect governance events.
                            </p>
                          ) : (
                            <div className="mt-1.5 space-y-1 text-[#4A5861] tabular-nums">
                              <div>
                                Revenue:{' '}
                                <strong className="text-[#202D35]">
                                  {formatInrAmount(r.revenueInr, unit)}
                                </strong>
                              </div>
                              <div>
                                Net Profit:{' '}
                                <strong className="text-[#202D35]">
                                  {formatInrAmount(r.profitInr, unit)}
                                </strong>
                              </div>
                              <div>
                                Margin:{' '}
                                <strong className="text-[#202D35]">
                                  {formatPercent(r.marginPct)}
                                </strong>
                              </div>
                              {r.status === 'revised' && (
                                <div className="pt-1 text-[#47766F]">
                                  Revised (supersedes {r.supersededFilingId})
                                </div>
                              )}
                              {r.hasScaleAnomaly && (
                                <div className="pt-1 font-medium text-[#9A6A45]">
                                  Reported in &ldquo;{r.rawUnit}&rdquo; — flagged for unit review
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
                    radius={[3, 3, 0, 0]}
                    maxBarSize={44}
                    className="cursor-pointer"
                    isAnimationActive={!reduceMotion}
                    animationDuration={800}
                  >
                    {chartData.map((entry) => {
                      const isSelected = entry.fy === selectedFy;
                      const isAnomaly = entry.row.hasScaleAnomaly;
                      const fill = isAnomaly ? '#B98761' : '#47766F';
                      const fillOpacity = isAnomaly
                        ? isSelected
                          ? 1
                          : 0.65
                        : isSelected
                          ? 1
                          : 0.42;
                      return (
                        <Cell
                          key={entry.fy}
                          fill={fill}
                          fillOpacity={fillOpacity}
                          stroke={isSelected ? '#202D35' : 'none'}
                          strokeWidth={isSelected ? 1.5 : 0}
                        />
                      );
                    })}
                  </Bar>
                  <Line
                    type="monotone"
                    dataKey="profit"
                    name="Net Profit"
                    stroke="#202D35"
                    strokeWidth={2}
                    dot={{ r: 3.5, fill: '#202D35', strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: '#47766F', stroke: '#FCFBF8', strokeWidth: 2 }}
                    connectNulls={false}
                    isAnimationActive={!reduceMotion}
                    animationDuration={950}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Mobile Financial List */}
          <div className="divide-y divide-[#EAE5DC] rounded-lg border border-[#E2DDD3] bg-[#FCFBF8] md:hidden">
            {financialYears.map((row) => {
              const isMissing = row.status === 'missing';
              const isSelected = row.financialYear === selectedFy;
              return (
                <button
                  key={row.financialYear}
                  type="button"
                  onClick={() => onSelectFy(row.financialYear)}
                  className={`block w-full px-4 py-3.5 text-left transition-colors ${
                    isSelected ? 'bg-[#47766F]/10' : 'hover:bg-[#F6F4EF]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {isSelected && (
                        <span className="h-2 w-2 rounded-full bg-[#47766F]" />
                      )}
                      <span className="text-sm font-semibold text-[#202D35]">
                        FY {row.financialYear}
                      </span>
                    </div>
                    {row.filingId && (
                      <span className="font-mono-code text-[11px] text-[#5C6970]">
                        {row.filingId}
                      </span>
                    )}
                  </div>

                  {isMissing ? (
                    <div className="mt-1.5 text-xs text-[#6D7A82]">
                      Missing Accounts filing
                    </div>
                  ) : (
                    <div className="mt-2 grid grid-cols-3 gap-2 text-xs tabular-nums">
                      <div>
                        <div className="text-[10px] text-[#6D7A82] uppercase">Rev</div>
                        <div className="font-medium text-[#202D35]">
                          {formatInrAmount(row.revenueInr, unit)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#6D7A82] uppercase">Profit</div>
                        <div
                          className={`font-medium ${
                            (row.profitInr ?? 0) < 0 ? 'text-[#9A4A3A]' : 'text-[#202D35]'
                          }`}
                        >
                          {formatInrAmount(row.profitInr, unit)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[#6D7A82] uppercase">Margin</div>
                        <div className="font-medium text-[#4A5861]">
                          {formatPercent(row.marginPct)}
                        </div>
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Desktop Interactive Financial Table */}
          <div className="hidden overflow-x-auto rounded-lg border border-[#E2DDD3] bg-[#FCFBF8] md:block">
            <table className="w-full min-w-[660px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2DDD3] bg-[#F2EFE8] text-[11px] font-semibold tracking-wider text-[#5C6970] uppercase">
                  <th className="px-4 py-3">Financial Year</th>
                  <th className="px-4 py-3 text-right">Revenue</th>
                  <th className="px-4 py-3 text-right">Net Profit</th>
                  <th className="px-4 py-3 text-right">Margin</th>
                  <th className="px-4 py-3 text-right">YoY Rev</th>
                  <th className="px-4 py-3">Filing ID</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE5DC]">
                {financialYears.map((row) => {
                  const isMissing = row.status === 'missing';
                  const isSelected = row.financialYear === selectedFy;
                  return (
                    <tr
                      key={row.financialYear}
                      onClick={() => onSelectFy(row.financialYear)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#47766F]/10'
                          : isMissing
                            ? 'bg-[#F6F4EF]/70 text-[#6D7A82] hover:bg-[#EFECE4]'
                            : 'hover:bg-[#F6F4EF]'
                      }`}
                    >
                      <td className="px-4 py-3 font-medium text-[#202D35]">
                        <div className="flex items-center gap-2">
                          {isSelected && (
                            <span
                              className="h-2 w-2 rounded-full bg-[#47766F]"
                              aria-hidden="true"
                            />
                          )}
                          <span>FY {row.financialYear}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-[#202D35] tabular-nums">
                        {isMissing ? '—' : formatInrAmount(row.revenueInr, unit)}
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-medium tabular-nums ${
                          (row.profitInr ?? 0) < 0 ? 'text-[#9A4A3A]' : 'text-[#202D35]'
                        }`}
                      >
                        {isMissing ? '—' : formatInrAmount(row.profitInr, unit)}
                      </td>
                      <td className="px-4 py-3 text-right text-[#4A5861] tabular-nums">
                        {isMissing ? '—' : formatPercent(row.marginPct)}
                      </td>
                      <td className="px-4 py-3 text-right text-[#4A5861] tabular-nums">
                        {row.hasScaleAnomaly ? (
                          <span className="text-[#9A6A45]">Flagged</span>
                        ) : row.yoyRevenuePct !== null ? (
                          formatPercent(row.yoyRevenuePct, { signed: true })
                        ) : (
                          <span className="text-[#9AA3A8]">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono-code text-xs text-[#4A5861]">
                        {row.filingId ? (
                          <div>
                            <span>{row.filingId}</span>
                            {row.filedDate && (
                              <div className="font-sans text-[11px] text-[#78848B]">
                                {formatIsoDate(row.filedDate)}
                              </div>
                            )}
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {isMissing && (
                          <span className="inline-flex rounded border border-[#D5CFC3] bg-[#F6F4EF] px-2 py-0.5 font-medium text-[#5C6970]">
                            Missing filing
                          </span>
                        )}
                        {row.status === 'revised' && (
                          <span className="inline-flex rounded border border-[#47766F]/30 bg-[#47766F]/10 px-2 py-0.5 font-medium text-[#355A54]">
                            Revised · {row.supersededFilingId}
                          </span>
                        )}
                        {row.hasScaleAnomaly && (
                          <span className="inline-flex rounded border border-[#B98761]/40 bg-[#B98761]/15 px-2 py-0.5 font-medium text-[#7D5333]">
                            Unit anomaly ({row.rawUnit})
                          </span>
                        )}
                        {row.missingValuesNote && (
                          <span className="inline-flex rounded border border-[#B98761]/40 bg-[#B98761]/15 px-2 py-0.5 font-medium text-[#7D5333]">
                            {row.missingValuesNote}
                          </span>
                        )}
                        {row.status === 'reported' &&
                          !row.hasScaleAnomaly &&
                          !row.missingValuesNote && (
                            <span className="text-[#6D7A82]">
                              {row.yoyNote ? row.yoyNote : `Reported (${row.rawUnit})`}
                            </span>
                          )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
