import { useEffect, useRef, useState } from 'react'
import { Link, useNavigationType, useSearchParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowUp, ArrowUpRight, ChevronDown, History, MessageSquare, Plus, Sparkles, Trash2, X, KeyRound, Workflow, Waypoints, MousePointerClick, Share2, FileCode2, BookOpen, CodeXml, Route, PlayCircle } from 'lucide-react'
import { Button, Card, Confirm, IconButton, RepoSelect, Tile, Tabs, Select } from '../components/common/UI'
import { askGemini } from '../api/chat'
import GeminiAnswer from '../components/assistant/GeminiAnswer'
import VisualExplain from '../components/assistant/VisualExplain'
import Snippet from '../components/assistant/Snippet'
import { walkthroughs } from '../data/mock/walkthroughs'
import { questions, responseFor } from '../data/mock/assistant'
import { filePath, getFile, codeURL } from '../data/mock/files'
import { useWorkspace } from '../hooks/workspace'
import '../styles/assistant.css'

const generalQuestions = [
  'How does password hashing work?',
  'Explain object-oriented programming.',
  'How does a REST API work?',
  'What happens when I click a link?',
  'When should I use a database index?',
]

const questionIcons = [KeyRound, Workflow, Waypoints, MousePointerClick, Share2]

const modes = [
  {id:'simple', label:'Simple Explanation', icon:BookOpen},
  {id:'visual', label:'Visual Explain', icon:Route},
  {id:'developer', label:'Developer Explanation', icon:CodeXml},
]

function Response({answer,partial,mode,showVisual}) {
  const {body,refs} = answer
  const [name,start,end] = refs[0] || []
  const code = name && getFile(name).code.split('\n').slice(start-1,end).join('\n')
  return <div className="answer">
    <Tile icon={Sparkles}/>
    <div className="min-w-0 flex-1">
      <strong>CodeBase AI</strong>
      {partial === '' ? <div className="typing" aria-label="Typing"><i/><i/><i/></div> : <p>{partial ?? (mode==='simple' ? answer.simple || body : body)}</p>}
      {partial == null && name && <>
        {answer.walkthrough && <button className="watch-explanation" onClick={showVisual}>
          <PlayCircle/>View {walkthroughs[answer.walkthrough].length}-step walkthrough
        </button>}
        {mode==='developer' && answer.walkthrough && <div className="call-list">
          <h3>Sample data flow</h3>
          {walkthroughs[answer.walkthrough].map(step=><div key={step.stepNumber}>
            <Link to={codeURL(step.fileName,step.highlight)}><code>{step.functionName}</code> <span>{step.fileName} · L{step.highlight}</span></Link>
            <p>{step.technical}</p>
          </div>)}
        </div>}
        <Snippet file={name} code={code} start={start} end={end} path={filePath(name)}/>
        <details><summary><ChevronDown/>{refs.length} source references</summary>
          {refs.map(([file,a,b]) => <Link key={file+a} className="reference" to={codeURL(file,a)}>
            <FileCode2/><span>{filePath(file)} <b>L{a}{a!==b && '–'+b}</b></span><ArrowUpRight/></Link>)}
        </details>
      </>}
    </div>
  </div>
}

