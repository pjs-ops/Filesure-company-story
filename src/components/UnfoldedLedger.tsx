import { AlertTriangle, ChevronLeft, ChevronRight, Layers, Paperclip } from 'lucide-react';
import { useInViewReveal } from '../hooks/useInViewReveal';
import type { CompanyStoryModel, FinancialYearRow } from '../types/filing';
import { formatInrAmount, type DisplayUnit } from '../utils/formatters';
import { buildStoryLensForYear } from '../utils/storyLens';

interface UnfoldedLedgerProps {
  model: CompanyStoryModel;
  unit: DisplayUnit;
  selectedFy: string;
  onSelectFy: (fy: string) => void;
}

interface PanelMeta {
  row: FinancialYearRow;
  hasDuplicate: boolean;
  hasFinancing: boolean;
  filingIds: string[];
  crestY: number;
  baseY: number;
}

function computeCrestY(revenueInr: number | null, maxRevenueInr: number): number {
  const bottomY = 232;
  const minCrestY = 46;
  const maxCrestY = 198;
  if (!revenueInr || revenueInr <= 0 || maxRevenueInr <= 0) {
    return bottomY - 34;
  }
  const normalized = Math.sqrt(revenueInr / maxRevenueInr);
  return Math.round(maxCrestY - normalized * (maxCrestY - minCrestY));
}

