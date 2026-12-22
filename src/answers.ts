import { useOutletContext } from 'react-router'
import type { CarAge } from './topics/simple.ts'

/** Every topic, in the order it appears on the site. */
export const allTopics = [
  'tax',
  'health',
  'property',
  'car',
  'tv',
  'students',
  'children',
  'pension',
] as const
export type Topic = (typeof allTopics)[number]

type YesNo = '' | 'yes' | 'no'

/** What the visitor has entered. Held in memory only: never saved, never put in the URL. */
export type Answers = {
  topics: Topic[]
  household: '' | 'single' | 'couple'
  married: YesNo
  pay: string
  partnerPay: string
  gpVisits: string
  medicines: YesNo
  emergencyVisits: string
  insurance: YesNo
  ratesBill: string
  homeValue: string
  carAge: '' | CarAge
  carCo2: string
  students: string
  children: string
  pensionYears: string
  partnerPensionYears: string
}

export const noAnswers: Answers = {
  topics: [],
  household: '',
  married: '',
  pay: '',
  partnerPay: '',
  gpVisits: '',
  medicines: '',
  emergencyVisits: '',
  insurance: '',
  ratesBill: '',
  homeValue: '',
  carAge: '',
  carCo2: '',
  students: '',
  children: '',
  pensionYears: '',
  partnerPensionYears: '',
}

export type AnswersContext = {
  answers: Answers
  update: (changes: Partial<Answers>) => void
}

export const useAnswers = () => useOutletContext<AnswersContext>()
