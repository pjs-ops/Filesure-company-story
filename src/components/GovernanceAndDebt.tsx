import { AlertTriangle, Landmark, Users } from 'lucide-react';
import type { CompanyStoryModel } from '../types/filing';
import { formatInrAmount, formatIsoDate, type DisplayUnit } from '../utils/formatters';

interface GovernanceAndDebtProps {
  model: CompanyStoryModel;
  unit: DisplayUnit;
}

export function GovernanceAndDebt({ model, unit }: GovernanceAndDebtProps) {
  return (
    <section
      id="governance-debt"
      aria-labelledby="governance-debt-heading"
      className="scroll-mt-16 space-y-5"
    >
      <div className="border-b border-[#E2DDD3] pb-4">
        <p className="text-[11px] font-semibold tracking-wider text-[#47766F] uppercase">
          Corporate Structure
        </p>
        <h2
          id="governance-debt-heading"
          className="font-editorial mt-0.5 text-2xl font-medium tracking-tight text-[#202D35]"
        >
          Governance, Equity &amp; Debt Facilities
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Directors & Equity */}
        <div className="rounded-lg border border-[#E2DDD3] bg-[#FCFBF8] p-5 sm:p-6">
          <div className="flex items-center gap-2 border-b border-[#EAE5DC] pb-3">
            <Users className="h-4 w-4 text-[#47766F]" />
            <h3 className="text-sm font-semibold text-[#202D35]">
              Board of Directors
            </h3>
          </div>

          {model.directors.length === 0 ? (
            <p className="mt-4 text-sm text-[#6D7A82]">No director records found.</p>
          ) : (
            <ul className="mt-3 divide-y divide-[#EAE5DC]">
              {model.directors.map((dir) => (
                <li
                  key={dir.name}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <div className="font-medium text-[#202D35]">{dir.name}</div>
                    <div className="mt-0.5 text-xs text-[#5C6970]">
                      Appointed {formatIsoDate(dir.joinedDate)}{' '}
                      <span className="font-mono-code text-[#78848B]">
                        ({dir.joinedFilingId})
                      </span>
                      {dir.leftDate && (
                        <>
                          {' '}
                          · Resigned {formatIsoDate(dir.leftDate)}{' '}
                          <span className="font-mono-code text-[#78848B]">
                            ({dir.leftFilingId})
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                      dir.status === 'active'
                        ? 'border-[#47766F]/30 bg-[#47766F]/10 text-[#355A54]'
                        : 'border-[#D5CFC3] bg-[#F6F4EF] text-[#5C6970]'
                    }`}
                  >
                    {dir.status === 'active' ? 'Active' : 'Resigned'}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 border-t border-[#EAE5DC] pt-3.5 text-xs text-[#5C6970]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>
                Initial capital:{' '}
                <strong className="font-medium text-[#202D35] tabular-nums">
                  {formatInrAmount(model.incorporationCapitalInr, unit)}
                </strong>
              </span>
              <span>
                Equity allotted:{' '}
                <strong className="font-medium text-[#202D35] tabular-nums">
                  {formatInrAmount(model.equityRaisedInr, unit)}
                </strong>{' '}
                ({model.sharesAllotted.toLocaleString('en-IN')} shares)
              </span>
            </div>
          </div>
        </div>

        {/* Debt / Loans */}
        <div className="rounded-lg border border-[#E2DDD3] bg-[#FCFBF8] p-5 sm:p-6">
          <div className="flex items-center gap-2 border-b border-[#EAE5DC] pb-3">
            <Landmark className="h-4 w-4 text-[#47766F]" />
            <h3 className="text-sm font-semibold text-[#202D35]">
              Registered Loans &amp; Charges
            </h3>
          </div>

          {model.loans.length === 0 ? (
            <p className="mt-4 text-sm text-[#6D7A82]">
              No loan registration or repayment filings found.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {model.loans.map((loan) => (
                <div
                  key={`${loan.lender}-${loan.amountInr}`}
                  className="rounded-md border border-[#E2DDD3] bg-[#F6F4EF]/70 p-4 text-sm"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-medium text-[#202D35]">{loan.lender}</span>
                    <span className="font-semibold text-[#202D35] tabular-nums">
                      {formatInrAmount(loan.amountInr, unit)}
                    </span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-1 gap-1.5 text-xs text-[#5C6970] sm:grid-cols-2">
                    <div>
                      Registered:{' '}
                      <strong className="font-medium text-[#202D35]">
                        {formatIsoDate(loan.registeredDate)}
                      </strong>{' '}
                      {loan.registeredFilingId && (
                        <span className="font-mono-code text-[#78848B]">
                          ({loan.registeredFilingId})
                        </span>
                      )}
                    </div>
                    <div>
                      Repaid:{' '}
                      <strong className="font-medium text-[#202D35]">
                        {formatIsoDate(loan.repaidDate)}
                      </strong>{' '}
                      {loan.repaidFilingId && (
                        <span className="font-mono-code text-[#78848B]">
                          ({loan.repaidFilingId})
                        </span>
                      )}
                    </div>
                  </div>
                  {loan.hasChronologyAnomaly && (
                    <div className="mt-3 flex items-start gap-2 rounded border border-[#B98761]/40 bg-[#B98761]/10 p-2.5 text-xs text-[#6B4528]">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A6A45]" />
                      <span>
                        <strong>Chronology discrepancy:</strong> Repayment date (
                        {formatIsoDate(loan.repaidDate)}) precedes registration date (
                        {formatIsoDate(loan.registeredDate)}). Verify charge satisfaction
                        records before relying on facility status.
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
