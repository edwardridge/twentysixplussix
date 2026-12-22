import { irelandDeductions } from './ireland.ts'
import type { Household } from './types.ts'
import { ukDeductions } from './uk.ts'

// European Central Bank reference rate, 21 December 2026: €1 = £0.83743.
export const GBP_PER_EUR = 0.83743

const toEur = (gbp: number) => gbp / GBP_PER_EUR
const toNearestTen = (n: number) => Math.round(n / 10) * 10

export function compare(h: Household) {
  const inEuro: Household =
    h.kind === 'single'
      ? { ...h, pay: toEur(h.pay) }
      : { ...h, pay: toEur(h.pay), partnerPay: toEur(h.partnerPay) }

  const uk = ukDeductions(h)
  const ie = irelandDeductions(inEuro)

  const ukLines = {
    incomeTax: Math.round(uk.incomeTax),
    nationalInsurance: Math.round(uk.nationalInsurance),
  }
  const line = (eur: number) => ({ eur: Math.round(eur), gbp: Math.round(eur * GBP_PER_EUR) })
  const ieLines = { incomeTax: line(ie.incomeTax), usc: line(ie.usc), prsi: line(ie.prsi) }

  // Totals are added from the rounded lines, so the tables on the page add up.
  const ukTotal = ukLines.incomeTax + ukLines.nationalInsurance
  const ieTotal = {
    eur: ieLines.incomeTax.eur + ieLines.usc.eur + ieLines.prsi.eur,
    gbp: ieLines.incomeTax.gbp + ieLines.usc.gbp + ieLines.prsi.gbp,
  }
  const now = toNearestTen(ukTotal)
  const united = toNearestTen(ieTotal.gbp)
  const pay = h.kind === 'single' ? h.pay : h.pay + h.partnerPay

  return {
    payGbp: pay,
    payEur: Math.round(toEur(pay)),
    uk: { ...ukLines, total: ukTotal },
    ie: { ...ieLines, total: ieTotal },
    headline: { now, united, difference: united - now },
  }
}

export type Comparison = ReturnType<typeof compare>
