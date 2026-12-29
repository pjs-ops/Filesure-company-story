import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileText } from 'lucide-react';
import { useInViewReveal } from '../hooks/useInViewReveal';
import type { CompanyStoryModel, NormalizedFiling } from '../types/filing';
import { formatInrAmount, formatIsoDate, type DisplayUnit } from '../utils/formatters';
import { getFilingFinancialYear } from '../utils/storyLens';

interface ChapterRecordsProps {
  model: CompanyStoryModel;
  unit: DisplayUnit;
  selectedFy: string;
  onSelectFy: (fy: string) => void;
}

type RecordFilter = 'all' | 'financial' | 'governance' | 'financing' | 'flagged';

function matchesFilter(f: NormalizedFiling, filter: RecordFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'financial') return f.form === 'Accounts';
  if (filter === 'governance') {
    return (
      f.form === 'Incorporation' ||
      f.form === 'Annual return' ||
      f.form === 'Director joined' ||
      f.form === 'Director left'
    );
  }
  if (filter === 'financing') {
    return (
      f.form === 'Share allotment' ||
      f.form === 'Loan registered' ||
      f.form === 'Loan repaid'
    );
  }
  return (
    f.status === 'duplicate' ||
    f.status === 'superseded' ||
    f.flags.includes('unit-anomaly') ||
    f.flags.includes('chronology-anomaly') ||
    f.flags.includes('date-format')
  );
}

