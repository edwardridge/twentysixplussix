import { describe, expect, it } from 'vitest'
import * as topics from './simple.ts'

const total = (rows: topics.Row[]) => {
  const { now, united } = topics.totalOf(rows)
  return [now, united.eur]
}

describe('Child Benefit', () => {
  it.each([
    [0, 30_000, [0, 0]],
    [1, 30_000, [1_407, 1_680]],
    [3, 60_000, [3_268, 5_040]],
    // £70,000 is £10,000 over, so half is paid back: 1,407 - 703.
    [1, 70_000, [704, 1_680]],
    [2, 80_000, [0, 3_360]],
    [2, 200_000, [0, 3_360]],
  ])('%i children on £%i', (children, pay, expected) =>
    expect(total(topics.childBenefit(children, pay))).toEqual(expected))
})

describe('State Pension', () => {
  it.each([
    [9, [0, 0]],
    [10, [3_585, 4_021]],
    [35, [12_548, 14_073]],
    [40, [12_548, 16_084]],
    [50, [12_548, 16_084]],
  ])('%i years', (years, expected) => expect(total(topics.statePension([years]))).toEqual(expected))

  it('adds a partner', () => expect(topics.statePension([35, 0])).toHaveLength(2))
})

describe('Local Property Tax', () => {
  // Published by Revenue for 2026 to 2030.
  it.each([
    [240_000, 95],
    [240_001, 235],
    [420_000, 333],
    [420_001, 428],
    [525_001, 523],
    [630_001, 618],
    [735_001, 713],
    [840_001, 808],
    [945_001, 903],
    [1_050_001, 998],
    [1_155_001, 1_094],
    [1_260_001, 1_272],
    [1_365_001, 1_535],
    [2_100_000, 3_110],
  ])('is right for €%i', (value, charge) => expect(topics.localPropertyTax(value)).toBe(charge))
})

describe('car tax', () => {
  it.each([
    ['2008', 0, [20, 120]],
    ['2008', 118, [35, 200]],
    ['2008', 155, [275, 400]],
    ['2008', 256, [790, 2_400]],
    ['2017', 118, [200, 200]],
    ['2017', 141, [200, 400]],
    ['2021', 0, [200, 120]],
    ['2021', 141, [200, 270]],
    ['2021', 191, [200, 790]],
  ] as const)('registered %s, %i g/km', (age, co2, expected) =>
    expect(total(topics.carTax(age, co2))).toEqual(expected))
})

it('covers property, TV and students', () => {
  // £200,000 is €238,826, in the lowest band. Bin collection adds €350.
  expect(total(topics.property(1_239, 200_000))).toEqual([1_239, 445])
  expect(total(topics.tvLicence())).toEqual([180, 160])
  expect(total(topics.studentFees(2))).toEqual([9_970, 4_700])
})
