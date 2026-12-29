import { RotateCcw, Search } from 'lucide-react';
import { useInViewReveal } from '../hooks/useInViewReveal';
import type { CompanyStoryModel } from '../types/filing';
import { formatInrAmount, type DisplayUnit } from '../utils/formatters';

interface ChapterRevelationProps {
  model: CompanyStoryModel;
  unit: DisplayUnit;
  onRevisitEvidence: () => void;
  onReplayCredits: () => void;
}

export function ChapterRevelation({
  model,
  unit,
  onRevisitEvidence,
  onReplayCredits,
}: ChapterRevelationProps) {
  const { ref, isVisible } = useInViewReveal<HTMLElement>(0.15);
  const latest = model.latestFinancials;

  return (
    <section
      ref={ref}
      id="chapter-revelation"
      aria-labelledby="chapter-revelation-heading"
      className="scroll-mt-16 bg-[#070709] py-24 sm:py-32"
    >
      <div
        className={`mx-auto max-w-4xl space-y-8 px-5 transition-all duration-700 sm:px-10 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
      >
        <p className="font-mono-code text-xs tracking-[0.22em] text-[#C88D55] uppercase">
          Chapter V · The Final Revelation
        </p>

        <h2
          id="chapter-revelation-heading"
          className="font-cinema text-4xl leading-[1.05] font-medium tracking-tight text-[#F5F2EB] sm:text-6xl"
        >
          GROWTH. CHANGE. UNCERTAINTY.
        </h2>

        <div className="h-[1.5px] w-32 bg-[#C88D55]" />

        <p className="text-base leading-relaxed text-[#B5B0A6] sm:text-lg">
          Across nine financial years, {model.companyName} grew from{' '}
          <strong className="font-medium text-[#F5F2EB]">₹18.40 L</strong> in FY 2016–17
          (with early losses in FY 2016–17 and FY 2019–20) to{' '}
          <strong className="font-medium text-[#F5F2EB]">
            {latest ? formatInrAmount(latest.revenueInr, unit) : '—'}
          </strong>{' '}
          in FY 2024–25. Along that arc, the board transitioned from Arvind Rao to Farah
          Khan, equity capital expanded in 2019, FY 2020–21 accounts remained absent, a
          Sample Bank loan showed an unresolved chronology reversal, and FY 2023–24
          recorded a sharp single-year contraction to ₹8.91 L.
        </p>

        <blockquote className="font-cinema border-l-2 border-[#C88D55] pl-5 text-xl italic text-[#F5F2EB] sm:text-2xl">
          &ldquo;The numbers tell us what was reported. The filings help us understand
          what happened.&rdquo;
        </blockquote>

        <div className="flex flex-wrap items-center gap-4 pt-4">
          <button
            type="button"
            onClick={onRevisitEvidence}
            className="inline-flex items-center gap-2 rounded border border-[#C88D55]/60 bg-[#18191E] px-5 py-3 text-sm font-medium text-[#F5F2EB] transition-colors hover:border-[#C88D55] hover:bg-[#20222A]"
          >
            <Search className="h-4 w-4 text-[#C88D55]" />
            <span>Revisit the Evidence</span>
          </button>

          <button
            type="button"
            onClick={onReplayCredits}
            className="inline-flex items-center gap-2 rounded border border-[#262830] bg-[#101114] px-4 py-3 text-sm font-medium text-[#B5B0A6] transition-colors hover:border-[#3E404A] hover:text-[#F5F2EB]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Replay Opening Credits</span>
          </button>
        </div>
      </div>
    </section>
  );
}
