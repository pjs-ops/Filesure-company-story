import { useMemo, useRef, useState } from 'react';
import rawFilings from '../filings.json';
import { ChapterBirth } from './components/ChapterBirth';
import { ChapterFinancialJourney } from './components/ChapterFinancialJourney';
import { ChapterOpeningCredits } from './components/ChapterOpeningCredits';
import { ChapterRecords } from './components/ChapterRecords';
import { ChapterRevelation } from './components/ChapterRevelation';
import { processCompanyFilings } from './utils/auditAndNormalize';
import type { DisplayUnit } from './utils/formatters';

export function App() {
  const [unit, setUnit] = useState<DisplayUnit>('lakhs');
  const [introCompleted, setIntroCompleted] = useState(false);
  const chapterBirthRef = useRef<HTMLElement | null>(null);

  const model = useMemo(() => processCompanyFilings(rawFilings), []);

  const defaultFy = useMemo(() => {
    const has2122 = model.financialYears.some((r) => r.financialYear === '2021-22');
    if (has2122) return '2021-22';
    return model.latestFinancials?.financialYear ?? model.financialYears[0]?.financialYear ?? '';
  }, [model]);

  const [selectedFy, setSelectedFy] = useState<string>(defaultFy);

  if (!model.isValidDataset && model.rawCount === 0) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <div className="rounded border border-[#C45B5B]/50 bg-[#101114] p-6 text-sm text-[#F5F2EB]">
          <h1 className="font-cinema text-lg font-medium">
            Unable to load company filings
          </h1>
          <ul className="mt-2 list-disc pl-5 text-[#B5B0A6]">
            {model.validationErrors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        </div>
      </main>
    );
  }

  if (model.isEmptyDataset) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <div className="rounded border border-[#262830] bg-[#101114] p-8 text-center">
          <h1 className="font-cinema text-xl font-medium text-[#F5F2EB]">
            {model.companyName}
          </h1>
          <p className="mt-2 text-sm text-[#B5B0A6]">
            No filings are present in this dataset.
          </p>
        </div>
      </main>
    );
  }

  const navigateToChapterTwo = () => {
    setIntroCompleted(true);
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'auto' });
      chapterBirthRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  };

  if (!introCompleted) {
    return (
      <ChapterOpeningCredits
        model={model}
        onEnterChapterTwo={navigateToChapterTwo}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#070709] text-[#F5F2EB]">
      {/* Sticky Cinematic Chapter Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#1E2028] bg-[#070709]/92 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3 sm:px-10">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setIntroCompleted(false)}
              className="font-mono-code truncate text-[11px] font-semibold tracking-widest text-[#C88D55] uppercase hover:text-[#DDA16B] sm:text-xs"
            >
              FileSure · The Rise &amp; The Record
            </button>

            <nav
              aria-label="Documentary chapters"
              className="hidden items-center gap-5 text-xs font-medium text-[#78736A] md:flex"
            >
              <a href="#chapter-birth" className="transition-colors hover:text-[#F5F2EB]">
                II. 2016 Birth
              </a>
              <a
                href="#chapter-financial-journey"
                className="transition-colors hover:text-[#F5F2EB]"
              >
                III. Financial Journey
              </a>
              <a href="#chapter-records" className="transition-colors hover:text-[#F5F2EB]">
                IV. The Records
              </a>
              <a
                href="#chapter-revelation"
                className="transition-colors hover:text-[#F5F2EB]"
              >
                V. Revelation
              </a>
            </nav>
          </div>

          <div
            className="inline-flex shrink-0 rounded border border-[#262830] bg-[#101114] p-0.5 text-xs font-medium"
            role="group"
            aria-label="Display currency unit"
          >
            <button
              type="button"
              onClick={() => setUnit('lakhs')}
              className={`rounded px-2.5 py-1 transition-colors ${
                unit === 'lakhs'
                  ? 'bg-[#20222A] text-[#C88D55]'
                  : 'text-[#78736A] hover:text-[#F5F2EB]'
              }`}
            >
              ₹ Lakhs
            </button>
            <button
              type="button"
              onClick={() => setUnit('crores')}
              className={`rounded px-2.5 py-1 transition-colors ${
                unit === 'crores'
                  ? 'bg-[#20222A] text-[#C88D55]'
                  : 'text-[#78736A] hover:text-[#F5F2EB]'
              }`}
            >
              ₹ Crores
            </button>
          </div>
        </div>

        {/* Mobile Chapter Navigation */}
        <nav
          aria-label="Mobile documentary chapters"
          className="flex items-center gap-4 overflow-x-auto border-t border-[#1E2028] px-5 py-2 text-[11px] font-medium text-[#78736A] md:hidden"
        >
          <a href="#chapter-birth" className="shrink-0 transition-colors hover:text-[#F5F2EB]">
            II. 2016 Birth
          </a>
          <a
            href="#chapter-financial-journey"
            className="shrink-0 transition-colors hover:text-[#F5F2EB]"
          >
            III. Journey
          </a>
          <a href="#chapter-records" className="shrink-0 transition-colors hover:text-[#F5F2EB]">
            IV. Records
          </a>
          <a href="#chapter-revelation" className="shrink-0 transition-colors hover:text-[#F5F2EB]">
            V. Revelation
          </a>
        </nav>
      </header>

      <main>
        <ChapterBirth
          ref={chapterBirthRef}
          model={model}
          unit={unit}
        />

        <ChapterFinancialJourney
          model={model}
          unit={unit}
          selectedFy={selectedFy}
          onSelectFy={setSelectedFy}
        />

        <ChapterRecords
          model={model}
          unit={unit}
          selectedFy={selectedFy}
          onSelectFy={setSelectedFy}
        />

        <ChapterRevelation
          model={model}
          unit={unit}
          onRevisitEvidence={() => {
            document.getElementById('chapter-records')?.scrollIntoView({ behavior: 'smooth' });
          }}
          onReplayCredits={() => {
            setIntroCompleted(false);
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
        />
      </main>

      <footer className="border-t border-[#1E2028] bg-[#101114] py-6">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 px-5 text-xs text-[#78736A] sm:flex-row sm:px-10">
          <span>FileSure — The Rise &amp; The Record</span>
          <span className="font-mono-code">
            SOURCE: filings.json ({model.rawCount} records · {model.timelineFilings.length} active)
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
