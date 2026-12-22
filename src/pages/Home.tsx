import { Link } from 'react-router'
import { copy } from '../copy.ts'
import { PageTitle } from '../PageTitle.tsx'

export function Home() {
  const text = copy.home
  return (
    <>
      <PageTitle>{text.title}</PageTitle>
      <p className="intro">{text.intro}</p>
      <Link className="button large" to="/topics">
        {text.start}
      </Link>
      <p className="privacy">{text.privacy}</p>
      <p className="footnote">
        {text.guide} {text.neutral}
      </p>
    </>
  )
}
