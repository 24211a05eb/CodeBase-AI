import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Github, Menu, Pause, Play, Plus, X } from 'lucide-react'
import Scene from '../components/landing/Scene'
import { useWorkspace } from '../hooks/workspace'
import { getFile, codeURL } from '../data/mock/files'
import '../styles/landing.css'

const CodeBlock = lazy(() => import('../components/common/CodeBlock').then(m=>({default:m.CodeBlock})))
const source = 'https://github.com/24211a05eb/CodeBase-AI'
const steps = [
  {
    title: 'Start at the click.',
    body: 'In the sample login form, React calls handleLogin. It reads the email and password and passes them to the API client.',
    file: 'Login.jsx', start: 10, end: 16, focus: 13,
  },
  {
    title: 'Follow the request.',
    body: 'The client turns the form data into JSON and sends it to /api/login. A Java controller receives the request.',
    file: 'api.js', start: 3, end: 9, focus: 4,
  },
  {
    title: 'Find the decision.',
    body: 'The service looks up the account and checks the password. The controller returns a profile on success or a 401 response on failure.',
    file: 'AuthService.java', start: 5, end: 10, focus: 6,
  },
]
const questions = [
  ['What can I explore?', <>Start with the sample login. The <Link to="/architecture">architecture view</Link> shows where each part lives. In <Link to="/function-flow">Function Flow</Link>, you can step through the calls in order, then open the source at any point.</>],
  ['Can I import my own repository?', <>The <Link to="/import">import screen</Link> creates a demo entry from a GitHub URL or a ZIP filename. It uses sample code and statistics. Your repository stays untouched and the archive contents stay on your device.</>],
  ['Do I need an API key?', <>You can explore the sample projects and run guided explanations without a key. Live questions in the <Link to="/assistant">AI assistant</Link> need a Gemini API key configured on the server.</>],
  ['What does the AI assistant see?', <>Gemini receives your current question and instructions for the selected mode. Project files and chat history stay in your browser. Keep secrets out of your questions.</>],
]
const scenes = ['overview','walkthrough','request','service']

function Brand() {
  return <a className="intro-brand" href="#overview" aria-label="CodeBase AI home">
    <img src="/logo.svg" alt=""/>CodeBase AI
  </a>
}

function Header({ current }) {
  const [open,setOpen] = useState(false)
  const toggle = useRef(null)
  useEffect(()=>{
    function escape(e) {
      if (e.key === 'Escape' && open) {
        setOpen(false)
        toggle.current.focus()
      }
    }
    window.addEventListener('keydown',escape)
    return () => window.removeEventListener('keydown',escape)
  },[open])
  return <header className="intro-header" data-menu={open} onClick={e=>{
    if (e.target.closest('a')) setOpen(false)
  }} onBlur={e=>{if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)}}>
    <div className="intro-width">
      <Brand/>
      <nav id="intro-nav" aria-label="Main navigation">
        <a href="#overview" aria-current={current===0?'location':undefined}>Overview</a>
        <a href="#walkthrough" aria-current={current>0 && current<4?'location':undefined}>Walkthrough</a>
        <a href="#faq" aria-current={current===4?'location':undefined}>FAQ</a>
        <a className="mobile-app" href="/dashboard">Open workspace <ArrowUpRight/></a>
      </nav>
      <div className="intro-tools">
        <a href={source} className="source-link" aria-label="GitHub repository" target="_blank" rel="noreferrer">
          <Github/><span>GitHub</span><ArrowUpRight/>
        </a>
        <Link className="mini-launch" to="/dashboard">Open workspace <ArrowUpRight/></Link>
        <button className="intro-menu" ref={toggle} aria-label={open?'Close menu':'Open menu'} aria-expanded={open}
          aria-controls="intro-nav" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
      </div>
    </div>
  </header>
}

function Chapter({ step, active }) {
  const { file, focus, title, body, start, end } = step
  const lines = getFile(file).code.split('\n').slice(start-1,end)
  const indent = Math.min(...lines.map(line=>line.search(/\S/)))
  return <section inert={!active} className="intro-panel chapter" aria-label={title}>
    <div className="intro-width">
      <div className="chapter-copy">
        <h2>{title}</h2>
        <p>{body}</p>
        <div className="sample-window">
          <Link to={codeURL(file,focus)}><span>{file}</span>Open in explorer <ArrowUpRight/></Link>
          <Suspense fallback={<pre>{lines.join('\n')}</pre>}>
            <CodeBlock code={lines.map(line=>line.slice(indent)).join('\n')} language={file.split('.').pop()} start={start} line={focus} wrap/>
          </Suspense>
        </div>
      </div>
    </div>
  </section>
}

