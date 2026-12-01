import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import '@fontsource-variable/bricolage-grotesque/opsz.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import '@fontsource-variable/geist-mono/index.css'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    {/* anonymous, cookie-free visit counts in the Vercel dashboard (Project → Analytics) */}
    <Analytics />
  </StrictMode>,
)
