import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { copy } from './copy.ts'

/** The page's main heading. Takes focus on arrival so screen readers announce the new page. */
export function PageTitle({ children }: { children: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const firstPage = useLocation().key === 'default'
  useEffect(() => {
    document.title = `${children} – ${copy.siteName}`
    if (firstPage) return
    window.scrollTo(0, 0)
    ref.current?.focus({ preventScroll: true })
  }, [children, firstPage])
  return (
    <h1 ref={ref} tabIndex={-1}>
      {children}
    </h1>
  )
}