export function UnfoldedLedger({
  model,
  unit,
  selectedFy,
  onSelectFy,
}: UnfoldedLedgerProps) {
  const rows = model.financialYears;
  if (rows.length === 0) return null;

  const maxRevenueInr = Math.max(
    ...rows.map((r) => (r.revenueInr && r.revenueInr > 0 ? r.revenueInr : 0)),
    1
  );

  const panels: PanelMeta[] = rows.map((row) => {
    const lens = buildStoryLensForYear(model, row.financialYear, unit);
    const filings = lens?.relatedFilings ?? [];
    const hasDuplicate = (lens?.duplicateAccounts.length ?? 0) > 0;
    const hasFinancing = filings.some(
      (f) =>
        f.form === 'Share allotment' ||
        f.form === 'Loan registered' ||
        f.form === 'Loan repaid'
    );
    const filingIds = Array.from(new Set(filings.map((f) => f.id)));
    return {
      row,
      hasDuplicate,
      hasFinancing,
      filingIds,
      crestY: computeCrestY(row.revenueInr, maxRevenueInr),
      baseY: 244,
    };
  });

  const currentIdx = rows.findIndex((r) => r.financialYear === selectedFy);
  const panelWidth = 104;
  const startX = 27;
  const svgWidth = startX * 2 + panels.length * panelWidth;
  const { ref: ledgerRef, isVisible } = useInViewReveal<HTMLElement>(0.1);

  const handleKeyStep = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight' && idx < rows.length - 1) {
      e.preventDefault();
      onSelectFy(rows[idx + 1].financialYear);
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      onSelectFy(rows[idx - 1].financialYear);
    }
  };

  return (
    <section
      ref={ledgerRef}
      id="unfolded-ledger"
      aria-labelledby="unfolded-ledger-heading"
      className="scroll-mt-16 space-y-5"
    >
      {/* Header & Year Stepper */}
      <div className="flex flex-col justify-between gap-3 border-b border-[#E2DDD3] pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-[#47766F] uppercase">
            The Unfolded Ledger
          </p>
          <h2
            id="unfolded-ledger-heading"
            className="font-editorial mt-0.5 text-2xl font-medium tracking-tight text-[#202D35] sm:text-3xl"
          >
            Nine Financial Years, Unfolded
          </h2>
          <p className="mt-1 text-sm text-[#5C6970]">
            Each fold&rsquo;s height reflects reported revenue. Select any paper panel
            to inspect its filings and anomalies below.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => currentIdx > 0 && onSelectFy(rows[currentIdx - 1].financialYear)}
            disabled={currentIdx <= 0}
            aria-label="Previous financial year"
            className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#D5CFC3] bg-[#FCFBF8] text-[#202D35] transition-colors hover:bg-[#EAE5DC] disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[88px] text-center text-xs font-semibold text-[#202D35] tabular-nums">
            FY {selectedFy}
          </span>
          <button
            type="button"
            onClick={() =>
              currentIdx >= 0 &&
              currentIdx < rows.length - 1 &&
              onSelectFy(rows[currentIdx + 1].financialYear)
            }
            disabled={currentIdx < 0 || currentIdx >= rows.length - 1}
            aria-label="Next financial year"
            className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#D5CFC3] bg-[#FCFBF8] text-[#202D35] transition-colors hover:bg-[#EAE5DC] disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Desktop Continuous Folded Paper SVG */}
      <div
        className={`hidden rounded-lg border border-[#E2DDD3] bg-[#F2EFE8]/60 p-5 shadow-[0_1px_3px_rgba(32,45,53,0.05)] transition-all duration-700 md:block ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
          }`}
      >
        <svg
          viewBox={`0 0 ${svgWidth} 296`}
          className="w-full overflow-visible select-none"
          role="img"
          aria-label="Interactive folded paper ledger showing revenue height and data-quality markers from FY 2016-17 to FY 2024-25"
        >
          <defs>
            <filter id="paper-shadow" x="-10%" y="-10%" width="120%" height="125%">
              <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#202D35" floodOpacity="0.10" />
            </filter>
          </defs>

          {panels.map((p, idx) => {
            const x = startX + idx * panelWidth;
            const xEnd = x + panelWidth;
            const isSelected = p.row.financialYear === selectedFy;
            const isMissing = p.row.status === 'missing';
            const isRevised = p.row.status === 'revised';
            const isAnomaly = p.row.hasScaleAnomaly;
            const prevCrest = idx > 0 ? panels[idx - 1].crestY : p.crestY + 12;
            const nextCrest =
              idx < panels.length - 1 ? panels[idx + 1].crestY : p.crestY + 8;

            // Paper facet skew for accordion feel
            const leftTopY = Math.round((prevCrest + p.crestY) / 2);
            const rightTopY = Math.round((p.crestY + nextCrest) / 2);
            const midX = x + panelWidth / 2;

            // Alternating subtle ivory / warm stone facets
            let fill = idx % 2 === 0 ? '#FCFBF8' : '#EFECE4';
            if (isAnomaly) fill = '#F7EDE4';
            if (isSelected) fill = '#FFFFFF';

            const strokeColor = isSelected
              ? '#47766F'
              : isAnomaly
                ? '#B98761'
                : '#D5CFC3';

            const liftY = isSelected ? -5 : 0;

            return (
              <g
                key={p.row.financialYear}
                transform={`translate(0, ${liftY})`}
                onClick={() => onSelectFy(p.row.financialYear)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectFy(p.row.financialYear);
                  } else {
                    handleKeyStep(e, idx);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-pressed={isSelected}
                aria-label={`FY ${p.row.financialYear}: ${isMissing
                    ? 'Missing accounts'
                    : formatInrAmount(p.row.revenueInr, unit)
                  }${isRevised ? ', Revised accounts' : ''}${p.hasDuplicate ? ', Duplicate filing collapsed' : ''
                  }${p.hasFinancing ? ', Financing event' : ''}${isAnomaly ? ', Unit anomaly flagged' : ''
                  }`}
                className="cursor-pointer outline-none transition-transform duration-200"
                filter={isSelected ? 'url(#paper-shadow)' : undefined}
              >
                <title>
                  {`FY ${p.row.financialYear} — ${isMissing
                      ? 'Missing Accounts'
                      : `Revenue ${formatInrAmount(p.row.revenueInr, unit)}`
                    }`}
                </title>

                {/* 1. Revised Accounts: Overlapping translucent paper layer behind */}
                {isRevised && (
                  <polygon
                    points={`${x + 6},${leftTopY - 12} ${midX + 6},${p.crestY - 12} ${xEnd + 5},${rightTopY - 10} ${xEnd + 5},${p.baseY - 10} ${x + 6},${p.baseY - 8}`}
                    fill="#FCFBF8"
                    fillOpacity={isSelected ? '0.92' : '0.68'}
                    stroke="#47766F"
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                    className="transition-all duration-300"
                    transform={isSelected ? 'translate(4, -3)' : 'translate(0, 0)'}
                  />
                )}

                {/* 2. Missing Year: Interrupted / Torn Paper Section */}
                {isMissing ? (
                  <g>
                    <path
                      d={`M ${x} ${leftTopY} L ${x + 18} ${p.crestY + 8} L ${x + 34} ${p.crestY - 4} L ${x + 52} ${p.crestY + 14} L ${x + 70} ${p.crestY - 2} L ${x + 88} ${p.crestY + 10} L ${xEnd} ${rightTopY} L ${xEnd} ${p.baseY} L ${x + 78} ${p.baseY - 8} L ${x + 56} ${p.baseY + 4} L ${x + 32} ${p.baseY - 6} L ${x} ${p.baseY} Z`}
                      fill="#F6F4EF"
                      fillOpacity="0.75"
                      stroke={isSelected ? '#47766F' : '#B98761'}
                      strokeWidth={isSelected ? 2 : 1.4}
                      strokeDasharray="5 4"
                    />
                    <text
                      x={midX}
                      y={(p.crestY + p.baseY) / 2 + 4}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="600"
                      fill="#9A6A45"
                    >
                      TORN / MISSING
                    </text>
                  </g>
                ) : (
                  /* Normal / Anomaly Folded Paper Polygon */
                  <g>
                    <polygon
                      points={`${x},${leftTopY} ${midX},${p.crestY} ${xEnd},${rightTopY} ${xEnd},${p.baseY} ${x},${p.baseY}`}
                      fill={fill}
                      stroke={strokeColor}
                      strokeWidth={isSelected ? 2 : 1.2}
                    />
                    {/* Top Revenue Crest Line */}
                    <polyline
                      points={`${x},${leftTopY} ${midX},${p.crestY} ${xEnd},${rightTopY}`}
                      fill="none"
                      stroke={isAnomaly ? '#B98761' : '#47766F'}
                      strokeWidth={isSelected ? 3.5 : 2.5}
                      strokeLinecap="round"
                      className={isVisible ? 'animate-svg-draw' : undefined}
                    />
                    {/* Center Vertical Fold Crease */}
                    <line
                      x1={midX}
                      y1={p.crestY}
                      x2={midX}
                      y2={p.baseY}
                      stroke="#E2DDD3"
                      strokeWidth="1"
                      strokeDasharray="2 3"
                    />
                  </g>
                )}

                {/* 3. Financing Event: Subtle Metallic Paper Clasp at top edge */}
                {p.hasFinancing && (
                  <g transform={`translate(${midX - 7}, ${p.crestY - 13})`}>
                    <rect
                      x="0"
                      y="0"
                      width="14"
                      height="20"
                      rx="4"
                      fill="none"
                      stroke="#6D7A82"
                      strokeWidth="1.8"
                    />
                    <rect
                      x="3"
                      y="4"
                      width="8"
                      height="12"
                      rx="2"
                      fill="none"
                      stroke="#9AA3A8"
                      strokeWidth="1.2"
                    />
                  </g>
                )}

                {/* 4. Duplicate Filing: Secondary Ghosted Filing Stamp */}
                {p.hasDuplicate && (
                  <g
                    transform={`translate(${x + 12}, ${p.baseY - 46})`}
                    className={isVisible ? 'animate-stamp-press' : undefined}
                  >
                    <rect
                      x="0"
                      y="0"
                      width="34"
                      height="15"
                      rx="2"
                      fill="none"
                      stroke="#6D7A82"
                      strokeWidth="1"
                      strokeDasharray="2 2"
                    />
                    <text
                      x="17"
                      y="10.5"
                      textAnchor="middle"
                      fontSize="8"
                      fontWeight="600"
                      fill="#5C6970"
                    >
                      DUP×2
                    </text>
                  </g>
                )}

                {/* 5. Unusual Movement: Investigation Marker */}
                {isAnomaly && (
                  <g transform={`translate(${midX}, ${p.crestY - 16})`}>
                    <circle r="9" fill="#B98761" />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="#FCFBF8"
                    >
                      !
                    </text>
                  </g>
                )}

                {/* Revenue & FY Labels on Paper */}
                {!isMissing && (
                  <text
                    x={midX}
                    y={Math.min(p.baseY - 16, p.crestY + 26)}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill={isAnomaly ? '#7D5333' : '#202D35'}
                    className="tabular-nums"
                  >
                    {formatInrAmount(p.row.revenueInr, unit)}
                  </text>
                )}

                {/* Year Marker Below Sheet */}
                <circle
                  cx={midX}
                  cy={p.baseY + 14}
                  r={isSelected ? 4.5 : 3}
                  fill={
                    isSelected
                      ? '#47766F'
                      : isMissing || isAnomaly
                        ? '#B98761'
                        : '#202D35'
                  }
                />
                <text
                  x={midX}
                  y={p.baseY + 32}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={isSelected ? '700' : '500'}
                  fill={isSelected ? '#202D35' : '#5C6970'}
                >
                  {p.row.financialYear}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Tactile Paper Symbol Legend */}
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#E2DDD3] pt-3.5 text-xs text-[#5C6970]">
          <span className="font-semibold text-[#202D35]">Paper Symbols:</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-4 border border-dashed border-[#B98761] bg-[#F6F4EF]" />
            Torn edge = Missing year
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-[#47766F]" />
            Overlapping sheet = Revised accounts
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="rounded border border-dashed border-[#6D7A82] px-1 font-mono-code text-[9px] text-[#5C6970]">
              DUP
            </span>
            Ghosted stamp = Duplicate filing
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Paperclip className="h-3.5 w-3.5 text-[#6D7A82]" />
            Metallic clasp = Financing event
          </span>
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 text-[#B98761]" />
            Copper fold = Unusual movement
          </span>
        </div>
      </div>

      {/* Mobile Vertical Accordion-Folded Ledger (Zero Horizontal Overflow) */}
      <div className="space-y-2.5 md:hidden">
        {panels.map((p) => {
          const isSelected = p.row.financialYear === selectedFy;
          const isMissing = p.row.status === 'missing';
          const isRevised = p.row.status === 'revised';
          const isAnomaly = p.row.hasScaleAnomaly;
          const barPct =
            p.row.revenueInr && p.row.revenueInr > 0
              ? Math.max(8, Math.round(Math.sqrt(p.row.revenueInr / maxRevenueInr) * 100))
              : 0;

          return (
            <button
              key={p.row.financialYear}
              type="button"
              onClick={() => onSelectFy(p.row.financialYear)}
              aria-pressed={isSelected}
              className={`block w-full rounded-lg border p-3.5 text-left transition-colors ${isSelected
                  ? 'border-[#47766F] bg-[#FFFFFF] ring-2 ring-[#47766F]/20'
                  : isMissing
                    ? 'border-dashed border-[#B98761] bg-[#F6F4EF]/80'
                    : isAnomaly
                      ? 'border-[#B98761]/60 bg-[#F7EDE4]/60'
                      : 'border-[#E2DDD3] bg-[#FCFBF8]'
                }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#202D35]">
                    FY {p.row.financialYear}
                  </span>
                  {isRevised && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#47766F]">
                      <Layers className="h-3 w-3" /> Revised
                    </span>
                  )}
                  {p.hasDuplicate && (
                    <span className="rounded border border-dashed border-[#6D7A82] px-1 font-mono-code text-[9px] text-[#5C6970]">
                      DUP
                    </span>
                  )}
                  {p.hasFinancing && (
                    <Paperclip className="h-3 w-3 text-[#6D7A82]" aria-label="Financing event" />
                  )}
                  {isAnomaly && (
                    <AlertTriangle className="h-3.5 w-3.5 text-[#B98761]" aria-label="Unit anomaly" />
                  )}
                </div>

                <span className="text-xs font-semibold text-[#202D35] tabular-nums">
                  {isMissing ? 'Missing' : formatInrAmount(p.row.revenueInr, unit)}
                </span>
              </div>

              {/* Proportional Fold Bar */}
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-xs bg-[#EAE5DC]">
                {isMissing ? (
                  <div className="h-full w-full border-t-2 border-dashed border-[#B98761]" />
                ) : (
                  <div
                    className={`h-full transition-all duration-300 ${isAnomaly ? 'bg-[#B98761]' : 'bg-[#47766F]'
                      }`}
                    style={{ width: `${barPct}%` }}
                  />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
