import { useMemo, useState } from 'react';
import { useInViewReveal } from '../hooks/useInViewReveal';
import type { NormalizedFiling } from '../types/filing';
import { formatIsoDate } from '../utils/formatters';
import { getFilingFinancialYear } from '../utils/storyLens';

interface CompanyTimelineProps {
  filings: NormalizedFiling[];
  selectedFy: string;
  onSelectFy: (fy: string) => void;
}

type EventDomain = 'financial' | 'governance' | 'financing';
type CategoryFilter = 'all' | EventDomain;

function getEventDomain(form: string): EventDomain {
  if (form === 'Accounts') return 'financial';
  if (
    form === 'Share allotment' ||
    form === 'Loan registered' ||
    form === 'Loan repaid'
  ) {
    return 'financing';
  }
  return 'governance';
}

const DOMAIN_BADGE: Record<EventDomain, { label: string; classes: string }> = {
  financial: {
    label: 'Financial',
    classes: 'border-[#47766F]/30 bg-[#47766F]/10 text-[#355A54]',
  },
  governance: {
    label: 'Governance',
    classes: 'border-[#D5CFC3] bg-[#F6F4EF] text-[#4A5861]',
  },
  financing: {
    label: 'Financing',
    classes: 'border-[#B98761]/40 bg-[#B98761]/10 text-[#7D5333]',
  },
};