export function ChapterRecords({
  model,
  unit,
  selectedFy,
  onSelectFy,
}: ChapterRecordsProps) {
  const [filter, setFilter] = useState<RecordFilter>('all');
  const [showInactive, setShowInactive] = useState(true);
  const { ref, isVisible } = useInViewReveal<HTMLElement>(0.08);

  const visibleFilings = useMemo(
    () =>
      model.allFilings.filter((f) => {
        if (!showInactive && (f.status === 'duplicate' || f.status === 'superseded')) {
          return false;
        }
        return matchesFilter(f, filter);
      }),
    [model.allFilings, filter, showInactive]
  );

  const confirmed = model.observations.filter((o) => o.category === 'confirmed_issue');
  const investigations = model.observations.filter(
    (o) => o.category === 'investigation_required'
  );

  return (
    <section
      ref={ref}
      id="chapter-records"
      aria-labelledby="chapter-records-heading"
      className="scroll-mt-16 border-b border-[#1E2028] bg-[#101114] py-20 sm:py-28"
    >
      <div
        className={`mx-auto max-w-6xl space-y-12 px-5 transition-all duration-700 sm:px-10 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
      >
        {/* Header & Filter Controls */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#262830] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono-code text-xs tracking-[0.2em] text-[#C88D55] uppercase">
              Chapter IV · The Records Behind the Story
            </p>
            <h2
              id="chapter-records-heading"
              className="font-cinema mt-2 text-3xl font-medium text-[#F5F2EB] sm:text-5xl"
            >
              Investigative Evidence Archive
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#B5B0A6]">
              <input
                type="checkbox"
                checked={showInactive}
                onChange={(e) => setShowInactive(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-[#3E404A] bg-[#070709] text-[#C88D55] focus:ring-[#C88D55]"
              />
              <span>Show duplicate &amp; superseded</span>
            </label>

            <div className="inline-flex flex-wrap rounded border border-[#262830] bg-[#070709] p-0.5 text-xs font-medium">
              {(
                [
                  ['all', 'All'],
                  ['financial', 'Accounts'],
                  ['governance', 'Governance'],
                  ['financing', 'Financing'],
                  ['flagged', 'Flagged'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`rounded px-2.5 py-1 transition-colors ${
                    filter === key
                      ? 'bg-[#20222A] text-[#C88D55]'
                      : 'text-[#78736A] hover:text-[#F5F2EB]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Individual Filing Document Objects */}
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
          {visibleFilings.map((f, idx) => {
            const fy = getFilingFinancialYear(f);
            const isFocused = fy === selectedFy;
            const isAnomaly =
              f.flags.includes('unit-anomaly') || f.flags.includes('chronology-anomaly');
            const isInactive = f.status === 'duplicate' || f.status === 'superseded';

            return (
              <button
                key={`${f.id}-${f.index}`}
                type="button"
                onClick={() => fy && onSelectFy(fy)}
                style={{ animationDelay: `${Math.min(idx * 30, 300)}ms` }}
                className={`animate-cinema-fade flex flex-col justify-between rounded border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 ${
                  isFocused
                    ? 'border-[#C88D55] bg-[#18191E]'
                    : isAnomaly
                      ? 'border-[#C45B5B]/50 bg-[#070709] hover:border-[#C45B5B]'
                      : isInactive
                        ? 'border-dashed border-[#262830] bg-[#070709]/60 opacity-75'
                        : 'border-[#262830] bg-[#070709] hover:border-[#3E404A]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-code inline-flex items-center gap-1.5 text-xs font-semibold text-[#C88D55]">
                      <FileText className="h-3.5 w-3.5" />
                      {f.id}
                    </span>
                    <span className="font-mono-code text-[11px] text-[#78736A] tabular-nums">
                      {formatIsoDate(f.normalizedDate)}
                      {f.flags.includes('date-format') ? ' *' : ''}
                    </span>
                  </div>

                  <div className="mt-2 text-sm font-semibold text-[#F5F2EB]">
                    {f.form}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#B5B0A6]">
                    {f.summary}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-[#1E2028] pt-2.5 text-[10px]">
                  <span className="font-mono-code text-[#78736A]">
                    {fy ? `FY ${fy}` : 'Corporate'}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {f.status === 'duplicate' && (
                      <span className="rounded border border-[#3E404A] px-1.5 py-0.5 text-[#B5B0A6]">
                        Duplicate
                      </span>
                    )}
                    {f.status === 'superseded' && (
                      <span className="rounded border border-[#3E404A] px-1.5 py-0.5 text-[#B5B0A6]">
                        Superseded by {f.supersededBy}
                      </span>
                    )}
                    {f.flags.includes('revised') && f.status === 'active' && (
                      <span className="rounded border border-[#4B7F67]/50 bg-[#4B7F67]/15 px-1.5 py-0.5 text-[#629E82]">
                        Revised
                      </span>
                    )}
                    {isAnomaly && (
                      <span className="rounded border border-[#C45B5B]/50 bg-[#C45B5B]/15 px-1.5 py-0.5 text-[#C45B5B]">
                        Investigation
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Governance & Debt Summary */}
        <div className="grid grid-cols-1 gap-6 border-t border-[#262830] pt-8 lg:grid-cols-2">
          <div className="rounded border border-[#262830] bg-[#070709] p-5">
            <h3 className="font-mono-code text-xs tracking-wider text-[#C88D55] uppercase">
              Board &amp; Equity Transitions
            </h3>
            <ul className="mt-3 divide-y divide-[#1E2028] text-xs">
              {model.directors.map((d) => (
                <li key={d.name} className="flex items-center justify-between py-2.5">
                  <div>
                    <span className="font-medium text-[#F5F2EB]">{d.name}</span>
                    <span className="ml-2 text-[#78736A]">
                      ({d.joinedFilingId}
                      {d.leftFilingId ? ` → ${d.leftFilingId}` : ''})
                    </span>
                  </div>
                  <span
                    className={
                      d.status === 'active' ? 'text-[#629E82]' : 'text-[#78736A]'
                    }
                  >
                    {d.status === 'active' ? 'Active' : 'Resigned'}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 border-t border-[#1E2028] pt-3 text-xs text-[#B5B0A6]">
              Share allotment raised{' '}
              <strong className="text-[#F5F2EB]">
                {formatInrAmount(model.equityRaisedInr, unit)}
              </strong>{' '}
              ({model.sharesAllotted.toLocaleString('en-IN')} shares, S1077).
            </div>
          </div>

          <div className="rounded border border-[#262830] bg-[#070709] p-5">
            <h3 className="font-mono-code text-xs tracking-wider text-[#C88D55] uppercase">
              Registered Debt &amp; Chronology
            </h3>
            {model.loans.map((loan) => (
              <div key={loan.lender} className="mt-3 space-y-2 text-xs">
                <div className="flex items-baseline justify-between">
                  <span className="font-medium text-[#F5F2EB]">{loan.lender}</span>
                  <span className="font-semibold text-[#C88D55] tabular-nums">
                    {formatInrAmount(loan.amountInr, unit)}
                  </span>
                </div>
                <div className="text-[#B5B0A6]">
                  Registered {formatIsoDate(loan.registeredDate)} ({loan.registeredFilingId}) ·
                  Repaid {formatIsoDate(loan.repaidDate)} ({loan.repaidFilingId})
                </div>
                {loan.hasChronologyAnomaly && (
                  <div className="flex items-start gap-2 rounded border border-[#C45B5B]/40 bg-[#C45B5B]/10 p-2.5 text-[#F5F2EB]">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C45B5B]" />
                    <span>
                      Repayment date precedes registration date by 204 days. Both records
                      are preserved without assuming facility status.
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Verified Facts vs Questions Requiring Investigation */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded border border-[#262830] bg-[#070709] p-5">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#629E82] uppercase">
              <CheckCircle2 className="h-4 w-4" />
              <span>Verified Filing Facts ({confirmed.length})</span>
            </div>
            <div className="mt-4 space-y-3">
              {confirmed.map((obs) => (
                <div key={obs.id} className="border-t border-[#1E2028] pt-3 text-xs">
                  <div className="font-medium text-[#F5F2EB]">{obs.title}</div>
                  <p className="mt-1 text-[#B5B0A6]">{obs.description}</p>
                  <p className="mt-1 text-[#78736A]">
                    <strong className="text-[#B5B0A6]">Handling:</strong> {obs.handling}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded border border-[#C88D55]/40 bg-[#070709] p-5">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#C88D55] uppercase">
              <AlertTriangle className="h-4 w-4" />
              <span>Questions Requiring Investigation ({investigations.length})</span>
            </div>
            <div className="mt-4 space-y-3">
              {investigations.map((obs) => (
                <div key={obs.id} className="border-t border-[#1E2028] pt-3 text-xs">
                  <div className="font-medium text-[#F5F2EB]">{obs.title}</div>
                  <p className="mt-1 text-[#B5B0A6]">{obs.description}</p>
                  <p className="mt-1 text-[#78736A]">
                    <strong className="text-[#C88D55]">Handling:</strong> {obs.handling}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