function Questions() {
  return <section className="intro-faq intro-width" id="faq">
    <div><h2>Questions</h2>
      <Link className="continue-trace" to="/assistant?mode=visual&sample=3">Try a sample explanation <ArrowUpRight/></Link>
    </div>
    <div>{questions.map(([title,answer])=>
      <details key={title}><summary>{title}<Plus/></summary><p>{answer}</p></details>)}</div>
  </section>
}

export default function Landing() {
  const { motionEnabled } = useWorkspace()
  const [paused,setPaused] = useState(false)
  const [current,setCurrent] = useState(0)
  const container = useRef(null)
  const progress = useRef(0)
  const moving = motionEnabled && !paused
  useLayoutEffect(()=>{
    document.title = 'CodeBase AI — See your code in motion'
    const page = container.current
    const panels = [...page.querySelectorAll('.intro-stop, .intro-faq')]
    let stops = []
    function update() {
      const y = Math.max(0,window.scrollY)
      const i = Math.max(0,stops.findLastIndex(t=>t<=y))
      const part = i<stops.length-1 ? (y-stops[i])/(stops[i+1]-stops[i]) : 0
      progress.current = Math.min(3,i+part)
      const chapter = Math.min(3,Math.round(i+part))
      setCurrent(i+part >= 3.5 ? 4 : chapter)
      page.style.setProperty('--drift', (chapter-progress.current).toFixed(3))
      page.toggleAttribute('data-scrolled', y>32)
      page.style.setProperty('--night', Math.min(1,progress.current).toFixed(3))
    }
    function measure() {
      const previousHeight = stops[1]
      const next = panels.map(el=>el.getBoundingClientRect().top+window.scrollY)
      if (previousHeight && previousHeight!==next[1] && window.scrollY<stops[4]) {
        window.scrollTo({top:window.scrollY*next[1]/previousHeight,behavior:'instant'})
      }
      stops = next
      update()
    }
    measure()
    const initial = panels.find(el=>window.location.hash==='#'+el.id)
    if (initial) initial.scrollIntoView({behavior:'instant'})
    else window.scrollTo({top:0,behavior:'instant'})
    const resize = new ResizeObserver(measure)
    panels.forEach(p=>resize.observe(p))
    window.addEventListener('scroll',update,{passive:true})
    return ()=>{
      resize.disconnect()
      window.removeEventListener('scroll',update)
    }
  },[])
  return <div ref={container} className="intro" data-motion={moving}>
    <Header current={current}/>
    <main>
      <div className="film">
        <div className="film-sticky" data-scene={Math.min(current,3)}>
          <div className="scenery" aria-hidden="true">
            <img src="/blue-hour.png" fetchPriority="high" alt=""/>
          </div>
          <Scene progress={progress} moving={moving}/>
          <section className="intro-panel opening" inert={current!==0}>
            <div className="intro-width">
              <h1>See your code<br/>in motion.</h1>
              <p>Trace function calls, map dependencies, and see how data moves through a codebase.</p>
              <div className="intro-actions">
                <Link to="/dashboard" className="intro-primary">Open workspace <ArrowRight/></Link>
                <a href="#walkthrough" className="intro-secondary"><Play/>View walkthrough</a>
              </div>
            </div>
          </section>
          {steps.map((step,i)=><Chapter key={step.file} step={step} active={Math.min(current,3)===i+1}/>)}
          <div className="film-controls intro-width">
            {current>=3 ? <Link className="film-scroll" to="/function-flow">Full flow <ArrowRight/></Link> :
              <a href={'#'+scenes[current+1]} className="film-scroll">
                <ArrowDown/>{current===0?'Scroll to explore':'Next step'}
              </a>}
            <div className="scene-seek">
              <span>0{Math.min(current+1,4)}</span>
              <nav aria-label="Walkthrough progress">{scenes.map((name,i)=>
                <a key={name} href={'#'+name} aria-label={i===0?'Overview':steps[i-1].file} aria-current={current===i?'step':undefined}/>)}</nav>
              <span>04</span>
              {motionEnabled && <button onClick={()=>setPaused(!paused)} aria-label={paused?'Resume animation':'Pause animation'}>
                {paused?<Play/>:<Pause/>}
              </button>}
            </div>
          </div>
        </div>
        {scenes.map(name=><div className="intro-stop" aria-hidden="true" id={name} key={name}/>)}
      </div>
      <Questions/>
    </main>
    <footer className="intro-footer intro-width">
      <Brand/>
      <a href="#overview">Back to top <ArrowUp/></a>
      <Link className="intro-primary" to="/dashboard">Open workspace <ArrowRight/></Link>
    </footer>
  </div>
}
