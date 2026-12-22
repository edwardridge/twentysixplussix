import { describe, expect, it } from 'vitest'
import { cardFor, compareHealth } from './compare.ts'

const none = { gpVisits: 0, emergencyVisits: 0, medicines: false, insurance: false }

describe('cardFor', () => {
  it('uses income after Irish tax', () => {
    // £8,000 is €9,553 a year. No tax is due, so that is €183.71 a week, under €184.
    expect(cardFor({ kind: 'single', pay: 8_000 })).toBe('medical')
    expect(cardFor({ kind: 'single', pay: 8_100 })).toBe('gp')
    expect(cardFor({ kind: 'single', pay: 35_000 })).toBeNull()
  })

  it('uses higher limits for couples', () => {
    expect(cardFor({ kind: 'single', pay: 25_000 })).toBeNull()
    expect(cardFor({ kind: 'couple', married: true, pay: 25_000, partnerPay: 0 })).toBe('gp')
  })
})

describe('compareHealth', () => {
  const needs = { gpVisits: 4, emergencyVisits: 1, medicines: true, insurance: true }

  it('charges the full rates without a card', () => {
    const { total, lines, isUpperLimit } = compareHealth({ kind: 'single', pay: 35_000 }, needs)
    expect(lines.gp.eur).toBe(260)
    expect(total.eur).toBe(260 + 960 + 100 + 1_950)
    expect(total.gbp).toBe(218 + 804 + 84 + 1_633)
    expect(isUpperLimit).toBe(true)
  })

  it('makes only GP visits free with a GP visit card', () => {
    const { total } = compareHealth({ kind: 'single', pay: 15_000 }, needs)
    expect(total.eur).toBe(960 + 100 + 1_950)
  })

  it('caps medicines at €15 a month and drops the A&E charge with a medical card', () => {
    const { total } = compareHealth({ kind: 'single', pay: 8_000 }, { ...needs, insurance: false })
    expect(total.eur).toBe(180)
  })

  it('insures both people in a couple', () => {
    const couple = { kind: 'couple', married: false, pay: 40_000, partnerPay: 40_000 } as const
    expect(compareHealth(couple, { ...none, insurance: true }).total.eur).toBe(3_900)
    expect(compareHealth(couple, none).total).toEqual({ eur: 0, gbp: 0 })
  })
})
