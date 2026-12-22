import { describe, expect, it } from 'vitest'
import { noAnswers, type Answers } from './answers.ts'
import { parseCount, parsePounds, readAnswers, stepsFor } from './steps.ts'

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

describe('parseCount', () => {
  it.each([
    ['4', 4],
    [' 0 ', 0],
    ['', null],
    ['1.5', null],
    ['-1', null],
    ['1000', null],
  ])('reads %j as %s', (text, value) => expect(parseCount(text)).toBe(value))
})

const couple: Answers = {
  ...noAnswers,
  topics: ['tax'],
  household: 'couple',
  married: 'yes',
  pay: '30000',
  partnerPay: '0',
}

describe('stepsFor', () => {
  it('asks only what the household and topics need', () => {
    expect(stepsFor({ ...couple, household: 'single' })).toEqual(['who', 'pay'])
    expect(stepsFor(couple)).toEqual(['who', 'married', 'pay', 'partner-pay'])
    expect(stepsFor({ ...couple, household: 'single', topics: ['health'] })).toEqual([
      'who',
      'pay',
      'gp',
      'medicines',
      'emergency',
      'insurance',
    ])
  })
})

describe('readAnswers', () => {
  it('needs a topic and every question answered', () => {
    expect(readAnswers(noAnswers)).toBeNull()
    expect(readAnswers({ ...couple, topics: [] })).toBeNull()
    expect(readAnswers({ ...couple, married: '' })).toBeNull()
    expect(readAnswers({ ...couple, partnerPay: '' })).toBeNull()
    expect(readAnswers({ ...couple, pay: '0' })).toBeNull()
    expect(readAnswers({ ...couple, topics: ['tax', 'health'] })).toBeNull()
  })

  it('ignores partner answers left over after switching to single', () => {
    const result = readAnswers({ ...couple, household: 'single', partnerPay: 'x' })
    expect(result?.household).toEqual({ kind: 'single', pay: 30_000 })
  })

  it('accepts a partner with no pay', () => {
    expect(readAnswers(couple)?.household).toEqual({
      kind: 'couple',
      married: true,
      pay: 30_000,
      partnerPay: 0,
    })
  })

  it('reads healthcare answers', () => {
    const health = { gpVisits: '4', medicines: 'yes', emergencyVisits: '0', insurance: 'no' } as const
    expect(readAnswers({ ...couple, ...health, topics: ['health'] })?.needs).toEqual({
      gpVisits: 4,
      medicines: true,
      emergencyVisits: 0,
      insurance: false,
    })
  })
})
