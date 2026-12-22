import { useState, type ReactNode, type SubmitEvent } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { useAnswers, type Answers } from '../answers.ts'
import { copy } from '../copy.ts'
import { PageTitle } from '../PageTitle.tsx'
import { isAnswered, pathAfter, stepsFor, type Step } from '../steps.ts'

const text = copy.questions

type Option = { value: string; label: string; picture?: ReactNode }

type Question = {
  /** The answer this question fills in. */
  field: Exclude<keyof Answers, 'topics'>
  title: string
  hint?: string
} & ({ options: Option[]; footnote?: string } | { error: string; pounds?: boolean })

const yesNo: Option[] = [
  { value: 'yes', label: text.yes },
  { value: 'no', label: text.no },
]

function questionFor(step: Step, answers: Answers): Question {
  const who = answers.household === 'couple' ? 'couple' : 'single'
  switch (step) {
    case 'who':
      return {
        field: 'household',
        title: text.household,
        footnote: stepsFor(answers).includes('pay') ? text.covers : undefined,
        options: [
          { value: 'single', label: text.single, picture: <Person x={32} /> },
          {
            value: 'couple',
            label: text.couple,
            picture: (
              <>
                <Person x={20} />
                <Person x={44} second />
              </>
            ),
          },
        ],
      }
    case 'married':
      return { field: 'married', title: text.married, hint: text.marriedHint, options: yesNo }
    case 'pay':
      return {
        field: 'pay',
        title: text.pay,
        hint: answers.topics.includes('health') ? text.payHintHealth : undefined,
        error: text.payError,
        pounds: true,
      }
    case 'partner-pay':
      return {
        field: 'partnerPay',
        title: text.partnerPay,
        hint: text.partnerPayHint,
        error: text.partnerPayError,
        pounds: true,
      }
    case 'gp':
      return { field: 'gpVisits', title: text.gp[who], hint: text.gpHint[who], error: text.countError }
    case 'medicines':
      return { field: 'medicines', title: text.medicines[who], options: yesNo }
    case 'emergency':
      return {
        field: 'emergencyVisits',
        title: text.emergency[who],
        hint: text.emergencyHint,
        error: text.countError,
      }
    case 'insurance':
      return { field: 'insurance', title: text.insurance, hint: text.insuranceHint, options: yesNo }
    case 'rates':
      return {
        field: 'ratesBill',
        title: text.rates,
        hint: text.ratesHint,
        error: text.ratesError,
        pounds: true,
      }
    case 'home-value':
      return {
        field: 'homeValue',
        title: text.homeValue,
        hint: text.homeValueHint,
        error: text.homeValueError,
        pounds: true,
      }
    case 'car-age':
      return {
        field: 'carAge',
        title: text.carAge,
        hint: text.carAgeHint,
        options: Object.entries(text.carAges).map(([value, label]) => ({ value, label })),
      }
    case 'car-co2':
      return {
        field: 'carCo2',
        title: text.carCo2,
        hint: text.carCo2Hint,
        error: text.carCo2Error,
      }
    case 'students':
      return {
        field: 'students',
        title: text.students,
        hint: text.studentsHint,
        error: text.smallCountError,
      }
    case 'children':
      return {
        field: 'children',
        title: text.children,
        hint: text.childrenHint,
        error: text.smallCountError,
      }
    case 'pension':
      return {
        field: 'pensionYears',
        title: text.pension,
        hint: text.pensionHint,
        error: text.pensionError,
      }
    case 'partner-pension':
      return {
        field: 'partnerPensionYears',
        title: text.partnerPension,
        hint: text.pensionHint,
        error: text.pensionError,
      }
  }
}

/** One question per page. Each step has its own address, so the browser's back button works. */
export function Questions() {
  const { answers, update } = useAnswers()
  const navigate = useNavigate()
  const step = useParams().step as Step
  const steps = stepsFor(answers)
  const index = steps.indexOf(step)

  // Sends people back if they land here without the earlier answers, such as after a refresh.
  if (answers.topics.length === 0) return <Navigate to="/topics" replace />
  if (index < 0 || !steps.slice(0, index).every((earlier) => isAnswered(earlier, answers))) {
    return <Navigate to={pathAfter(null, answers)} replace />
  }

  const question = questionFor(step, answers)
  const withAnswer = (value: string): Answers => ({ ...answers, [question.field]: value })

  function answer(value: string) {
    update({ [question.field]: value })
    // The new answer can change which questions come next.
    navigate(pathAfter(step, withAnswer(value)))
  }

  return (
    <>
      <Link className="back" to={index === 0 ? '/topics' : `/questions/${steps[index - 1]}`}>
        {copy.back}
      </Link>
      {/* The total depends on who it's for, so it isn't known until that is answered. */}
      {step !== 'who' && steps.length > 1 && <p className="step">{text.step(index + 1, steps.length)}</p>}
      <PageTitle>{question.title}</PageTitle>
      {question.hint && <p id="hint">{question.hint}</p>}

      {'options' in question ? (
        <>
          <div className={question.options.length > 2 ? 'tiles stacked' : 'tiles'}>
            {question.options.map(({ value, label, picture }) => (
              <button
                key={value}
                type="button"
                className="tile"
                aria-pressed={answers[question.field] === value}
                onClick={() => answer(value)}
              >
                {picture && (
                  <svg viewBox="0 0 64 48" aria-hidden="true">
                    {picture}
                  </svg>
                )}
                {label}
              </button>
            ))}
          </div>
          {question.footnote && <p className="footnote">{question.footnote}</p>}
        </>
      ) : (
        <NumberForm
          key={step}
          label={question.title}
          hasHint={!!question.hint}
          error={question.error}
          pounds={question.pounds}
          initial={answers[question.field]}
          submitLabel={index === steps.length - 1 ? text.submit : copy.continue}
          isValid={(value) => isAnswered(step, withAnswer(value))}
          onSubmit={answer}
        />
      )}
    </>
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

function NumberForm(props: {
  label: string
  hasHint: boolean
  error: string
  pounds?: boolean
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
      {showError && (
        <p className="error" id="error" role="alert">
          {props.error}
        </p>
      )}
      <div className={props.pounds ? 'number' : 'number short'}>
        {props.pounds && <span aria-hidden="true">£</span>}
        <input
          name="amount"
          type="text"
          inputMode={props.pounds ? 'decimal' : 'numeric'}
          aria-label={props.label}
          aria-invalid={showError}
          aria-describedby={showError ? 'error' : props.hasHint ? 'hint' : undefined}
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
