import { useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, FileCheck2, Info } from 'lucide-react';
import { useCountUp } from '../hooks/useCountUp';
import type { CompanyStoryModel } from '../types/filing';
import {
  formatInrAmount,
  formatIsoDate,
  formatPercent,
  type DisplayUnit,
} from '../utils/formatters';
import { buildStoryLensForYear } from '../utils/storyLens';

interface StoryLensProps {
  model: CompanyStoryModel;
  unit: DisplayUnit;
  selectedFy: string;
  onSelectFy: (fy: string) => void;
}

export function StoryLens({ model, unit, selectedFy, onSelectFy }: StoryLensProps) {
  const [showOriginalValues, setShowOriginalValues] = useState(true);

  const lens = buildStoryLensForYear(model, selectedFy, unit);
  const fyList = model.financialYears.map((r) => r.financialYear);
  const currentIdx = fyList.indexOf(selectedFy);

  const animatedRevenue = useCountUp(
    !lens || lens.row.status === 'missing' ? null : lens.row.revenueInr
  );
  const animatedProfit = useCountUp(
    !lens || lens.row.status === 'missing' ? null : lens.row.profitInr
  );
  const animatedMargin = useCountUp(
    !lens || lens.row.status === 'missing' ? null : lens.row.marginPct
  );

  if (!lens) return null;

  const {
    row,
    headline,
    relatedFilings,
    activeAccounts,
    supersededAccounts,
    factualSummary,
    normalizationNotes,
    alternativeReading,
  } = lens;

  return (
    <section
      id="story-lens"
      aria-labelledby="story-lens-heading"
      className="scroll-mt-16 rounded-lg border border-[#D5CFC3] bg-[#FCFBF8] shadow-[0_1px_2px_rgba(32,45,53,0.04)]"
    >
      {/* Top Bar of Story Lens */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2DDD3] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-[#47766F] uppercase">
            The Story Lens · FY {selectedFy}
          </p>
          <h2
            id="story-lens-heading"
            className="font-editorial mt-0.5 text-xl font-medium text-[#202D35]"
          >
            {headline}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => currentIdx > 0 && onSelectFy(fyList[currentIdx - 1])}
            disabled={currentIdx <= 0}
            aria-label="Previous financial year"
            className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#D5CFC3] bg-[#F6F4EF] text-[#202D35] transition-colors hover:bg-[#EAE5DC] disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[84px] text-center text-xs font-semibold text-[#202D35] tabular-nums">
            FY {selectedFy}
          </span>
          <button
            type="button"
            onClick={() =>
              currentIdx >= 0 &&
              currentIdx < fyList.length - 1 &&
              onSelectFy(fyList[currentIdx + 1])
            }
            disabled={currentIdx < 0 || currentIdx >= fyList.length - 1}
            aria-label="Next financial year"
            className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#D5CFC3] bg-[#F6F4EF] text-[#202D35] transition-colors hover:bg-[#EAE5DC] disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Touch-friendly Financial Year Selector */}
      <div className="border-b border-[#EAE5DC] bg-[#F6F4EF]/60 px-4 py-2.5 sm:px-6">
        <div
          className="flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0"
          role="tablist"
          aria-label="Select financial year for Story Lens"
        >
          {model.financialYears.map((fyRow) => {
            const isSelected = fyRow.financialYear === selectedFy;
            const hasFlag =
              fyRow.status === 'missing' ||
              fyRow.status === 'revised' ||
              fyRow.hasScaleAnomaly;
            return (
              <button
                key={fyRow.financialYear}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectFy(fyRow.financialYear)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors tabular-nums ${
                  isSelected
                    ? 'bg-[#202D35] text-[#FCFBF8]'
                    : 'border border-[#DCD6CA] bg-[#FCFBF8] text-[#4A5861] hover:border-[#47766F] hover:text-[#202D35]'
                }`}
              >
                <span>{fyRow.financialYear}</span>
                {hasFlag && (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      fyRow.status === 'revised' ? 'bg-[#47766F]' : 'bg-[#B98761]'
                    }`}
                    title={
                      fyRow.status === 'missing'
                        ? 'Missing accounts'
                        : fyRow.status === 'revised'
                          ? 'Revised accounts'
                          : 'Unit anomaly'
                    }
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lens Body */}
      <div
        key={selectedFy}
        className="animate-subtle-fade grid grid-cols-1 divide-y divide-[#EAE5DC] lg:grid-cols-12 lg:divide-x lg:divide-y-0"
      >
        {/* Left: Financial Snapshot + Factual Story */}
        <div className="space-y-5 p-5 sm:p-6 lg:col-span-7">
          <div className="grid grid-cols-2 gap-4 rounded-md border border-[#EAE5DC] bg-[#F6F4EF]/70 p-4 sm:grid-cols-3">
            <div>
              <div className="text-[11px] font-medium tracking-wider text-[#6D7A82] uppercase">
                Revenue
              </div>
              <div className="mt-1 text-lg font-semibold text-[#202D35] tabular-nums">
                {row.status === 'missing' ? 'Missing' : formatInrAmount(animatedRevenue, unit)}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium tracking-wider text-[#6D7A82] uppercase">
                Net Profit
              </div>
              <div
                className={`mt-1 text-lg font-semibold tabular-nums ${
                  (row.profitInr ?? 0) < 0 ? 'text-[#9A4A3A]' : 'text-[#202D35]'
                }`}
              >
                {row.status === 'missing' ? 'Missing' : formatInrAmount(animatedProfit, unit)}
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <div className="text-[11px] font-medium tracking-wider text-[#6D7A82] uppercase">
                Net Margin
              </div>
              <div className="mt-1 text-lg font-semibold text-[#202D35] tabular-nums">
                {row.status === 'missing' ? '—' : formatPercent(animatedMargin)}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#5C6970] uppercase">
              What Happened in FY {selectedFy}
            </h3>
            <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#202D35]">
              {factualSummary.map((line, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#47766F]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Original vs Revised Inspector */}
          {supersededAccounts.length > 0 && activeAccounts && (
            <div className="rounded-md border border-[#47766F]/30 bg-[#47766F]/5 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#202D35]">
                  <FileCheck2 className="h-4 w-4 text-[#47766F]" />
                  <span>Revised Accounts Comparison</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowOriginalValues((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#47766F] hover:underline"
                >
                  <Eye className="h-3.5 w-3.5" />
                  {showOriginalValues ? 'Hide original figures' : 'Inspect original figures'}
                </button>
              </div>

              {showOriginalValues && (
                <div className="animate-subtle-fade mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {supersededAccounts.map((orig) => (
                    <div
                      key={orig.id}
                      className="rounded border border-[#DCD6CA] bg-[#FCFBF8] p-3 text-xs"
                    >
                      <div className="flex items-center justify-between text-[#5C6970]">
                        <span>Original (Superseded)</span>
                        <span className="font-mono-code font-medium text-[#202D35]">
                          {orig.id}
                        </span>
                      </div>
                      <div className="mt-1.5 space-y-0.5 text-[#4A5861] tabular-nums">
                        <div>
                          Revenue:{' '}
                          <strong className="text-[#202D35]">
                            {formatInrAmount(orig.revenueInr, unit)}
                          </strong>
                        </div>
                        <div>
                          Profit:{' '}
                          <strong className="text-[#202D35]">
                            {formatInrAmount(orig.profitInr, unit)}
                          </strong>
                        </div>
                        <div className="text-[11px] text-[#78848B]">
                          Filed {formatIsoDate(orig.normalizedDate)}
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="rounded border border-[#47766F]/40 bg-[#FCFBF8] p-3 text-xs">
                    <div className="flex items-center justify-between text-[#355A54]">
                      <span className="font-medium">Revised (Primary Series)</span>
                      <span className="font-mono-code font-semibold">
                        {activeAccounts.id}
                      </span>
                    </div>
                    <div className="mt-1.5 space-y-0.5 text-[#4A5861] tabular-nums">
                      <div>
                        Revenue:{' '}
                        <strong className="text-[#202D35]">
                          {formatInrAmount(activeAccounts.revenueInr, unit)}
                        </strong>
                      </div>
                      <div>
                        Profit:{' '}
                        <strong className="text-[#202D35]">
                          {formatInrAmount(activeAccounts.profitInr, unit)}
                        </strong>
                      </div>
                      <div className="text-[11px] text-[#78848B]">
                        Filed {formatIsoDate(activeAccounts.normalizedDate)}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Filing Evidence & Normalization Handling */}
        <div className="space-y-5 p-5 sm:p-6 lg:col-span-5">
          <div>
            <h3 className="text-xs font-semibold tracking-wider text-[#5C6970] uppercase">
              Filing Evidence ({relatedFilings.length})
            </h3>
            {relatedFilings.length === 0 ? (
              <p className="mt-2 text-xs text-[#6D7A82]">
                No filings recorded for FY {selectedFy}.
              </p>
            ) : (
              <ul className="mt-2.5 divide-y divide-[#EAE5DC] rounded-md border border-[#EAE5DC] bg-[#F6F4EF]/50">
                {relatedFilings.map((f) => (
                  <li
                    key={`${f.id}-${f.index}`}
                    className="flex items-start justify-between gap-3 px-3 py-2.5 text-xs"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono-code font-medium text-[#202D35]">
                          {f.id}
                        </span>
                        <span className="font-medium text-[#202D35]">{f.form}</span>
                        {f.status !== 'active' && (
                          <span className="rounded bg-[#EAE5DC] px-1.5 py-0.5 text-[10px] font-medium text-[#5C6970]">
                            {f.status}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-[#5C6970]">{f.summary}</div>
                    </div>
                    <span className="shrink-0 text-[11px] text-[#78848B] tabular-nums">
                      {formatIsoDate(f.normalizedDate)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {normalizationNotes.length > 0 && (
            <div>
              <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#5C6970] uppercase">
                <Info className="h-3.5 w-3.5 text-[#47766F]" />
                <span>Normalization &amp; Handling</span>
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#4A5861]">
                {normalizationNotes.map((note, idx) => (
                  <li key={idx} className="rounded border border-[#EAE5DC] bg-[#F6F4EF]/60 px-3 py-2">
                    {note}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {alternativeReading && (
            <div className="rounded-md border border-[#B98761]/40 bg-[#B98761]/10 p-3.5 text-xs">
              <div className="font-semibold text-[#7D5333]">
                Alternative Unit Reading (Unverified)
              </div>
              <div className="mt-1.5 flex flex-wrap gap-4 text-[#202D35] tabular-nums">
                <span>
                  If {alternativeReading.unitLabel}:{' '}
                  <strong>{formatInrAmount(alternativeReading.revenueInr, unit)}</strong> rev
                </span>
                {alternativeReading.profitInr !== null && (
                  <span>
                    <strong>{formatInrAmount(alternativeReading.profitInr, unit)}</strong> profit
                  </span>
                )}
              </div>
              <p className="mt-1.5 leading-relaxed text-[#6B4528]">
                {alternativeReading.note}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
