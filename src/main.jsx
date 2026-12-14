import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { WorkspaceProvider } from './hooks/workspace'
import App from './App'
import './styles/base.css'
import './styles/layout.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <MotionConfig reducedMotion="user" transition={{ duration: 0.2, ease: 'easeOut' }}>
        <WorkspaceProvider><App /></WorkspaceProvider>
      </MotionConfig>
    </BrowserRouter>
  </StrictMode>
)
