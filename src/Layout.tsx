import { useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { noAnswers, type AnswersContext } from './answers.ts'
import { copy } from './copy.ts'
import { Hills } from './Hills.tsx'

export function Layout() {
  const [answers, setAnswers] = useState(noAnswers)
  const onHomePage = useLocation().pathname === '/'
  const context: AnswersContext = {
    answers,
    update: (changes) => setAnswers((current) => ({ ...current, ...changes })),
  }
  return (
    <div className={onHomePage ? 'page home' : 'page'}>
      <header>
        <Link to="/">
          <img src="/favicon.svg" alt="" width="32" height="32" />
          {copy.siteName}
        </Link>
      </header>
      {onHomePage && <Hills />}
      <main>
        <Outlet context={context} />
        {/* The home page shows this higher up. */}
        {!onHomePage && <p className="footnote">{copy.home.privacy}</p>}
      </main>
      {!onHomePage && <Hills />}
    </div>
  )
}
