import type { Answers, Topic } from './answers.ts'

/** Reads "28000", "28,000" or "£28,000.50". Returns null for anything else. */
export function parsePounds(text: string): number | null {
  const cleaned = text.replace(/[£,\s]/g, '')
  return /^\d{1,8}(\.\d{1,2})?$/.test(cleaned) ? Number(cleaned) : null
}

/** Reads a whole number from 0 to `max`. */
export function parseCount(text: string, max = 999): number | null {
  const cleaned = text.trim()
  return /^\d{1,3}$/.test(cleaned) && Number(cleaned) <= max ? Number(cleaned) : null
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
  | 'rates'
  | 'home-value'
  | 'car-age'
  | 'car-co2'
  | 'students'
  | 'children'
  | 'pension'
  | 'partner-pension'

/** The questions to ask, in order. Only includes what the chosen topics need. */
export function stepsFor(a: Answers): Step[] {
  const chose = (...topics: Topic[]) => topics.some((topic) => a.topics.includes(topic))
  const couple = a.household === 'couple'
  const steps: Step[] = []

  if (chose('tax', 'health', 'children', 'pension')) steps.push('who')
  // Marriage changes tax, and healthcare cards depend on pay after tax.
  if (couple && chose('tax', 'health')) steps.push('married')
  if (chose('tax', 'health', 'children')) {
    steps.push('pay')
    if (couple) steps.push('partner-pay')
  }
  if (chose('health')) steps.push('gp', 'medicines', 'emergency', 'insurance')
  if (chose('property')) steps.push('rates', 'home-value')
  if (chose('car')) steps.push('car-age', 'car-co2')
  if (chose('students')) steps.push('students')
  if (chose('children')) steps.push('children')
  if (chose('pension')) {
    steps.push('pension')
    if (couple) steps.push('partner-pension')
  }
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
  rates: (a) => parsePounds(a.ratesBill) !== null,
  'home-value': (a) => (parsePounds(a.homeValue) ?? 0) > 0,
  'car-age': (a) => a.carAge !== '',
  'car-co2': (a) => parseCount(a.carCo2) !== null,
  students: (a) => parseCount(a.students, 20) !== null,
  children: (a) => parseCount(a.children, 20) !== null,
  pension: (a) => parseCount(a.pensionYears, 60) !== null,
  'partner-pension': (a) => parseCount(a.partnerPensionYears, 60) !== null,
}

export const isAnswered = (step: Step, a: Answers) => answered[step](a)

/** The page after `step`, or the first page if no step is given. */
export function pathAfter(step: Step | null, a: Answers): string {
  const steps = stepsFor(a)
  const next = steps[step ? steps.indexOf(step) + 1 : 0]
  return next ? `/questions/${next}` : '/result'
}
