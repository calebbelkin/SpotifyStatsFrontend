import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import RevealLineChart from './RevealLineChart'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RevealLineChart />
  </StrictMode>,
)
