import { ArrowDown } from 'lucide-react';
import type { CompanyStoryModel } from '../types/filing';

interface ChapterOpeningCreditsProps {
  model: CompanyStoryModel;
  onEnterChapterTwo: () => void;
}

const DUST_PARTICLES = [
  { left: '14%', top: '24%', delay: '0s' },
  { left: '78%', top: '18%', delay: '1.8s' },
  { left: '64%', top: '72%', delay: '3.2s' },
  { left: '28%', top: '68%', delay: '2.4s' },
];

export function ChapterOpeningCredits({
  model,
  onEnterChapterTwo,
}: ChapterOpeningCreditsProps) {
  const incorpYear = model.incorporationDate?.slice(0, 4) ?? '2016';

  return (
    <section
      aria-label="Chapter 1: Opening Credits"
      className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#070709] text-[#F5F2EB]"
    >
      {/* Subtle atmospheric spotlight */}
      <div
        className="animate-spotlight pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 52% 38%, rgba(200, 141, 85, 0.14) 0%, rgba(75, 127, 103, 0.06) 35%, rgba(7, 7, 9, 0) 70%)',
        }}
      />

      {/* Restrained atmospheric dust motes */}
      <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true">
        {DUST_PARTICLES.map((p, i) => (
          <span
            key={i}
            className="animate-dust absolute h-1 w-1 rounded-full bg-[#C88D55]/50"
            style={{ left: p.left, top: p.top, animationDelay: p.delay }}
          />
        ))}
      </div>

      {/* Top Bar */}
      <header className="relative z-10 flex items-center px-5 py-5 sm:px-10">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-mono-code text-xs font-semibold tracking-widest text-[#C88D55] uppercase">
            FileSure Documentary
          </span>
          {model.disclaimerNote && (
            <span className="hidden rounded-full border border-[#C88D55]/30 bg-[#C88D55]/10 px-2.5 py-0.5 text-[10px] text-[#DDA16B] sm:inline-block">
              {model.disclaimerNote}
            </span>
          )}
        </div>
      </header>

      {/* Center Title Sequence */}
      <div className="relative z-10 mx-auto w-full max-w-5xl px-5 py-12 sm:px-10">
        <div className="space-y-6">
          {/* Chapter Tag */}
          <div className="overflow-hidden">
            <p
              className="animate-mask-reveal font-mono-code text-xs tracking-[0.22em] text-[#C88D55] uppercase"
              style={{ animationDelay: '120ms' }}
            >
              Chapter I · The Opening Credits · Est. {incorpYear}
            </p>
          </div>

          {/* Fine Copper Line */}
          <div className="animate-cinema-line h-[1.5px] w-full max-w-xl bg-gradient-to-r from-[#C88D55] via-[#C88D55]/60 to-transparent" />

          {/* Project Concept Title */}
          <div className="overflow-hidden">
            <div
              className="animate-mask-reveal font-mono-code text-xs tracking-[0.28em] text-[#78736A] uppercase sm:text-sm"
              style={{ animationDelay: '360ms' }}
            >
              THE RISE &amp; THE RECORD
            </div>
          </div>

          {/* Dramatic Company Name Reveal */}
          <div className="overflow-hidden">
            <h1
              className="font-cinema animate-mask-reveal text-4xl leading-[1.04] font-medium tracking-tight text-[#F5F2EB] sm:text-6xl lg:text-7xl"
              style={{ animationDelay: '520ms' }}
            >
              {model.companyName}
            </h1>
          </div>

          {/* Tagline */}
          <div className="overflow-hidden">
            <p
              className="font-cinema animate-mask-reveal max-w-2xl text-xl italic text-[#B5B0A6] sm:text-2xl"
              style={{ animationDelay: '720ms' }}
            >
              &ldquo;Every company has a story. Every filing leaves a trace.&rdquo;
            </p>
          </div>

          {/* Enter Chapter II */}
          <div
            className="animate-cinema-fade pt-6"
            style={{ animationDelay: '960ms' }}
          >
            <button
              type="button"
              onClick={onEnterChapterTwo}
              className="inline-flex items-center gap-2.5 rounded border border-[#C88D55]/50 bg-[#18191E] px-5 py-3 text-sm font-medium text-[#F5F2EB] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C88D55] hover:bg-[#20222A]"
            >
              <span>Enter Chapter II: The Birth of a Company</span>
              <ArrowDown className="h-4 w-4 text-[#C88D55]" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Credits Metadata */}
      <footer className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-[#1C1D24] px-5 py-4 text-[11px] text-[#78736A] sm:px-10">
        <span className="font-mono-code">
          ARCHIVE: {model.rawCount} STATUTORY FILINGS · FY 2016–17 TO 2024–25
        </span>
        <span>No audio · Keyboard &amp; reduced-motion accessible</span>
      </footer>
    </section>
  );
}
