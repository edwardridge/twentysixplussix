import { describe, expect, it } from 'vitest'
import { noAnswers, type Answers } from './answers.ts'
import { parsePounds, readHousehold, stepsFor } from './household.ts'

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
  const couple: Answers = {
    topics: [],
    household: 'couple',
    married: 'yes',
    pay: '30000',
    partnerPay: '0',
  }

  it('needs every question answered', () => {
    expect(readHousehold(noAnswers)).toBeNull()
    expect(readHousehold({ ...couple, married: '' })).toBeNull()
    expect(readHousehold({ ...couple, partnerPay: '' })).toBeNull()
    expect(readHousehold({ ...couple, pay: '0' })).toBeNull()
  })

  it('asks single people fewer questions', () => {
    expect(stepsFor({ ...noAnswers, household: 'single' })).toEqual(['who', 'pay'])
    expect(stepsFor(couple)).toEqual(['who', 'married', 'pay', 'partner-pay'])
  })

  it('ignores partner answers left over after switching to single', () => {
    expect(readHousehold({ ...couple, household: 'single', partnerPay: 'x' })).toEqual({
      kind: 'single',
      pay: 30_000,
    })
  })

  it('accepts a partner with no pay', () => {
    expect(readHousehold(couple)).toEqual({
      kind: 'couple',
      married: true,
      pay: 30_000,
      partnerPay: 0,
    })
  })
})
