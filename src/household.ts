import type { Answers } from './answers.ts'
import type { Household } from './tax/types.ts'

/** Reads "28000", "28,000" or "£28,000.50". Returns null for anything else. */
export function parsePounds(text: string): number | null {
  const cleaned = text.replace(/[£,\s]/g, '')
  return /^\d{1,8}(\.\d{1,2})?$/.test(cleaned) ? Number(cleaned) : null
}

export type Step = 'who' | 'married' | 'pay' | 'partner-pay'

export const stepsFor = (a: Answers): Step[] =>
  a.household === 'couple' ? ['who', 'married', 'pay', 'partner-pay'] : ['who', 'pay']

export function isAnswered(step: Step, a: Answers): boolean {
  switch (step) {
    case 'who':
      return a.household !== ''
    case 'married':
      return a.married !== ''
    case 'pay':
      return (parsePounds(a.pay) ?? 0) > 0
    case 'partner-pay':
      return parsePounds(a.partnerPay) !== null
  }
}

/** Returns null until every question has a usable answer. */
export function readHousehold(a: Answers): Household | null {
  if (!stepsFor(a).every((step) => isAnswered(step, a))) return null
  const pay = parsePounds(a.pay)!
  return a.household === 'couple'
    ? { kind: 'couple', married: a.married === 'yes', pay, partnerPay: parsePounds(a.partnerPay)! }
    : { kind: 'single', pay }
}
