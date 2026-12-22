import { describe, expect, it } from 'vitest'
import { allTopics, noAnswers, type Answers } from './answers.ts'
import { calculate } from './results.ts'
import { parseCount, parsePounds, pathAfter, stepsFor } from './steps.ts'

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
    expect(stepsFor({ ...couple, topics: ['children'] })).toEqual([
      'who',
      'pay',
      'partner-pay',
      'children',
    ])
    expect(stepsFor({ ...couple, topics: ['pension'] })).toEqual(['who', 'pension', 'partner-pension'])
    expect(stepsFor({ ...noAnswers, topics: ['car', 'tv'] })).toEqual(['car-age', 'car-co2'])
  })

  it('goes straight to the result when there is nothing to ask', () => {
    expect(pathAfter(null, { ...noAnswers, topics: ['tv'] })).toBe('/result')
    expect(pathAfter(null, couple)).toBe('/questions/who')
    expect(pathAfter('partner-pay', couple)).toBe('/result')
  })
})

describe('calculate', () => {
  it('needs a topic and every question answered', () => {
    expect(calculate(noAnswers)).toBeNull()
    expect(calculate({ ...couple, topics: [] })).toBeNull()
    expect(calculate({ ...couple, married: '' })).toBeNull()
    expect(calculate({ ...couple, partnerPay: '' })).toBeNull()
    expect(calculate({ ...couple, pay: '0' })).toBeNull()
    expect(calculate({ ...couple, topics: ['tax', 'health'] })).toBeNull()
  })

  it('ignores partner answers left over after switching to single', () => {
    const single = { ...couple, household: 'single', topics: ['tax', 'children'], children: '1' } as const
    const plain = calculate({ ...single, topics: [...single.topics], partnerPay: '0' })
    expect(calculate({ ...single, topics: [...single.topics], partnerPay: '90000' })).toEqual(plain)
  })

  it('works out every topic', () => {
    const results = calculate({
      topics: [...allTopics],
      household: 'couple',
      married: 'yes',
      pay: '40,000',
      partnerPay: '70,000',
      gpVisits: '4',
      medicines: 'no',
      emergencyVisits: '0',
      insurance: 'no',
      ratesBill: '1239',
      homeValue: '200000',
      carAge: '2021',
      carCo2: '125',
      students: '1',
      children: '1',
      pensionYears: '35',
      partnerPensionYears: '5',
    })!
    const byTopic = Object.fromEntries(results.map((r) => [r.topic, [r.now, r.united]]))
    expect(byTopic).toMatchObject({
      health: [0, 218],
      property: [1_239, 373],
      car: [200, 167],
      tv: [180, 134],
      students: [4_985, 1_968],
      // The partner earns £70,000, so half is paid back.
      children: [704, 1_407],
      pension: [12_548, 11_785],
    })
    expect(results.map((r) => r.topic)).toEqual([...allTopics])
  })
})
