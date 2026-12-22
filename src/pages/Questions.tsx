import { useState, type ReactNode, type SubmitEvent } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { useAnswers, type Answers } from '../answers.ts'
import { copy } from '../copy.ts'
import { isAnswered, stepsFor, type Step } from '../household.ts'
import { PageTitle } from '../PageTitle.tsx'

const text = copy.questions

/** One question per page. Each step has its own address, so the browser's back button works. */
export function Questions() {
  const { answers, update } = useAnswers()
  const navigate = useNavigate()
  const steps = stepsFor(answers)
  const step = useParams().step as Step
  const index = steps.indexOf(step)

  // Sends people back if they land here without the earlier answers, such as after a refresh.
  if (index < 0 || !steps.slice(0, index).every((earlier) => isAnswered(earlier, answers))) {
    return <Navigate to="/tax/who" replace />
  }

  function answer(changes: Partial<Answers>) {
    update(changes)
    // The new answer can change which questions come next.
    const next = stepsFor({ ...answers, ...changes })[index + 1]
    navigate(next ? `/tax/${next}` : '/tax/result')
  }

  return (
    <>
      <Link className="back" to={index === 0 ? '/topics' : `/tax/${steps[index - 1]}`}>
        {copy.back}
      </Link>
      {/* The total isn't known until the first question is answered. */}
      {index > 0 && <p className="step">{text.step(index + 1, steps.length)}</p>}

      {step === 'who' && (
        <>
          <PageTitle>{text.household}</PageTitle>
          <div className="tiles">
            <Tile
              label={text.single}
              selected={answers.household === 'single'}
              onClick={() => answer({ household: 'single' })}
            >
              <Person x={32} />
            </Tile>
            <Tile
              label={text.couple}
              selected={answers.household === 'couple'}
              onClick={() => answer({ household: 'couple' })}
            >
              <Person x={20} />
              <Person x={44} second />
            </Tile>
          </div>
          <p className="footnote">{text.covers}</p>
        </>
      )}
      {step === 'married' && (
        <>
          <PageTitle>{text.married}</PageTitle>
          <p>{text.marriedHint}</p>
          <div className="tiles">
            <Tile
              label={text.yes}
              selected={answers.married === 'yes'}
              onClick={() => answer({ married: 'yes' })}
            />
            <Tile
              label={text.no}
              selected={answers.married === 'no'}
              onClick={() => answer({ married: 'no' })}
            />
          </div>
        </>
      )}
      {step === 'pay' && (
        <Pounds
          key="pay"
          question={text.pay}
          error={text.errorPay}
          initial={answers.pay}
          submitLabel={index === steps.length - 1 ? text.submit : copy.continue}
          isValid={(pay) => isAnswered('pay', { ...answers, pay })}
          onSubmit={(pay) => answer({ pay })}
        />
      )}
      {step === 'partner-pay' && (
        <Pounds
          key="partner-pay"
          question={text.partnerPay}
          hint={text.partnerPayHint}
          error={text.errorPartnerPay}
          initial={answers.partnerPay}
          submitLabel={text.submit}
          isValid={(partnerPay) => isAnswered('partner-pay', { ...answers, partnerPay })}
          onSubmit={(partnerPay) => answer({ partnerPay })}
        />
      )}
    </>
  )
}

function Tile(props: {
  label: string
  selected: boolean
  onClick: () => void
  children?: ReactNode
}) {
  return (
    <button type="button" className="tile" aria-pressed={props.selected} onClick={props.onClick}>
      {props.children && (
        <svg viewBox="0 0 64 48" aria-hidden="true">
          {props.children}
        </svg>
      )}
      {props.label}
    </button>
  )
}

function Person({ x, second = false }: { x: number; second?: boolean }) {
  return (
    <g className={second ? 'person second' : 'person'} transform={`translate(${x} 0)`}>
      <circle cy="13" r="9" />
      <path d="M-14 46 C-14 18 14 18 14 46Z" />
    </g>
  )
}

function Pounds(props: {
  question: string
  hint?: string
  error: string
  initial: string
  submitLabel: string
  isValid: (value: string) => boolean
  onSubmit: (value: string) => void
}) {
  const [value, setValue] = useState(props.initial)
  const [showError, setShowError] = useState(false)

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (props.isValid(value)) return props.onSubmit(value)
    setShowError(true)
    event.currentTarget.querySelector('input')?.focus()
  }

  return (
    <form onSubmit={submit} noValidate autoComplete="off">
      <PageTitle>{props.question}</PageTitle>
      {props.hint && <p id="hint">{props.hint}</p>}
      {showError && (
        <p className="error" id="error" role="alert">
          {props.error}
        </p>
      )}
      <div className="pounds">
        <span aria-hidden="true">£</span>
        <input
          name="amount"
          type="text"
          inputMode="decimal"
          aria-label={props.question}
          aria-invalid={showError}
          aria-describedby={showError ? 'error' : props.hint && 'hint'}
          value={value}
          onChange={(event) => {
            setValue(event.target.value)
            setShowError(false)
          }}
        />
      </div>
      <button className="button">{props.submitLabel}</button>
    </form>
  )
}