export default function Assistant() {
  // Chat actions must take effect before the router finishes replacing the URL.
  // Keep a restorable link while using the immediate selection for the next send.
  const [locationParams,writeURL] = useSearchParams()
  const navigation = useNavigationType()
  const [params,setView] = useState(locationParams)
  useEffect(()=>{
    if (navigation !== 'REPLACE') setView(locationParams)
  },[locationParams,navigation])

  function setParams(values) {
    const next = new URLSearchParams(values)
    setView(next)
    writeURL(next,{replace:true,preventScrollReset:true})
  }
  function updateView(values) {
    const next = new URLSearchParams(params)
    for (const [key,value] of Object.entries(values)) next.set(key,value)
    setParams(next)
  }
  const context = params.get('file')
  const { threads,setThreads,repo,prefs } = useWorkspace()
  const id = Number(params.get('thread')) || null
  const mode = modes.find(m=>m.id===params.get('mode'))?.id || 'simple'
  const visual = mode==='visual'
  const [input,setInput] = useState(context ? 'Explain '+context : '')
  const [history,setHistory] = useState(false)
  const [remove,setRemove] = useState(null)
  const [stream,setStream] = useState(null)
  const activeRequest = useRef()
  const [pending,setPending] = useState(false)
  const [failure,setFailure] = useState(null)
  const scroll = useRef()
  const historyToggle = useRef()
  const historyPanel = useRef()
  const follow = useRef(true)
  const field = useRef()
  const reduced = useReducedMotion() || !prefs.motion
  const current = threads.find(t=>t.id===id && t.repo===repo.id)
  const sample = params.has('sample') ? questions[Number(params.get('sample'))] : null
  const messages = current?.messages || (sample ? [{question:sample,answer:responseFor(sample)}] : [])
  const demo = current ? !messages[0].answer.responses : !!(sample || context || params.has('demo'))
  const suggestions = demo ? questions : generalQuestions
  // Older local threads predate the walkthrough metadata.
  const answers = messages.map(({question,answer})=>answer.responses || answer.simple || !answer.refs.length
    ? answer : {...responseFor(question),...answer})
  const turn = Number(params.get('turn') ?? -1)
  const selected = messages[turn] ? turn : messages.length-1
  const example = demo ? answers[selected] || responseFor(context ? 'Explain '+context : questions[3],context) : {}
  const illustration = answers[selected]?.responses?.visual
  const outcome = params.get('outcome')
  const scenario = example.walkthrough && example.walkthrough!=='profile' && ['failure','login'].includes(outcome)
    ? outcome : example.walkthrough

  function cancel() {
    activeRequest.current?.abort()
    activeRequest.current = null
    setPending(false)
    setFailure(null)
  }

  useEffect(()=>{
    setPending(false)
    setFailure(null)
    return ()=>activeRequest.current?.abort()
  },[id,repo.id,mode,demo])

  function changeView(nextMode, turn) {
    if (mode===nextMode && (turn==null || turn===selected)) return
    cancel()
    const next = new URLSearchParams(params)
    next.set('mode',nextMode)
    if (turn != null && turn!==selected) {
      next.set('turn',turn)
      next.delete('step')
      next.delete('outcome')
    }
    setStream(null)
    follow.current = true
    setParams(next)
  }

  useEffect(()=>{ setStream(null);setHistory(false) },[repo.id])
  useEffect(()=>{
    if (!history) return
    historyPanel.current.querySelector('button')?.focus()
    function dismiss(event) {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) {
        setHistory(false)
        historyToggle.current?.focus()
      }
    }
    const wide = matchMedia('(min-width:1021px)')
    const reset = () => setHistory(false)
    wide.addEventListener('change',reset)
    document.addEventListener('keydown',dismiss)
    return ()=>{
      wide.removeEventListener('change',reset)
      document.removeEventListener('keydown',dismiss)
    }
  },[history])
  useEffect(()=>{
    const pane = scroll.current
    if (!pane || visual || !follow.current) return
    // Keep the question in view even when the answer is taller than the pane.
    const exchange = pane.querySelectorAll('.exchange')[selected]
    pane.scrollTop = exchange ? exchange.offsetTop - 12 : 0
  },[stream,messages.length,id,mode,selected,visual])
  useEffect(()=>{
    if (!stream) return
    const timer = setTimeout(()=>{
      setStream(old=>old && old.count < old.length ? {...old,count:old.count+6} : null)
    }, stream.count ? 23 : 450)
    return ()=>clearTimeout(timer)
  },[stream])

  function saveAnswer(question,answer,index) {
    const updated = [...messages]
    updated[index ?? updated.length] = {question,answer}
    const record = {id:current?.id || Date.now(), repo:repo.id, messages:updated}
    setThreads(prev=>[record,...prev.filter(t=>t.id!==record.id)])
    follow.current = true
    setParams({thread:record.id,mode,...(index==null ? {} : {turn:index})})
    if (index==null) setInput('')
    setHistory(false)
  }

  async function send(question,index) {
    const q = question.trim()
    if (!q || stream || pending) return
    if (demo) {
      const answer = responseFor(q,context)
      saveAnswer(q,answer)
      if (!reduced && !visual) setStream({count:0,length:(mode==='simple' ? answer.simple || answer.body : answer.body).length})
      return
    }

    const controller = new AbortController()
    activeRequest.current = controller
    setPending(true)
    setFailure(null)
    if (index==null) setInput(q)
    try {
      const result = await askGemini(q,mode,controller.signal)
      if (!controller.signal.aborted) {
        const previous = messages[index]?.answer.responses
        saveAnswer(q,{lastMode:mode,responses:{...previous,[mode]:result}},index)
      }
    } catch (error) {
      if (!controller.signal.aborted) setFailure({message:error.message,question:q,index})
    } finally {
      if (!controller.signal.aborted) {
        activeRequest.current = null
        setPending(false)
      }
    }
  }

  function open(next,showDemo=false) {
    cancel()
    follow.current = true
    const lastMode = conversations.find(t=>t.id===next)?.messages.at(-1)?.answer.lastMode
    setParams(next ? {thread:next,mode:lastMode || mode} : showDemo ? {demo:1,mode} : {mode})
    setStream(null)
    setHistory(false)
    setInput('')
    requestAnimationFrame(()=>field.current?.focus())
  }
  const conversations = threads.filter(t=>t.repo===repo.id)
  return <div className="page chat-page">
    <div className="flex items-center justify-between gap-2">
      <RepoSelect/>
      <div className="flex items-center gap-2">
        <IconButton ref={historyToggle} aria-expanded={history} aria-controls="conversations" icon={History} label="Conversation history" className="history-button" onClick={()=>setHistory(!history)}/>
        <Button icon={Plus} onClick={()=>open(null)}>New chat</Button>
      </div>
    </div>
    <Card className="chat-shell">
      {history && <button aria-label="Dismiss history" className="history-backdrop" tabIndex={-1} onClick={()=>setHistory(false)}/>}
      <aside id="conversations" ref={historyPanel} className={history ? 'visible':''}>
        <header><h2>History</h2><IconButton label="Close history" className="history-button" icon={X} onClick={()=>{setHistory(false);historyToggle.current?.focus()}}/></header>
        {!conversations.length && <p className="p-2">Ask a question to start a conversation. Your history stays in this browser.</p>}
        {conversations.map(t=><div key={t.id} className={t.id===id?'current':''}>
          <button aria-current={t.id===id} title={t.messages[0].question} onClick={()=>open(t.id)}><MessageSquare/><span><span className="history-title">{t.messages[0].question}</span><small>{t.messages[0].answer.responses ? 'Gemini' : 'Sample'} · {t.messages.length} question{t.messages.length===1 ? '' : 's'}</small></span></button>
          <IconButton label="Delete conversation" icon={Trash2} onClick={()=>setRemove(t.id)}/>
        </div>)}
      </aside>
      <section inert={history}>
        <div className="mode-picker">
          <Tabs label="Explanation mode" options={modes} value={mode} onChange={next=>changeView(next)}/>
        </div>
        <div className={visual ? 'messages visual-messages' : 'messages'} ref={scroll} onScroll={e=>{
          const el = e.currentTarget
          follow.current = el.scrollHeight - el.clientHeight - el.scrollTop < 42
        }}>
          {visual && messages.length>1 && <Select label="Question to explain" value={selected}
            options={messages.map((m,i)=>({value:i,label:(i+1)+'. '+m.question}))}
            onChange={value=>changeView('visual',Number(value))}/>}
          {visual && illustration ? <VisualExplain key={id+'-'+selected}
            overview={illustration.body} steps={illustration.steps}
            initialStep={Number(params.get('step'))} onStep={step=>updateView({step})}
            question={messages[selected].question}/>
          : visual && !demo && messages.length>0 ? <div className="chat-intro">
            <Tile icon={Route}/><h2>{messages[selected].question}</h2>
            <p>Generate an illustrative sequence for this question with Gemini.</p>
            <Button icon={Sparkles} disabled={pending} onClick={()=>send(messages[selected].question,selected)}>Generate walkthrough</Button>
          </div>
          : visual && scenario ? <VisualExplain key={[id,selected,scenario].join('-')}
            scenario={scenario} steps={walkthroughs[scenario]}
            initialStep={Number(params.get('step'))}
            onStep={step=>updateView({step})} changeScenario={outcome=>updateView({outcome})}
            question={messages[selected]?.question || (context ? 'Explain '+context : 'What happens when I click Log in?')}/>
          : visual && demo ? <div className="chat-intro"><Tile icon={Route}/><h2>No walkthrough for this question</h2>
            <p>This demo covers login and profile requests. Choose an example to see the code step by step.</p>
            <Button onClick={()=>send(questions[3])}>Explore login</Button>
            <Button onClick={()=>send(questions[2])}>Explore profile data</Button>
          </div>
          : !messages.length ? <motion.div className="chat-intro" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}}>
            <Tile icon={visual ? Route : Sparkles}/><h1>{demo ? 'Ask about the sample code' : visual ? 'Explore a concept step by step' : 'Ask Gemini a question'}</h1>
            {demo ? <p>Explore the <strong>{repo.name}</strong> demo with local sample answers.</p>
              : <p>{visual ? 'Get an illustration of how something works.' : mode==='developer' ? 'Get technical details and example code.' : 'Get a plain-language explanation.'} Gemini has no access to your repository.</p>}
            <div>{suggestions.map((q,i)=>{
              const Icon = questionIcons[i] || MessageSquare
              return <button key={q} disabled={pending} onClick={()=>send(q)}><Icon/><span>{q}</span><ArrowUpRight/></button>
            })}</div>
          </motion.div> : messages.map(({question},i)=><motion.div className="exchange" key={id+'-'+i} initial={{opacity:0,y:6}} animate={{opacity:1,y:0}}>
            <div className="question"><span className="sr-only">You asked </span>{question}</div>
            {answers[i].responses ? <GeminiAnswer answer={answers[i]} mode={mode} busy={pending}
              generate={()=>send(question,i)} showVisual={()=>changeView('visual',i)}/>
            : <Response answer={i===selected ? {...answers[i],walkthrough:scenario} : answers[i]} mode={mode} showVisual={()=>changeView('visual',i)}
              partial={i===messages.length-1 && stream ? (mode==='simple' ? answers[i].simple || answers[i].body : answers[i].body).slice(0,stream.count) : null}/>}
          </motion.div>)}
          {!visual && messages.length>0 && !stream && !pending && <div className="followups">{suggestions.filter(q=>!messages.some(m=>m.question===q)).slice(0,2).map(q=><button key={q} onClick={()=>send(q)}>{q}</button>)}</div>}
        </div>
        {pending && <div className="chat-status" role="status">
          <div className="typing"><i/><i/><i/></div>{visual ? 'Preparing your walkthrough…' : 'Asking Gemini…'}
          <button onClick={cancel}>Cancel</button>
        </div>}
        {failure && <div className="chat-status" role="alert">
          <span>{failure.message}</span>
          <button onClick={()=>send(failure.question,failure.index)}>Retry</button>
        </div>}
        <form className="composer" onSubmit={e=>{e.preventDefault();send(input)}}>
          <div><textarea rows={visual ? 1 : 2} ref={field} aria-label="Ask a question" placeholder={demo ? 'Ask about the sample code…' : 'Ask a general question…'}
            maxLength={demo ? undefined : 4000} readOnly={pending} value={input} onChange={e=>{setFailure(null);setInput(e.target.value)}}
            onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();send(input)}}}/>
            <Button icon={ArrowUp} type="submit" aria-label="Send question" disabled={!input.trim()||!!stream||pending} kind="primary"/>
          </div>
          <small>{demo ? 'Local sample answers only' : 'Only this question goes to Gemini · No repository access'} · <button type="button"
            onClick={()=>open(null,!demo)}>{demo ? 'Ask Gemini' : 'Try sample code'}</button></small>
        </form>
      </section>
    </Card>
    {remove && <Confirm title="Delete this conversation?" action="Delete" close={()=>setRemove(null)} confirm={()=>{
      setThreads(old=>old.filter(t=>t.id!==remove))
      if (remove===id) open(null)
      setRemove(null)
    }}>The conversation will be removed from this browser.</Confirm>}
  </div>
}
