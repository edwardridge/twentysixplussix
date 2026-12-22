import { describe, expect, it } from 'vitest'
import { compare } from './compare.ts'
import * as ie from './ireland.ts'
import * as uk from './uk.ts'

// Expected values are worked out by hand from the published rates.
describe('Northern Ireland 2026/27', () => {
  it.each([
    [12_570, 0],
    [35_000, 4_486],
    [80_000, 19_432],
    [125_140, 42_516],
    [130_000, 44_703],
  ])('income tax on £%i is £%i', (pay, tax) => expect(uk.incomeTax(pay)).toBeCloseTo(tax, 2))

  it.each([
    [12_570, 0],
    [35_000, 1_794.4],
    [80_000, 3_610.6],
  ])('National Insurance on £%i is £%d', (pay, ni) =>
    expect(uk.nationalInsurance(pay)).toBeCloseTo(ni, 2))

  const couple = (pay: number, partnerPay: number, married = true) =>
    uk.ukDeductions({ kind: 'couple', married, pay, partnerPay }).incomeTax

  it('gives Marriage Allowance only to married couples who qualify', () => {
    expect(couple(30_000, 0)).toBeCloseTo(3_486 - 252, 2)
    expect(couple(0, 30_000)).toBeCloseTo(3_486 - 252, 2)
    expect(couple(30_000, 0, false)).toBeCloseTo(3_486, 2)
    expect(couple(60_000, 0)).toBeCloseTo(uk.incomeTax(60_000), 2)
    expect(couple(30_000, 20_000)).toBeCloseTo(3_486 + 1_486, 2)
  })

  it('does not claim Marriage Allowance when it would cost more', () => {
    expect(couple(12_600, 12_500)).toBeCloseTo(6, 2)
  })
})

describe('Republic of Ireland 2027', () => {
  it.each([
    [9_000, 0],
    [46_500, 5_050],
    [56_500, 9_050],
  ])('income tax on €%i is €%i', (pay, tax) => expect(ie.incomeTax(pay)).toBeCloseTo(tax, 2))

  it('charges USC only above €13,000, then on all of it', () => {
    expect(ie.usc(13_000)).toBe(0)
    expect(ie.usc(13_001)).toBeCloseTo(60.06 + 989 * 0.02, 2)
    expect(ie.usc(46_500)).toBeCloseTo(911.82, 2)
    expect(ie.usc(80_044)).toBeCloseTo(60.06 + 365.76 + 1_192.32 + 800, 2)
  })

  it('charges PRSI at 4.35% for 39 weeks and 4.5% for 13', () => {
    expect(ie.prsi(352 * 52)).toBe(0)
    expect(ie.prsi(52_000)).toBeCloseTo(2_281.5, 2)
    // €400 a week: credit is 12 - 47.99 / 6 = 4.0017
    expect(ie.prsi(400 * 52)).toBeCloseTo(39 * 13.3983 + 13 * 13.9983, 1)
  })

  it('taxes married couples together', () => {
    expect(ie.jointIncomeTax(60_000, 0)).toBeCloseTo(6_525, 2)
    // Band is 55,500 + 37,500 = 93,000, so 7,000 is taxed at 40%.
    expect(ie.jointIncomeTax(50_000, 50_000)).toBeCloseTo(18_600 + 2_800 - 8_500, 2)
    // Band is 55,500 + 20,000. The order of the partners does not matter.
    expect(ie.jointIncomeTax(20_000, 60_000)).toBeCloseTo(15_100 + 1_800 - 8_500, 2)
    expect(ie.jointIncomeTax(60_000, 20_000)).toBe(ie.jointIncomeTax(20_000, 60_000))
  })
})

describe('compare', () => {
  it('adds up and converts to pounds', () => {
    const r = compare({ kind: 'single', pay: 35_000 })
    expect(r.payEur).toBe(41_795)
    expect(r.uk.total).toBe(6_280)
    // 4,109 income tax + 770.67 USC + 1,833.74 PRSI
    expect(r.ie.total.eur).toBeGreaterThanOrEqual(6_712)
    expect(r.ie.total.eur).toBeLessThanOrEqual(6_715)
    expect(r.headline.difference).toBe(r.headline.united - r.headline.now)
  })

  it('treats an unmarried couple as two single people', () => {
    const both = compare({ kind: 'couple', married: false, pay: 40_000, partnerPay: 25_000 })
    const a = compare({ kind: 'single', pay: 40_000 })
    const b = compare({ kind: 'single', pay: 25_000 })
    expect(Math.abs(both.ie.total.eur - a.ie.total.eur - b.ie.total.eur)).toBeLessThanOrEqual(3)
    expect(Math.abs(both.uk.total - a.uk.total - b.uk.total)).toBeLessThanOrEqual(2)
  })
})
