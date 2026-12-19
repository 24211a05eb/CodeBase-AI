import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { useWorkspace } from './hooks/workspace'
import Layout from './components/layout/Layout'
import { Skeleton } from './components/common/UI'
import Landing from './pages/Landing'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Repositories = lazy(() => import('./pages/Repositories'))
const Import = lazy(() => import('./pages/Import'))
const CodeExplorer = lazy(() => import('./pages/CodeExplorer'))
const Architecture = lazy(() => import('./pages/Architecture'))
const FunctionFlow = lazy(() => import('./pages/FunctionFlow'))
const Mapping = lazy(() => import('./pages/Mapping'))
const Dependencies = lazy(() => import('./pages/Dependencies'))
const Impact = lazy(() => import('./pages/Impact'))
const Assistant = lazy(() => import('./pages/Assistant'))
const Settings = lazy(() => import('./pages/Settings'))

export default function App() {
  const location = useLocation()
  const { motionEnabled } = useWorkspace()
  if (location.pathname === '/') return <Landing/>
  return <MotionConfig reducedMotion={motionEnabled ? 'user' : 'always'} transition={{duration:motionEnabled ? .18 : 0,ease:'easeOut'}}>
    <Layout>
      <div className="page-entry" key={location.pathname}>
        <Suspense fallback={<Skeleton/>}>
          <Routes location={location}>
            <Route path="/dashboard" element={<Dashboard/>}/>
            <Route path="/repositories/:id?" element={<Repositories/>}/>
            <Route path="/import" element={<Import/>}/>
            <Route path="/code-explorer" element={<CodeExplorer/>}/>
            <Route path="/architecture" element={<Architecture/>}/>
            <Route path="/function-flow" element={<FunctionFlow/>}/>
            <Route path="/mapping" element={<Mapping/>}/>
            <Route path="/dependencies" element={<Dependencies/>}/>
            <Route path="/impact" element={<Impact/>}/>
            <Route path="/assistant" element={<Assistant/>}/>
            <Route path="/settings" element={<Settings/>}/>
            <Route path="*" element={<Navigate replace to="/"/>}/>
          </Routes>
        </Suspense>
      </div>
    </Layout>
  </MotionConfig>
}
