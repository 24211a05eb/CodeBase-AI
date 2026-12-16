import { createContext, useContext, useState, useEffect, useLayoutEffect, useCallback, useRef } from 'react'
import { repositories } from '../data/mock/repositories'

const Workspace = createContext(null)
export const useWorkspace = () => useContext(Workspace)

export function useStored(name, initial) {
  const key = 'codebase.' + name
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? initial }
    catch { return initial }
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)) }
    catch { /* Private browsing can disable storage. */ }
  }, [key, value])
  return [value, setValue]
}

export function WorkspaceProvider({ children }) {
  const [prefs, setPrefs] = useStored('prefs', {
    name: 'Asif Khan', email: 'asif@example.com', theme: 'dark', compact: false,
    motion: true, lines: true, notifications: true,
  })
  const [imports, setImports] = useStored('imports', [])
  const [repoId, setRepoId] = useStored('repo', repositories[0].id)
  const [read, setRead] = useStored('read', false)
  const [recent, setRecent] = useStored('recent', ['Login.jsx', 'AuthService.java', 'api.js', 'Dashboard.jsx'])
  const [threads, setThreads] = useStored('threads', [])
  const [toast, setToast] = useState(null)
  const timer = useRef()
  const notify = useCallback((message, error = false) => {
    clearTimeout(timer.current)
    setToast({ message, error, id: Date.now() })
    timer.current = setTimeout(() => setToast(null), 3000)
  }, [])
  const update = (values) => setPrefs(prev => ({ ...prev, ...values }))
  const repos = [...imports, ...repositories]
  const repo = repos.find(r => r.id === repoId) || repos[0]
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = prefs.theme
    const themeColor = document.querySelector('meta[name="theme-color"]')
    if (themeColor) themeColor.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()
    document.documentElement.classList.toggle('compact', prefs.compact)
    document.documentElement.classList.toggle('still', !prefs.motion)
  }, [prefs.theme, prefs.compact, prefs.motion])
  return <Workspace.Provider value={{ prefs, update, repos, repo, setRepoId, imports, setImports,
    read, setRead, toast, setToast, notify, recent, setRecent, threads, setThreads }}>
    {children}
  </Workspace.Provider>
}
