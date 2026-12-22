// What a household would pay for healthcare under the Republic of Ireland's rules.
// GP visits, prescriptions, A&E and hospital care are free in Northern Ireland, so that side is £0.
import { GBP_PER_EUR, toEuro } from '../tax/compare.ts'
import { irelandDeductions } from '../tax/ireland.ts'
import type { Household } from '../tax/types.ts'

// Weekly income limits after tax, PRSI and USC, before any allowance for rent, childcare and so on.
const MEDICAL_CARD_LIMIT = { single: 184, couple: 266.5 }
const GP_CARD_LIMIT = { single: 418, couple: 607 }

const GP_VISIT = 65
const EMERGENCY_VISIT = 100
const MEDICINES_MONTHLY_LIMIT = 80
const MEDICINES_MONTHLY_LIMIT_WITH_CARD = 15
const INSURANCE_PER_ADULT = 1_950

export type HealthNeeds = {
  gpVisits: number
  emergencyVisits: number
  medicines: boolean
  insurance: boolean
}

export type Card = 'medical' | 'gp' | null

export function cardFor(household: Household): Card {
  const h = toEuro(household)
  const pay = h.kind === 'single' ? h.pay : h.pay + h.partnerPay
  const { incomeTax, usc, prsi } = irelandDeductions(h)
  const weekly = (pay - incomeTax - usc - prsi) / 52
  if (weekly <= MEDICAL_CARD_LIMIT[h.kind]) return 'medical'
  if (weekly <= GP_CARD_LIMIT[h.kind]) return 'gp'
  return null
}

export function compareHealth(household: Household, needs: HealthNeeds) {
  const card = cardFor(household)
  const adults = household.kind === 'single' ? 1 : 2
  const monthlyLimit =
    card === 'medical' ? MEDICINES_MONTHLY_LIMIT_WITH_CARD : MEDICINES_MONTHLY_LIMIT

  const line = (eur: number) => ({ eur, gbp: Math.round(eur * GBP_PER_EUR) })
  const lines = {
    gp: line(card ? 0 : needs.gpVisits * GP_VISIT),
    medicines: line(needs.medicines ? monthlyLimit * 12 : 0),
    emergency: line(card === 'medical' ? 0 : needs.emergencyVisits * EMERGENCY_VISIT),
    insurance: line(needs.insurance ? adults * INSURANCE_PER_ADULT : 0),
  }
  const all = Object.values(lines)
  return {
    card,
    lines,
    total: {
      eur: all.reduce((sum, { eur }) => sum + eur, 0),
      gbp: all.reduce((sum, { gbp }) => sum + gbp, 0),
    },
    /** Medicines are counted at the monthly limit, so the real cost could be lower. */
    isUpperLimit: needs.medicines,
  }
}
