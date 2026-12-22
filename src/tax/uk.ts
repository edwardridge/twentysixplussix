// Northern Ireland, 6 April 2026 to 5 April 2027. Amounts in pounds a year.
import { chargeBands, type Household } from './types.ts'

const PERSONAL_ALLOWANCE = 12_570
const ALLOWANCE_TAPER_START = 100_000
const BASIC_BAND = 37_700
const ADDITIONAL_RATE_START = 125_140
const HIGHER_RATE_START = 50_270
const MARRIAGE_ALLOWANCE = 1_260

export function incomeTax(pay: number, allowance = PERSONAL_ALLOWANCE): number {
  const taper = Math.max(0, (pay - ALLOWANCE_TAPER_START) / 2)
  const taxable = Math.max(0, pay - Math.max(0, allowance - taper))
  return chargeBands(taxable, [
    { upTo: BASIC_BAND, rate: 0.2 },
    { upTo: ADDITIONAL_RATE_START, rate: 0.4 },
    { upTo: Infinity, rate: 0.45 },
  ])
}

export function nationalInsurance(pay: number): number {
  return chargeBands(pay, [
    { upTo: 12_570, rate: 0 },
    { upTo: 50_270, rate: 0.08 },
    { upTo: Infinity, rate: 0.02 },
  ])
}

/** Income tax for a married couple, claiming Marriage Allowance when it saves money. */
function marriedIncomeTax(a: number, b: number): number {
  const lower = Math.min(a, b)
  const higher = Math.max(a, b)
  const without = incomeTax(lower) + incomeTax(higher)
  if (lower >= PERSONAL_ALLOWANCE || higher > HIGHER_RATE_START) return without
  const claimed =
    incomeTax(lower, PERSONAL_ALLOWANCE - MARRIAGE_ALLOWANCE) +
    Math.max(0, incomeTax(higher) - MARRIAGE_ALLOWANCE * 0.2)
  return Math.min(without, claimed)
}

export function ukDeductions(h: Household) {
  if (h.kind === 'single') {
    return { incomeTax: incomeTax(h.pay), nationalInsurance: nationalInsurance(h.pay) }
  }
  return {
    incomeTax: h.married
      ? marriedIncomeTax(h.pay, h.partnerPay)
      : incomeTax(h.pay) + incomeTax(h.partnerPay),
    nationalInsurance: nationalInsurance(h.pay) + nationalInsurance(h.partnerPay),
  }
}
