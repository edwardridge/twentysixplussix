import { useOutletContext } from 'react-router'

/** What the visitor has entered. Held in memory only: never saved, never put in the URL. */
export type Answers = {
  topics: string[]
  household: '' | 'single' | 'couple'
  married: '' | 'yes' | 'no'
  pay: string
  partnerPay: string
}

export const noAnswers: Answers = {
  topics: [],
  household: '',
  married: '',
  pay: '',
  partnerPay: '',
}

export type AnswersContext = {
  answers: Answers
  update: (changes: Partial<Answers>) => void
}

export const useAnswers = () => useOutletContext<AnswersContext>()
