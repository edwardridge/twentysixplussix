// Republic of Ireland, 1 January to 31 December 2027. Amounts in euro a year.
import { chargeBands, type Household } from './types.ts'

const PERSONAL_CREDIT = 2_125
const EMPLOYEE_CREDIT = 2_125
const SINGLE_BAND = 46_500
const MARRIED_BAND = 55_500
const MARRIED_BAND_MAX_INCREASE = 37_500
const USC_EXEMPTION = 13_000

const employeeCredit = (pay: number) => Math.min(EMPLOYEE_CREDIT, pay * 0.2)

const beforeCredits = (income: number, standardBand: number) =>
  chargeBands(income, [
    { upTo: standardBand, rate: 0.2 },
    { upTo: Infinity, rate: 0.4 },
  ])

export function incomeTax(pay: number): number {
  return Math.max(0, beforeCredits(pay, SINGLE_BAND) - PERSONAL_CREDIT - employeeCredit(pay))
}

/** Joint assessment. The employee credit and the band increase stay with whoever earned them. */
export function jointIncomeTax(a: number, b: number): number {
  const band = MARRIED_BAND + Math.min(MARRIED_BAND_MAX_INCREASE, a, b)
  const credits = PERSONAL_CREDIT * 2 + employeeCredit(a) + employeeCredit(b)
  return Math.max(0, beforeCredits(a + b, band) - credits)
}

export function usc(pay: number): number {
  if (pay <= USC_EXEMPTION) return 0
  return chargeBands(pay, [
    { upTo: 12_012, rate: 0.005 },
    { upTo: 30_300, rate: 0.02 },
    { upTo: 70_044, rate: 0.03 },
    { upTo: Infinity, rate: 0.08 },
  ])
}

/** Class A. Worked out weekly, assuming the same pay every week. */
export function prsi(pay: number): number {
  const weekly = pay / 52
  if (weekly <= 352) return 0
  const credit = weekly <= 424 ? Math.max(0, 12 - Math.max(0, weekly - 352.01) / 6) : 0
  const week = (rate: number) => Math.max(0, weekly * rate - credit)
  // The rate goes up on 1 October 2027.
  return 39 * week(0.0435) + 13 * week(0.045)
}

export function irelandDeductions(h: Household) {
  if (h.kind === 'single') {
    return { incomeTax: incomeTax(h.pay), usc: usc(h.pay), prsi: prsi(h.pay) }
  }
  return {
    incomeTax: h.married
      ? jointIncomeTax(h.pay, h.partnerPay)
      : incomeTax(h.pay) + incomeTax(h.partnerPay),
    usc: usc(h.pay) + usc(h.partnerPay),
    prsi: prsi(h.pay) + prsi(h.partnerPay),
  }
}
