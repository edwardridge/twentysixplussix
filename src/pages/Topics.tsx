import { useState, type SubmitEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { allTopics, useAnswers, type Topic } from '../answers.ts'
import { copy } from '../copy.ts'
import { PageTitle } from '../PageTitle.tsx'
import { pathAfter } from '../steps.ts'

const received: Topic[] = ['children', 'pension']
const groups = [
  { title: copy.topics.pay, topics: allTopics.filter((topic) => !received.includes(topic)) },
  { title: copy.topics.get, topics: received },
]

export function Topics() {
  const { answers, update } = useAnswers()
  const navigate = useNavigate()
  const [error, setError] = useState(false)

  function submit(event: SubmitEvent) {
    event.preventDefault()
    if (answers.topics.length > 0) navigate(pathAfter(null, answers))
    else setError(true)
  }

  function toggle(id: Topic, checked: boolean) {
    // Filtering the full list keeps topics in site order, whatever order they were ticked in.
    update({
      topics: allTopics.filter((topic) =>
        topic === id ? checked : answers.topics.includes(topic),
      ),
    })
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
      {groups.map(({ title, topics }) => (
        <fieldset key={title}>
          <legend>{title}</legend>
          <div className="choices">
            {topics.map((topic) => (
              <label className="choice" key={topic}>
                <input
                  type="checkbox"
                  checked={answers.topics.includes(topic)}
                  onChange={(event) => toggle(topic, event.target.checked)}
                  aria-describedby={`${topic}-hint`}
                />
                <span>
                  {copy.topics.names[topic]}
                  <small id={`${topic}-hint`}>{copy.topics.hints[topic]}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <button className="button">{copy.continue}</button>
    </form>
  )
}
