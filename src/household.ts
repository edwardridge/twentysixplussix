import type { Answers } from './answers.ts'
import { copy } from './copy.ts'
import type { Household } from './tax/types.ts'

/** Reads "28000", "28,000" or "£28,000.50". Returns null for anything else. */
export function parsePounds(text: string): number | null {
  const cleaned = text.replace(/[£,\s]/g, '')
  return /^\d{1,8}(\.\d{1,2})?$/.test(cleaned) ? Number(cleaned) : null
}

export type Errors = Partial<Record<'household' | 'married' | 'pay' | 'partnerPay', string>>

export function readHousehold(
  a: Answers,
): { household: Household; errors?: never } | { household?: never; errors: Errors } {
  const text = copy.questions
  const errors: Errors = {}
  const pay = parsePounds(a.pay)
  const partnerPay = parsePounds(a.partnerPay)

  if (!a.household) errors.household = text.errorHousehold
  if (!pay) errors.pay = text.errorPay
  if (a.household === 'couple') {
    if (!a.married) errors.married = text.errorMarried
    if (partnerPay === null) errors.partnerPay = text.errorPartnerPay
  }
  if (Object.keys(errors).length > 0) return { errors }

  return {
    household:
      a.household === 'couple'
        ? { kind: 'couple', married: a.married === 'yes', pay: pay!, partnerPay: partnerPay! }
        : { kind: 'single', pay: pay! },
  }
}
