import type { Answers, Topic } from './answers.ts'
import type { TopicTotal } from './headline.ts'
import { isAnswered, parseCount, parsePounds, stepsFor } from './steps.ts'
import { compareHealth } from './topics/health/compare.ts'
import * as simple from './topics/simple.ts'
import { compareTax } from './topics/tax/compare.ts'
import type { Household } from './topics/tax/types.ts'

type Detail =
  | { topic: 'tax'; tax: ReturnType<typeof compareTax> }
  | { topic: 'health'; health: ReturnType<typeof compareHealth> }
  | { topic: Exclude<Topic, 'tax' | 'health'>; rows: simple.Row[] }

export type TopicResult = TopicTotal & Detail

/** Works out every chosen topic. Returns null until every question has a usable answer. */
export function calculate(a: Answers): TopicResult[] | null {
  if (a.topics.length === 0 || !stepsFor(a).every((step) => isAnswered(step, a))) return null

  // Questions that weren't asked read as 0, and their topics aren't calculated.
  const pounds = (text: string) => parsePounds(text) ?? 0
  const count = (text: string) => parseCount(text) ?? 0

  const couple = a.household === 'couple'
  const household: Household = couple
    ? {
        kind: 'couple',
        married: a.married === 'yes',
        pay: pounds(a.pay),
        partnerPay: pounds(a.partnerPay),
      }
    : { kind: 'single', pay: pounds(a.pay) }

  function fromRows(
    topic: Exclude<Topic, 'tax' | 'health'>,
    kind: TopicTotal['kind'],
    rows: simple.Row[],
  ): TopicResult {
    const { now, united } = simple.totalOf(rows)
    return { topic, kind, rows, now, united: united.gbp, isUpperLimit: false }
  }

  return a.topics.map((topic): TopicResult => {
    switch (topic) {
      case 'tax': {
        const tax = compareTax(household)
        const { uk, ie } = tax
        return { topic, kind: 'pay', tax, now: uk.total, united: ie.total.gbp, isUpperLimit: false }
      }
      case 'health': {
        const health = compareHealth(household, {
          gpVisits: count(a.gpVisits),
          emergencyVisits: count(a.emergencyVisits),
          medicines: a.medicines === 'yes',
          insurance: a.insurance === 'yes',
        })
        const { total, isUpperLimit } = health
        return { topic, kind: 'pay', health, now: 0, united: total.gbp, isUpperLimit }
      }
      case 'property':
        return fromRows(topic, 'pay', simple.property(pounds(a.ratesBill), pounds(a.homeValue)))
      case 'car':
        return fromRows(topic, 'pay', simple.carTax(a.carAge as simple.CarAge, count(a.carCo2)))
      case 'tv':
        return fromRows(topic, 'pay', simple.tvLicence())
      case 'students':
        return fromRows(topic, 'pay', simple.studentFees(count(a.students)))
      case 'children': {
        const highestPay = Math.max(pounds(a.pay), couple ? pounds(a.partnerPay) : 0)
        return fromRows(topic, 'get', simple.childBenefit(count(a.children), highestPay))
      }
      case 'pension': {
        const years = [count(a.pensionYears)]
        if (couple) years.push(count(a.partnerPensionYears))
        return fromRows(topic, 'get', simple.statePension(years))
      }
    }
  })
}
