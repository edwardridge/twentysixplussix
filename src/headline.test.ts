import { expect, it } from 'vitest'
import { headlineFor, sumOf, type TopicTotal } from './headline.ts'

const pay = (now: number, united: number, isUpperLimit = false): TopicTotal => ({
  kind: 'pay',
  now,
  united,
  isUpperLimit,
})
const get = (now: number, united: number): TopicTotal => ({
  kind: 'get',
  now,
  united,
  isUpperLimit: false,
})
const tax = pay(6_280, 5_622)

it('rounds each topic, then adds them', () => {
  expect(sumOf([tax, pay(0, 218), get(100, 200)], 'pay')).toEqual({ now: 6_280, united: 5_840 })
  expect(headlineFor([tax, pay(0, 218)])).toEqual({
    kind: 'pay',
    amount: 440,
    direction: 'less',
    precision: 'about',
  })
})

it('says which way the figure could move when a cost is an upper limit', () => {
  expect(headlineFor([tax, pay(0, 804, true)])).toMatchObject({ direction: 'more', precision: 'up to' })
  expect(headlineFor([tax, pay(0, 151, true)])).toMatchObject({ direction: 'less', precision: 'at least' })
})

it('treats money received as a gain', () => {
  expect(headlineFor([get(2_340, 2_810)])).toMatchObject({ kind: 'get', amount: 470, direction: 'more' })
  // Pays 660 less and gets 470 more.
  expect(headlineFor([tax, get(2_340, 2_810)])).toMatchObject({
    kind: 'net',
    amount: 1_130,
    direction: 'more',
  })
  // Pays up to 1,000 more and gets 470 more.
  expect(headlineFor([pay(0, 1_000, true), get(2_340, 2_810)])).toMatchObject({
    kind: 'net',
    amount: 530,
    direction: 'less',
    precision: 'up to',
  })
})

it('handles no difference', () => {
  expect(headlineFor([pay(0, 0)]).direction).toBe('same')
})
