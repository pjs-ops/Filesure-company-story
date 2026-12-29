import { ArrowRight } from 'lucide-react';
import type { CompanyStoryModel } from '../types/filing';
import { formatInrAmount, formatIsoDate, type DisplayUnit } from '../utils/formatters';

interface OpeningIntroProps {
  model: CompanyStoryModel;
  unit: DisplayUnit;
  onExplore: () => void;
  onSkip: () => void;
}

export function OpeningIntro({
  model,
  unit,
  onExplore,
  onSkip,
}: OpeningIntroProps) {
  const latest = model.latestFinancials;
  const activeDirectors = model.directors.filter((d) => d.status === 'active');

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F6F4EF] text-[#202D35]">
      {/* Top Masthead Bar */}
      <div className="border-b border-[#E2DDD3] bg-[#FCFBF8]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded bg-[#47766F] text-xs font-semibold tracking-tight text-white">
              FS
            </div>
            <span className="text-sm font-semibold tracking-tight text-[#202D35]">
              FileSure
            </span>
            <span className="text-[#C8C1B4]">/</span>
            <span className="text-[11px] font-medium tracking-wider text-[#5C6970] uppercase">
              Unfold the Company
            </span>
          </div>

          <button
            type="button"
            onClick={onSkip}
            className="text-xs font-medium text-[#5C6970] underline decoration-[#C8C1B4] underline-offset-4 transition-colors hover:text-[#202D35]"
          >
            Skip to dossier
          </button>
        </div>
        {/* Fine copper line drawing across the screen */}
        <div className="animate-copper-draw h-[1.5px] w-full bg-[#B98761]/75" />
      </div>

      {/* Editorial Opening */}
      <main className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-8 sm:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-6 lg:col-span-8">
            <div
              className="animate-editorial-rise flex flex-wrap items-center gap-3 text-xs font-medium"
              style={{ animationDelay: '80ms' }}
            >
              <span className="font-semibold tracking-wider text-[#B98761] uppercase">
                Annual Filing Dossier · FY 2016–17 to 2024–25
              </span>
              {model.disclaimerNote && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B98761]/40 bg-[#B98761]/10 px-2.5 py-0.5 text-[11px] text-[#7D5333]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B98761]" />
                  {model.disclaimerNote}
                </span>
              )}
            </div>

            <h1
              className="font-editorial animate-editorial-rise text-4xl leading-[1.06] font-medium tracking-tight text-[#202D35] sm:text-6xl"
              style={{ animationDelay: '160ms' }}
            >
              {model.companyName}
            </h1>

            <p
              className="animate-editorial-rise max-w-2xl text-base leading-relaxed text-[#4A5861] sm:text-lg"
              style={{ animationDelay: '240ms' }}
            >
              Like unpacking a folded carton of packaging stock, understanding a
              company&rsquo;s statutory history means unfolding each financial year
              in sequence. Explore{' '}
              <strong className="font-medium text-[#202D35]">
                {model.rawCount} corporate filings
              </strong>{' '}
              from incorporation on{' '}
              <strong className="font-medium text-[#202D35]">
                {formatIsoDate(model.incorporationDate)}
              </strong>{' '}
              through nine years of growth, missing returns, revised accounts, and
              audit flags.
            </p>

            {/* Key Fact Strip */}
            <dl
              className="animate-editorial-rise grid grid-cols-2 gap-6 border-y border-[#E2DDD3] py-5 sm:grid-cols-4"
              style={{ animationDelay: '320ms' }}
            >
              <div>
                <dt className="text-[11px] font-semibold tracking-wider text-[#6D7A82] uppercase">
                  Incorporated
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#202D35]">
                  {formatIsoDate(model.incorporationDate)}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold tracking-wider text-[#6D7A82] uppercase">
                  Latest Revenue
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#47766F] tabular-nums">
                  {latest ? formatInrAmount(latest.revenueInr, unit) : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold tracking-wider text-[#6D7A82] uppercase">
                  Active Directors
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#202D35]">
                  {activeDirectors.map((d) => d.name).join(', ') || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold tracking-wider text-[#6D7A82] uppercase">
                  Integrity Flags
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#9A6A45]">
                  {model.observations.length} observations
                </dd>
              </div>
            </dl>

            <div
              className="animate-editorial-rise flex flex-wrap items-center gap-4 pt-1"
              style={{ animationDelay: '400ms' }}
            >
              <button
                type="button"
                onClick={onExplore}
                className="inline-flex items-center gap-2 rounded-md bg-[#202D35] px-5 py-3 text-sm font-medium text-[#FCFBF8] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#47766F]"
              >
                <span>Unfold the Company Ledger</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onSkip}
                className="rounded-md border border-[#D5CFC3] bg-[#FCFBF8] px-4 py-3 text-sm font-medium text-[#4A5861] transition-colors hover:border-[#202D35] hover:text-[#202D35]"
              >
                Skip to full dossier
              </button>
            </div>
          </div>

          {/* Right: Restrained Paper-Unfolding SVG Illustration */}
          <div className="hidden lg:col-span-4 lg:flex lg:justify-end" aria-hidden="true">
            <svg
              viewBox="0 0 260 280"
              className="animate-paper-unfold w-64 drop-shadow-[0_4px_12px_rgba(32,45,53,0.06)]"
            >
              <polygon points="36,36 120,20 120,220 36,236" fill="#EAE5DC" stroke="#D5CFC3" />
              <polygon points="120,20 196,44 196,244 120,220" fill="#FCFBF8" stroke="#D5CFC3" />
              <polygon
                points="196,44 244,28 244,228 196,244"
                fill="#F2EFE8"
                stroke="#B98761"
                strokeDasharray="4 3"
              />
              <polyline
                points="46,190 88,165 120,140 158,125 196,95 234,62"
                fill="none"
                stroke="#47766F"
                strokeWidth="2.5"
                strokeLinecap="round"
                className="animate-svg-draw"
              />
              <circle cx="120" cy="140" r="4" fill="#202D35" />
              <circle cx="196" cy="95" r="4" fill="#B98761" />
              <circle cx="234" cy="62" r="4.5" fill="#47766F" />
              <rect x="114" y="14" width="12" height="18" rx="3" fill="none" stroke="#8A9296" strokeWidth="1.8" />
            </svg>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#E2DDD3] bg-[#FCFBF8] py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 text-xs text-[#6D7A82] sm:px-8">
          <span>FileSure · Editorial Filing Intelligence</span>
          <span>Source: filings.json</span>
        </div>
      </footer>
    </div>
  );
}
