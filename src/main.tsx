import '@fontsource-variable/atkinson-hyperlegible-next/wght.css'
import './styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { Layout } from './Layout.tsx'
import { Home } from './pages/Home.tsx'
import { NotFound } from './pages/NotFound.tsx'
import { Questions } from './pages/Questions.tsx'
import { Results } from './pages/Results.tsx'
import { Topics } from './pages/Topics.tsx'

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/topics', element: <Topics /> },
      { path: '/questions/:step', element: <Questions /> },
      { path: '/result', element: <Results /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
