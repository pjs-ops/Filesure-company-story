import { CheckCircle2 } from 'lucide-react';
import type { DataObservation } from '../types/filing';

interface DataObservationsProps {
  observations: DataObservation[];
}

export function DataObservations({ observations }: DataObservationsProps) {
  const confirmed = observations.filter((o) => o.category === 'confirmed_issue');
  const investigations = observations.filter((o) => o.category === 'investigation_required');

  return (
    <section
      id="data-observations"
      aria-labelledby="data-observations-heading"
      className="scroll-mt-16 space-y-5"
    >
      <div className="border-b border-[#E2DDD3] pb-4">
        <p className="text-[11px] font-semibold tracking-wider text-[#47766F] uppercase">
          Audit &amp; Data Integrity
        </p>
        <h2
          id="data-observations-heading"
          className="font-editorial mt-0.5 text-2xl font-medium tracking-tight text-[#202D35]"
        >
          Data Observations &amp; Handling Report
        </h2>
        <p className="mt-1 text-sm text-[#5C6970]">
          Confirmed normalization actions distinguished from unusual patterns requiring
          professional verification. No source records are silently deleted.
        </p>
      </div>

      {observations.length === 0 ? (
        <div className="flex items-center gap-2 rounded-lg border border-[#47766F]/30 bg-[#47766F]/10 p-4 text-sm text-[#202D35]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#47766F]" />
          <span>No data-quality issues or anomalies detected in the provided filings.</span>
        </div>
      ) : (
        <div className="rounded-lg border border-[#E2DDD3] bg-[#FCFBF8]">
          {/* Section A: Confirmed Data-Quality Issues */}
          <div className="border-b border-[#E2DDD3] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold tracking-wider text-[#202D35] uppercase">
                1. Confirmed Data-Quality Issues ({confirmed.length})
              </h3>
              <span className="text-xs text-[#6D7A82]">Resolved during normalization</span>
            </div>

            <div className="mt-4 divide-y divide-[#EAE5DC]">
              {confirmed.map((obs) => (
                <div
                  key={obs.id}
                  className="grid grid-cols-1 gap-2 py-3.5 first:pt-0 last:pb-0 md:grid-cols-12 md:gap-6"
                >
                  <div className="md:col-span-4">
                    <div className="text-sm font-medium text-[#202D35]">{obs.title}</div>
                    {obs.affectedIds.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {obs.affectedIds.map((id) => (
                          <span
                            key={id}
                            className="rounded border border-[#DCD6CA] bg-[#F6F4EF] px-1.5 py-0.5 font-mono-code text-[11px] text-[#4A5861]"
                          >
                            {id}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="space-y-1 text-xs leading-relaxed text-[#4A5861] md:col-span-8">
                    <p>{obs.description}</p>
                    <p className="text-[#5C6970]">
                      <strong className="font-semibold text-[#202D35]">Handling:</strong>{' '}
                      {obs.handling}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section B: Unusual Patterns Requiring Investigation */}
          <div className="bg-[#B98761]/[0.04] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold tracking-wider text-[#7D5333] uppercase">
                2. Patterns Requiring Investigation ({investigations.length})
              </h3>
              <span className="text-xs text-[#9A6A45]">Preserved verbatim for review</span>
            </div>

            {investigations.length === 0 ? (
              <p className="mt-3 text-xs text-[#6D7A82]">
                No unexplained financial or chronological anomalies detected.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-[#E2DDD3]">
                {investigations.map((obs) => (
                  <div
                    key={obs.id}
                    className="grid grid-cols-1 gap-2 py-3.5 first:pt-0 last:pb-0 md:grid-cols-12 md:gap-6"
                  >
                    <div className="md:col-span-4">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 shrink-0 rounded-full bg-[#B98761]" />
                        <span className="text-sm font-medium text-[#202D35]">
                          {obs.title}
                        </span>
                      </div>
                      {obs.affectedIds.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1 pl-4">
                          {obs.affectedIds.map((id) => (
                            <span
                              key={id}
                              className="rounded border border-[#B98761]/40 bg-[#FCFBF8] px-1.5 py-0.5 font-mono-code text-[11px] text-[#7D5333]"
                            >
                              {id}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="space-y-1 text-xs leading-relaxed text-[#4A5861] md:col-span-8">
                      <p>{obs.description}</p>
                      <p className="text-[#5C6970]">
                        <strong className="font-semibold text-[#202D35]">Handling:</strong>{' '}
                        {obs.handling}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
