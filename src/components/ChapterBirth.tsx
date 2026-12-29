import { forwardRef, useState } from 'react';
import { FileText } from 'lucide-react';
import { useInViewReveal } from '../hooks/useInViewReveal';
import { useParallaxOffset } from '../hooks/useParallaxOffset';
import type { CompanyStoryModel } from '../types/filing';
import { formatInrAmount, formatIsoDate, type DisplayUnit } from '../utils/formatters';

interface ChapterBirthProps {
  model: CompanyStoryModel;
  unit: DisplayUnit;
}

export const ChapterBirth = forwardRef<HTMLElement, ChapterBirthProps>(
  function ChapterBirth({ model, unit }, forwardedRef) {
    const { ref: revealRef, isVisible } = useInViewReveal<HTMLElement>(0.12);
    const parallaxY = useParallaxOffset(0.06);
    const [showSource, setShowSource] = useState(false);

    const visible = isVisible;

    const setRefs = (node: HTMLElement | null) => {
      revealRef.current = node;
      if (typeof forwardedRef === 'function') {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    };

  const firstFy = model.financialYears[0];
  const incorpFilings = model.allFilings.filter(
    (f) => f.form === 'Incorporation' || f.financialYear === '2016-17'
  );

  return (
    <section
      ref={setRefs}
      id="chapter-birth"
      aria-labelledby="chapter-birth-heading"
      className="relative scroll-mt-16 overflow-hidden border-b border-[#1E2028] bg-[#101114] py-20 sm:py-28"
    >
      {/* Subtle 2016 Watermark with restrained desktop parallax */}
      <div
        aria-hidden="true"
        className="font-cinema pointer-events-none absolute -top-6 right-4 text-[120px] leading-none font-semibold text-[#F5F2EB]/[0.03] select-none sm:right-12 sm:text-[220px]"
        style={{ transform: `translate3d(0, ${parallaxY}px, 0)` }}
      >
        2016
      </div>

      <div
        className={`relative z-10 mx-auto max-w-6xl px-5 transition-all duration-700 sm:px-10 ${
          visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
      >
        <div className="max-w-3xl space-y-4">
          <p className="font-mono-code text-xs tracking-[0.2em] text-[#C88D55] uppercase">
            Chapter II · The Birth of a Company
          </p>
          <h2
            id="chapter-birth-heading"
            className="font-cinema text-3xl leading-[1.1] font-medium text-[#F5F2EB] sm:text-5xl"
          >
            July 2016: Two Founders, One Lakh Rupees, and the First Ledger.
          </h2>
          <p className="text-base leading-relaxed text-[#B5B0A6]">
            On{' '}
            <strong className="font-medium text-[#F5F2EB]">
              {formatIsoDate(model.incorporationDate)}
            </strong>
            , {model.companyName} was incorporated with an initial capital of{' '}
            <strong className="font-medium text-[#F5F2EB]">
              {formatInrAmount(model.incorporationCapitalInr, unit)}
            </strong>{' '}
            under original directors{' '}
            <strong className="font-medium text-[#F5F2EB]">Meera Joshi</strong> and{' '}
            <strong className="font-medium text-[#F5F2EB]">Arvind Rao</strong>.
          </p>
        </div>

        {/* Cinematic Fact Composition */}
        <dl className="mt-12 grid grid-cols-1 gap-8 border-t border-[#262830] pt-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="font-mono-code text-[11px] tracking-wider text-[#78736A] uppercase">
              Incorporation Date
            </dt>
            <dd className="font-cinema mt-2 text-2xl font-medium text-[#F5F2EB]">
              {formatIsoDate(model.incorporationDate)}
            </dd>
            <dd className="font-mono-code mt-1 text-xs text-[#C88D55]">
              Filing {model.incorporationFilingId ?? 'S1001'}
            </dd>
          </div>

          <div>
            <dt className="font-mono-code text-[11px] tracking-wider text-[#78736A] uppercase">
              Initial Capital
            </dt>
            <dd className="font-cinema mt-2 text-2xl font-medium text-[#F5F2EB] tabular-nums">
              {formatInrAmount(model.incorporationCapitalInr, unit)}
            </dd>
            <dd className="mt-1 text-xs text-[#B5B0A6]">₹1,00,000 subscribed</dd>
          </div>

          <div>
            <dt className="font-mono-code text-[11px] tracking-wider text-[#78736A] uppercase">
              Original Directors
            </dt>
            <dd className="font-cinema mt-2 text-2xl font-medium text-[#F5F2EB]">
              Meera Joshi &amp; Arvind Rao
            </dd>
            <dd className="mt-1 text-xs text-[#B5B0A6]">2 founding shareholders</dd>
          </div>

          <div>
            <dt className="font-mono-code text-[11px] tracking-wider text-[#78736A] uppercase">
              First Year (FY 2016–17)
            </dt>
            <dd className="font-cinema mt-2 text-2xl font-medium text-[#F5F2EB] tabular-nums">
              {firstFy ? formatInrAmount(firstFy.revenueInr, unit) : '—'}
            </dd>
            <dd className="mt-1 text-xs text-[#C45B5B] tabular-nums">
              Net loss {firstFy ? formatInrAmount(firstFy.profitInr, unit) : '—'} ({firstFy?.filingId})
            </dd>
          </div>
        </dl>

        {/* Source Evidence Toggle */}
        <div className="mt-8">
          <button
            type="button"
            onClick={() => setShowSource((v) => !v)}
            className="inline-flex items-center gap-2 rounded border border-[#262830] bg-[#18191E] px-3.5 py-2 text-xs font-medium text-[#B5B0A6] transition-colors hover:border-[#C88D55]/50 hover:text-[#F5F2EB]"
          >
            <FileText className="h-3.5 w-3.5 text-[#C88D55]" />
            <span>
              {showSource ? 'Hide founding filing evidence' : 'Inspect founding filing evidence (S1001, S1014, S1015)'}
            </span>
          </button>

          {showSource && (
            <div className="animate-cinema-fade mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
              {incorpFilings.map((f) => (
                <div
                  key={`${f.id}-${f.index}`}
                  className="rounded border border-[#262830] bg-[#070709] p-4 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-code font-semibold text-[#C88D55]">
                      {f.id}
                    </span>
                    <span className="font-mono-code text-[#78736A]">
                      {formatIsoDate(f.normalizedDate)}
                    </span>
                  </div>
                  <div className="mt-1.5 font-medium text-[#F5F2EB]">{f.form}</div>
                  <p className="mt-1 text-[#B5B0A6]">{f.summary}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
});
