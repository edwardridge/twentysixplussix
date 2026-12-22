import { useState, type SubmitEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAnswers } from '../answers.ts'
import { copy } from '../copy.ts'
import { PageTitle } from '../PageTitle.tsx'

// Add new topics here. `path` is the topic's first question page.
const topics = [{ id: 'tax', label: copy.topics.tax, hint: copy.topics.taxHint, path: '/tax/who' }]

export function Topics() {
  const { answers, update } = useAnswers()
  const navigate = useNavigate()
  const [error, setError] = useState(false)

  function submit(event: SubmitEvent) {
    event.preventDefault()
    const first = topics.find((topic) => answers.topics.includes(topic.id))
    if (first) navigate(first.path)
    else setError(true)
  }

  function toggle(id: string, checked: boolean) {
    const others = answers.topics.filter((topic) => topic !== id)
    update({ topics: checked ? [...others, id] : others })
    setError(false)
  }

  return (
    <form onSubmit={submit} noValidate>
      <Link className="back" to="/">{copy.back}</Link>
      <PageTitle>{copy.topics.title}</PageTitle>
      {error && (
        <p className="error" role="alert">
          {copy.topics.error}
        </p>
      )}
      <div className="choices">
        {topics.map((topic) => (
          <label className="choice" key={topic.id}>
            <input
              type="checkbox"
              checked={answers.topics.includes(topic.id)}
              onChange={(event) => toggle(topic.id, event.target.checked)}
              aria-describedby={`${topic.id}-hint`}
            />
            <span>
              {topic.label}
              <small id={`${topic.id}-hint`}>{topic.hint}</small>
            </span>
          </label>
        ))}
      </div>
      <button className="button">{copy.continue}</button>
    </form>
  )
}
