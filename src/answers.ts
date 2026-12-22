import { useOutletContext } from 'react-router'

export type Topic = 'tax' | 'health'

/** What the visitor has entered. Held in memory only: never saved, never put in the URL. */
export type Answers = {
  topics: Topic[]
  household: '' | 'single' | 'couple'
  married: '' | 'yes' | 'no'
  pay: string
  partnerPay: string
  gpVisits: string
  medicines: '' | 'yes' | 'no'
  emergencyVisits: string
  insurance: '' | 'yes' | 'no'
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
}

export type AnswersContext = {
  answers: Answers
  update: (changes: Partial<Answers>) => void
}

export const useAnswers = () => useOutletContext<AnswersContext>()
