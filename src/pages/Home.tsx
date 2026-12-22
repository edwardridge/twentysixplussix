import { Link } from 'react-router'
import { copy } from '../copy.ts'
import { PageTitle } from '../PageTitle.tsx'

export function Home() {
  const text = copy.home
  return (
    <>
      <div className="hero">
        <PageTitle>{text.title}</PageTitle>
        <p className="intro">{text.intro}</p>
        <Link className="button large" to="/topics">
          {text.start}
        </Link>
      </div>
      <div className="notes">
        <p>{text.privacy}</p>
        <p>{text.guide}</p>
        <p>{text.neutral}</p>
      </div>
    </>
  )
}
