import { Link } from 'react-router'
import { copy } from '../copy.ts'
import { PageTitle } from '../PageTitle.tsx'

export function NotFound() {
  return (
    <>
      <PageTitle>{copy.notFound.title}</PageTitle>
      <Link to="/">{copy.notFound.link}</Link>
    </>
  )
}
