import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence, MotionConfig } from 'motion/react'
import { useWorkspace } from './hooks/workspace'
import Layout from './components/layout/Layout'
import { Skeleton, transition } from './components/common/UI'
import Dashboard from './pages/Dashboard'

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
  const { prefs } = useWorkspace()
  return <MotionConfig reducedMotion={prefs.motion ? 'user' : 'always'}>
    <Layout>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={location.pathname} {...transition} transition={{duration:prefs.motion ? 0.14 : 0}}>
          <Suspense fallback={<Skeleton/>}>
            <Routes location={location}>
              <Route path="/" element={<Dashboard/>}/>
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
        </motion.div>
      </AnimatePresence>
    </Layout>
  </MotionConfig>
}
