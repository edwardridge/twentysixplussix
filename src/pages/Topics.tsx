import { useState, type SubmitEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAnswers, type Topic } from '../answers.ts'
import { copy } from '../copy.ts'
import { PageTitle } from '../PageTitle.tsx'

const topics: { id: Topic; label: string; hint: string }[] = [
  { id: 'tax', label: copy.topics.tax, hint: copy.topics.taxHint },
  { id: 'health', label: copy.topics.health, hint: copy.topics.healthHint },
]

export function Topics() {
  const { answers, update } = useAnswers()
  const navigate = useNavigate()
  const [error, setError] = useState(false)

  function submit(event: SubmitEvent) {
    event.preventDefault()
    if (answers.topics.length > 0) navigate('/questions/who')
    else setError(true)
  }

  function toggle(id: Topic, checked: boolean) {
    // Filtering the full list keeps topics in page order, whatever order they were ticked in.
    const chosen = topics.filter((topic) =>
      topic.id === id ? checked : answers.topics.includes(topic.id),
    )
    update({ topics: chosen.map((topic) => topic.id) })
    setError(false)
  }

  return (
    <form onSubmit={submit} noValidate>
      <Link className="back" to="/">{copy.back}</Link>
      <PageTitle>{copy.topics.title}</PageTitle>
      <p>{copy.topics.hint}</p>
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
