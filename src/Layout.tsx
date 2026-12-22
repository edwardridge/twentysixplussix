import { useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { noAnswers, type AnswersContext } from './answers.ts'
import { copy } from './copy.ts'

export function Layout() {
  const [answers, setAnswers] = useState(noAnswers)
  const onHomePage = useLocation().pathname === '/'
  const context: AnswersContext = {
    answers,
    update: (changes) => setAnswers((current) => ({ ...current, ...changes })),
  }
  return (
    <>
      <header>
        <Link to="/">{copy.siteName}</Link>
      </header>
      <main>
        <Outlet context={context} />
      </main>
      {/* The home page shows this higher up. */}
      {!onHomePage && <footer>{copy.home.privacy}</footer>}
    </>
  )
}
