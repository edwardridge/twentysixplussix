import { describe, expect, it } from 'vitest'
import { noAnswers } from './answers.ts'
import { parsePounds, readHousehold } from './household.ts'

describe('parsePounds', () => {
  it.each([
    ['28000', 28_000],
    ['£28,000.50', 28_000.5],
    ['0', 0],
    ['', null],
    ['-5', null],
    ['28k', null],
    ['1e9', null],
  ])('reads %j as %s', (text, value) => expect(parsePounds(text)).toBe(value))
})

describe('readHousehold', () => {
  it('asks for everything that is missing', () => {
    expect(Object.keys(readHousehold(noAnswers).errors!)).toEqual(['household', 'pay'])
    const couple = readHousehold({ ...noAnswers, household: 'couple' })
    expect(Object.keys(couple.errors!).sort()).toEqual(['married', 'partnerPay', 'pay'])
  })

  it('ignores partner answers left over after switching to single', () => {
    const answers = { ...noAnswers, household: 'single' as const, pay: '30000', partnerPay: 'x' }
    expect(readHousehold(answers).household).toEqual({ kind: 'single', pay: 30_000 })
  })

  it('accepts a partner with no pay', () => {
    const answers = { topics: [], household: 'couple', married: 'yes', pay: '30000', partnerPay: '0' } as const
    expect(readHousehold({ ...answers, topics: [] }).household).toEqual({
      kind: 'couple',
      married: true,
      pay: 30_000,
      partnerPay: 0,
    })
  })
})
