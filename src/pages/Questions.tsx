import { useState, type SubmitEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAnswers } from '../answers.ts'
import { copy } from '../copy.ts'
import { readHousehold, type Errors } from '../household.ts'
import { PageTitle } from '../PageTitle.tsx'

const text = copy.questions

export function Questions() {
  const { answers, update } = useAnswers()
  const navigate = useNavigate()
  const [errors, setErrors] = useState<Errors>({})

  /** Saves an answer and clears the error beside it. */
  function change(name: keyof Errors, value: string) {
    update({ [name]: value })
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = readHousehold(answers)
    if (!result.errors) return navigate('/tax/result')
    setErrors(result.errors)
    // Go to the first problem in page order.
    const names = ['household', 'married', 'pay', 'partnerPay'] as const
    const first = names.find((name) => result.errors[name])
    event.currentTarget.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus()
  }

  return (
    <form onSubmit={submit} noValidate autoComplete="off">
      <Link to="/topics">{copy.back}</Link>
      <PageTitle>{text.title}</PageTitle>
      <p>{text.covers}</p>

      <Choice
        name="household"
        question={text.household}
        options={[
          ['single', text.single],
          ['couple', text.couple],
        ]}
        value={answers.household}
        onChange={(value) => change('household', value)}
        error={errors.household}
      />
      {answers.household === 'couple' && (
        <Choice
          name="married"
          question={text.married}
          hint={text.marriedHint}
          options={[
            ['yes', text.yes],
            ['no', text.no],
          ]}
          value={answers.married}
          onChange={(value) => change('married', value)}
          error={errors.married}
        />
      )}
      <Pounds
        name="pay"
        label={text.pay}
        value={answers.pay}
        onChange={(value) => change('pay', value)}
        error={errors.pay}
      />
      {answers.household === 'couple' && (
        <Pounds
          name="partnerPay"
          label={text.partnerPay}
          hint={text.partnerPayHint}
          value={answers.partnerPay}
          onChange={(value) => change('partnerPay', value)}
          error={errors.partnerPay}
        />
      )}
      <button className="button">{text.submit}</button>
    </form>
  )
}

type FieldProps<T> = {
  name: string
  hint?: string
  error?: string
  value: T | ''
  onChange: (value: T) => void
}

const describedBy = (name: string, hint?: string, error?: string) =>
  [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(' ') || undefined

function Notes({ name, hint, error }: { name: string; hint?: string; error?: string }) {
  return (
    <>
      {hint && <small id={`${name}-hint`}>{hint}</small>}
      {error && (
        <span className="error" id={`${name}-error`}>
          {error}
        </span>
      )}
    </>
  )
}

function Choice<T extends string>(
  props: FieldProps<T> & { question: string; options: [T, string][] },
) {
  const { name, hint, error } = props
  return (
    <fieldset aria-describedby={describedBy(name, hint, error)}>
      <legend>{props.question}</legend>
      <Notes name={name} hint={hint} error={error} />
      <div className="choices row">
        {props.options.map(([value, label]) => (
          <label className="choice" key={value}>
            <input
              type="radio"
              name={name}
              value={value}
              checked={props.value === value}
              onChange={() => props.onChange(value)}
            />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function Pounds(props: FieldProps<string> & { label: string }) {
  const { name, hint, error } = props
  return (
    <div className="field">
      <label htmlFor={name}>{props.label}</label>
      <Notes name={name} hint={hint} error={error} />
      <div className="pounds">
        <span aria-hidden="true">£</span>
        <input
          id={name}
          name={name}
          type="text"
          inputMode="decimal"
          value={props.value}
          onChange={(event) => props.onChange(event.target.value)}
          aria-invalid={!!error}
          aria-describedby={describedBy(name, hint, error)}
        />
      </div>
    </div>
  )
}
