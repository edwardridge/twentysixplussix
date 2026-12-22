import { expect, it } from 'vitest'
import { headlineFor } from './headline.ts'

const tax = { now: 6_280, united: 5_622, isUpperLimit: false }

it('rounds each topic, then adds them', () => {
  expect(headlineFor([tax, { now: 0, united: 218, isUpperLimit: false }])).toEqual({
    now: 6_280,
    united: 5_840,
    amount: 440,
    direction: 'less',
    precision: 'about',
  })
})

it('says which way the figure could move when a cost is an upper limit', () => {
  const medicines = (united: number) => ({ now: 0, united, isUpperLimit: true })
  expect(headlineFor([tax, medicines(804)])).toMatchObject({ direction: 'more', precision: 'up to' })
  expect(headlineFor([tax, medicines(151)])).toMatchObject({ direction: 'less', precision: 'at least' })
})

it('handles no difference', () => {
  expect(headlineFor([{ now: 0, united: 0, isUpperLimit: false }]).direction).toBe('same')
})