export function CompanyTimeline({
  filings,
  selectedFy,
  onSelectFy,
}: CompanyTimelineProps) {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [showInactive, setShowInactive] = useState(false);
  const { ref: timelineRef, isVisible } = useInViewReveal<HTMLElement>(0.08);

  const inactiveCount = useMemo(
    () => filings.filter((f) => f.status === 'duplicate' || f.status === 'superseded').length,
    [filings]
  );

  const groupedByFy = useMemo(() => {
    const filtered = filings.filter((f) => {
      if (!showInactive && (f.status === 'duplicate' || f.status === 'superseded')) {
        return false;
      }
      if (category !== 'all' && getEventDomain(f.form) !== category) {
        return false;
      }
      return true;
    });

    const groups = new Map<string, NormalizedFiling[]>();
    for (const f of filtered) {
      const fy = getFilingFinancialYear(f) ?? 'Unassigned';
      const list = groups.get(fy) ?? [];
      list.push(f);
      groups.set(fy, list);
    }

    return Array.from(groups.entries());
  }, [filings, category, showInactive]);

  return (
    <section
      ref={timelineRef}
      id="company-timeline"
      aria-labelledby="company-timeline-heading"
      className="scroll-mt-16 space-y-5"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-[#E2DDD3] pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-[#47766F] uppercase">
            Chronological Narrative
          </p>
          <h2
            id="company-timeline-heading"
            className="font-editorial mt-0.5 text-2xl font-medium tracking-tight text-[#202D35]"
          >
            Company Filing Timeline
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {inactiveCount > 0 && (
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#5C6970]">
              <input
                type="checkbox"
                checked={showInactive}
                onChange={(e) => setShowInactive(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-[#C8C1B4] text-[#47766F] focus:ring-[#47766F]"
              />
              <span>Include duplicate &amp; superseded ({inactiveCount})</span>
            </label>
          )}

          <div className="inline-flex flex-wrap rounded-md border border-[#DCD6CA] bg-[#FCFBF8] p-0.5 text-xs font-medium">
            {(
              [
                ['all', 'All'],
                ['financial', 'Financial'],
                ['governance', 'Governance'],
                ['financing', 'Financing'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCategory(key)}
                className={`rounded px-2.5 py-1 transition-colors ${
                  category === key
                    ? 'bg-[#202D35] text-[#FCFBF8]'
                    : 'text-[#5C6970] hover:text-[#202D35]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {groupedByFy.length === 0 ? (
        <div className="rounded-lg border border-[#E2DDD3] bg-[#FCFBF8] p-8 text-center text-sm text-[#5C6970]">
          No filings match the selected filter.
        </div>
      ) : (
        <div className="space-y-4">
          {groupedByFy.map(([fy, items]) => {
            const isSelected = fy === selectedFy;
            return (
              <div
                key={fy}
                className={`rounded-lg border transition-all duration-500 ${
                  isVisible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
                } ${
                  isSelected
                    ? 'border-[#47766F] bg-[#FCFBF8] shadow-[0_2px_6px_rgba(32,45,53,0.05)]'
                    : 'border-[#E2DDD3] bg-[#FCFBF8] hover:border-[#C8C1B4]'
                }`}
              >
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 sm:px-5 ${
                    isSelected
                      ? 'border-[#47766F]/25 bg-[#47766F]/8'
                      : 'border-[#EAE5DC] bg-[#F2EFE8]/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-semibold tracking-wide text-[#202D35] uppercase">
                      {fy === 'Unassigned' ? 'Other' : `FY ${fy}`}
                    </span>
                    <span className="text-xs text-[#6D7A82]">
                      {items.length} {items.length === 1 ? 'filing' : 'filings'}
                    </span>
                  </div>

                  {fy !== 'Unassigned' && (
                    <button
                      type="button"
                      onClick={() => onSelectFy(fy)}
                      className={`text-xs font-medium transition-colors ${
                        isSelected
                          ? 'text-[#355A54]'
                          : 'text-[#5C6970] hover:text-[#202D35]'
                      }`}
                    >
                      {isSelected ? 'Focused in Story Lens' : 'Inspect in Story Lens →'}
                    </button>
                  )}
                </div>

                <ol className="relative ml-5 border-l border-[#E2DDD3] py-1 sm:ml-6">
                  {items.map((filing) => {
                    const domain = getEventDomain(filing.form);
                    const badge = DOMAIN_BADGE[domain];
                    const isInactive =
                      filing.status === 'duplicate' || filing.status === 'superseded';
                    const nodeColor =
                      domain === 'financial'
                        ? 'bg-[#47766F]'
                        : domain === 'financing'
                          ? 'bg-[#B98761]'
                          : 'bg-[#202D35]';

                    return (
                      <li
                        key={`${filing.id}-${filing.index}`}
                        className={`relative flex flex-col gap-2 py-3 pr-4 pl-5 transition-colors duration-150 hover:bg-[#F6F4EF]/50 sm:flex-row sm:items-center sm:justify-between sm:pr-5 sm:pl-6 ${
                          isInactive ? 'bg-[#F6F4EF]/60 opacity-75' : ''
                        }`}
                      >
                        <span
                          className={`absolute -left-[5px] top-4 h-2.5 w-2.5 rounded-full ring-4 ring-[#FCFBF8] sm:top-1/2 sm:-translate-y-1/2 ${nodeColor}`}
                          aria-hidden="true"
                        />
                        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
                          <div className="w-28 shrink-0 text-xs font-medium text-[#5C6970] tabular-nums">
                            {formatIsoDate(filing.normalizedDate)}
                            {filing.flags.includes('date-format') && (
                              <span
                                className="ml-1 text-[10px] text-[#9A6A45]"
                                title={`Raw date: ${filing.rawFiled}`}
                              >
                                *
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded border border-[#DCD6CA] bg-[#F6F4EF] px-1.5 py-0.5 font-mono-code text-[11px] font-medium text-[#202D35]">
                              {filing.id}
                            </span>
                            <span
                              className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${badge.classes}`}
                            >
                              {badge.label}
                            </span>
                            <span className="text-sm font-medium text-[#202D35]">
                              {filing.form}
                            </span>
                            <span className="text-sm text-[#4A5861]">{filing.summary}</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
                          {filing.status === 'duplicate' && (
                            <span className="rounded border border-[#D5CFC3] bg-[#F6F4EF] px-2 py-0.5 text-[11px] font-medium text-[#5C6970]">
                              Duplicate
                            </span>
                          )}
                          {filing.status === 'superseded' && (
                            <span className="rounded border border-[#D5CFC3] bg-[#F6F4EF] px-2 py-0.5 text-[11px] font-medium text-[#5C6970]">
                              Superseded by {filing.supersededBy}
                            </span>
                          )}
                          {filing.flags.includes('revised') && filing.status === 'active' && (
                            <span className="rounded border border-[#47766F]/30 bg-[#47766F]/10 px-2 py-0.5 text-[11px] font-medium text-[#355A54]">
                              Revised
                            </span>
                          )}
                          {filing.flags.includes('unit-anomaly') && (
                            <span className="rounded border border-[#B98761]/40 bg-[#B98761]/15 px-2 py-0.5 text-[11px] font-medium text-[#7D5333]">
                              Unit anomaly
                            </span>
                          )}
                          {filing.flags.includes('chronology-anomaly') && (
                            <span className="rounded border border-[#B98761]/40 bg-[#B98761]/15 px-2 py-0.5 text-[11px] font-medium text-[#7D5333]">
                              Chronology anomaly
                            </span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
