import type { Answers } from './answers.ts'
import type { HealthNeeds } from './health/compare.ts'
import type { Household } from './tax/types.ts'

/** Reads "28000", "28,000" or "£28,000.50". Returns null for anything else. */
export function parsePounds(text: string): number | null {
  const cleaned = text.replace(/[£,\s]/g, '')
  return /^\d{1,8}(\.\d{1,2})?$/.test(cleaned) ? Number(cleaned) : null
}

/** Reads a whole number up to 999. */
export function parseCount(text: string): number | null {
  const cleaned = text.trim()
  return /^\d{1,3}$/.test(cleaned) ? Number(cleaned) : null
}

export type Step =
  | 'who'
  | 'married'
  | 'pay'
  | 'partner-pay'
  | 'gp'
  | 'medicines'
  | 'emergency'
  | 'insurance'

/** The questions to ask, in order. Healthcare needs pay too, because it decides who gets a card. */
export function stepsFor(a: Answers): Step[] {
  const steps: Step[] =
    a.household === 'couple' ? ['who', 'married', 'pay', 'partner-pay'] : ['who', 'pay']
  if (a.topics.includes('health')) steps.push('gp', 'medicines', 'emergency', 'insurance')
  return steps
}

const answered: Record<Step, (a: Answers) => boolean> = {
  who: (a) => a.household !== '',
  married: (a) => a.married !== '',
  pay: (a) => (parsePounds(a.pay) ?? 0) > 0,
  'partner-pay': (a) => parsePounds(a.partnerPay) !== null,
  gp: (a) => parseCount(a.gpVisits) !== null,
  medicines: (a) => a.medicines !== '',
  emergency: (a) => parseCount(a.emergencyVisits) !== null,
  insurance: (a) => a.insurance !== '',
}

export const isAnswered = (step: Step, a: Answers) => answered[step](a)

/** Returns null until every question has a usable answer. */
export function readAnswers(a: Answers): { household: Household; needs: HealthNeeds } | null {
  if (a.topics.length === 0 || !stepsFor(a).every((step) => isAnswered(step, a))) return null
  const pay = parsePounds(a.pay)!
  return {
    household:
      a.household === 'couple'
        ? { kind: 'couple', married: a.married === 'yes', pay, partnerPay: parsePounds(a.partnerPay)! }
        : { kind: 'single', pay },
    needs: {
      gpVisits: parseCount(a.gpVisits) ?? 0,
      emergencyVisits: parseCount(a.emergencyVisits) ?? 0,
      medicines: a.medicines === 'yes',
      insurance: a.insurance === 'yes',
    },
  }
}
