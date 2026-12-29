import { Calendar, FileText } from 'lucide-react';
import type { CompanyStoryModel } from '../types/filing';
import {
  formatInrAmount,
  formatIsoDate,
  formatPercent,
  type DisplayUnit,
} from '../utils/formatters';

interface CompanyHeaderProps {
  model: CompanyStoryModel;
  unit: DisplayUnit;
  onUnitChange: (unit: DisplayUnit) => void;
}

export function CompanyHeader({ model, unit, onUnitChange }: CompanyHeaderProps) {
  const latest = model.latestFinancials;
  const activeDirectors = model.directors.filter((d) => d.status === 'active');

  return (
    <header className="border-b border-[#E2DDD3] bg-[#FCFBF8]">
      {/* Sticky Top Navigation Bar */}
      <div className="sticky top-0 z-20 border-b border-[#EAE5DC] bg-[#FCFBF8]/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-6">
            <a href="#top" className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded bg-[#47766F] text-xs font-semibold tracking-tight text-white">
                FS
              </div>
              <span className="text-sm font-semibold tracking-tight text-[#202D35]">
                FileSure
              </span>
              <span className="hidden text-[#C8C1B4] sm:inline">/</span>
              <span className="hidden text-[11px] font-medium tracking-wider text-[#5C6970] uppercase sm:inline">
                Company Intelligence
              </span>
            </a>

            <nav
              aria-label="Section navigation"
              className="hidden items-center gap-5 text-xs font-medium text-[#5C6970] md:flex"
            >
              <a
                href="#unfolded-ledger"
                className="transition-colors hover:text-[#202D35]"
              >
                Unfolded Ledger
              </a>
              <a
                href="#financial-overview"
                className="transition-colors hover:text-[#202D35]"
              >
                Financials
              </a>
              <a
                href="#governance-debt"
                className="transition-colors hover:text-[#202D35]"
              >
                Structure
              </a>
              <a
                href="#company-timeline"
                className="transition-colors hover:text-[#202D35]"
              >
                Filing Evidence
              </a>
              <a
                href="#data-observations"
                className="transition-colors hover:text-[#202D35]"
              >
                Integrity Report
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {model.disclaimerNote && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full border border-[#B98761]/40 bg-[#B98761]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#7D5333]"
                title={model.disclaimerNote}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#B98761]" />
                <span>Sample Data</span>
              </span>
            )}

            <div
              className="inline-flex rounded-md border border-[#DCD6CA] bg-[#F6F4EF] p-0.5 text-xs font-medium"
              role="group"
              aria-label="Display currency unit"
            >
              <button
                type="button"
                onClick={() => onUnitChange('lakhs')}
                className={`rounded px-2.5 py-1 transition-colors ${
                  unit === 'lakhs'
                    ? 'bg-[#202D35] text-[#FCFBF8]'
                    : 'text-[#5C6970] hover:text-[#202D35]'
                }`}
              >
                ₹ Lakhs
              </button>
              <button
                type="button"
                onClick={() => onUnitChange('crores')}
                className={`rounded px-2.5 py-1 transition-colors ${
                  unit === 'crores'
                    ? 'bg-[#202D35] text-[#FCFBF8]'
                    : 'text-[#5C6970] hover:text-[#202D35]'
                }`}
              >
                ₹ Crores
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Editorial Hero — Asymmetric 12-Column First Screen */}
      <div id="top" className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          {/* Left: Company Story Masthead */}
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#5C6970]">
              <span className="inline-flex items-center gap-1.5 text-[#47766F]">
                <Calendar className="h-3.5 w-3.5" />
                <span>Incorporated {formatIsoDate(model.incorporationDate)}</span>
              </span>
              {model.incorporationFilingId && (
                <span className="font-mono-code text-[11px] text-[#78848B]">
                  {model.incorporationFilingId}
                </span>
              )}
              <span className="text-[#D2CCC0]">·</span>
              <span className="inline-flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-[#6D7A82]" />
                <span>
                  {model.rawCount} filings ({model.timelineFilings.length} active)
                </span>
              </span>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wider text-[#B98761] uppercase">
                Corporate Filing Dossier · FY 2016–17 to FY 2024–25
              </p>
              <h1 className="font-editorial text-3xl leading-[1.12] font-medium tracking-tight text-[#202D35] sm:text-5xl">
                {model.companyName}
              </h1>
            </div>

            <p className="max-w-2xl text-[15px] leading-relaxed text-[#4A5861] sm:text-base">
              A nine-year statutory filing record from incorporation on{' '}
              {formatIsoDate(model.incorporationDate)} with{' '}
              {formatInrAmount(model.incorporationCapitalInr, unit)} initial capital to{' '}
              {latest
                ? `${formatInrAmount(latest.revenueInr, unit)} in reported FY ${latest.financialYear} revenue`
                : 'latest filings'}
              . Currently directed by{' '}
              {activeDirectors.length > 0
                ? activeDirectors.map((d) => d.name).join(' and ')
                : 'no recorded active directors'}
              {model.latestShareholders !== null &&
                `, with ${model.latestShareholders} shareholders recorded in FY ${model.latestShareholdersFy}`}
              .
            </p>
          </div>

          {/* Right: Executive Financial Highlights Ledger */}
          <div className="rounded-lg border border-[#DCD6CA] bg-[#F6F4EF]/70 p-5 shadow-[0_1px_2px_rgba(32,45,53,0.04)] lg:col-span-5">
            <div className="flex items-center justify-between border-b border-[#E2DDD3] pb-2.5">
              <span className="text-[11px] font-semibold tracking-wider text-[#5C6970] uppercase">
                Executive Financial Snapshot
              </span>
              {latest && (
                <span className="font-mono-code text-[11px] text-[#47766F]">
                  FY {latest.financialYear} · {latest.filingId}
                </span>
              )}
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-x-5 gap-y-4">
              <div>
                <dt className="text-[11px] font-medium text-[#6D7A82]">
                  Latest Revenue
                </dt>
                <dd className="mt-0.5 text-xl font-semibold text-[#202D35] tabular-nums sm:text-2xl">
                  {latest ? formatInrAmount(latest.revenueInr, unit) : '—'}
                </dd>
                <dd className="mt-0.5 text-[11px] text-[#5C6970]">
                  {latest?.yoyRevenuePct !== null &&
                  latest?.yoyRevenuePct !== undefined &&
                  !latest.hasScaleAnomaly
                    ? `${formatPercent(latest.yoyRevenuePct, { signed: true })} YoY`
                    : latest?.hasScaleAnomaly
                      ? 'YoY flagged'
                      : 'Reported annual'}
                </dd>
              </div>

              <div>
                <dt className="text-[11px] font-medium text-[#6D7A82]">
                  Latest Net Profit
                </dt>
                <dd
                  className={`mt-0.5 text-xl font-semibold tabular-nums sm:text-2xl ${
                    latest && (latest.profitInr ?? 0) < 0
                      ? 'text-[#9A4A3A]'
                      : 'text-[#47766F]'
                  }`}
                >
                  {latest ? formatInrAmount(latest.profitInr, unit) : '—'}
                </dd>
                <dd className="mt-0.5 text-[11px] text-[#5C6970] tabular-nums">
                  {latest?.marginPct !== null && latest?.marginPct !== undefined
                    ? `${formatPercent(latest.marginPct)} net margin`
                    : '—'}
                </dd>
              </div>

              <div className="border-t border-[#E2DDD3] pt-3">
                <dt className="text-[11px] font-medium text-[#6D7A82]">
                  Equity Raised
                </dt>
                <dd className="mt-0.5 text-base font-semibold text-[#202D35] tabular-nums">
                  {formatInrAmount(model.equityRaisedInr, unit)}
                </dd>
                <dd className="mt-0.5 text-[11px] text-[#5C6970]">
                  {model.sharesAllotted > 0
                    ? `${model.sharesAllotted.toLocaleString('en-IN')} shares allotted`
                    : 'No allotments'}
                </dd>
              </div>

              <div className="border-t border-[#E2DDD3] pt-3">
                <dt className="text-[11px] font-medium text-[#6D7A82]">
                  Governance &amp; Audit
                </dt>
                <dd className="mt-0.5 text-base font-semibold text-[#202D35] tabular-nums">
                  {activeDirectors.length} Directors · {model.latestShareholders ?? '—'} SH
                </dd>
                <dd className="mt-0.5 text-[11px]">
                  <a
                    href="#data-observations"
                    className="font-medium text-[#9A6A45] underline decoration-[#B98761]/50 underline-offset-2 hover:text-[#202D35]"
                  >
                    {model.observations.length} audit observations
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </header>
  );
}
