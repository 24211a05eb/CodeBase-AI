import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowUp, ArrowUpRight, ChevronDown, History, MessageSquare, Plus, Sparkles, Trash2, X } from 'lucide-react'
import { Button, Card, Confirm, IconButton, RepoSelect, Tile } from '../components/common/UI'
import { CodeBlock, CopyCode } from '../components/common/CodeBlock'
import { questions, responseFor } from '../data/mock/assistant'
import { filePath, getFile, codeURL } from '../data/mock/files'
import { useWorkspace } from '../hooks/workspace'
import '../styles/assistant.css'

function Response({answer,partial}) {
  const {body,refs} = answer
  const [name,start,end] = refs[0] || []
  const code = name && getFile(name).code.split('\n').slice(start-1,end).join('\n')
  return <div className="answer">
    <Tile icon={Sparkles}/>
    <div className="min-w-0 flex-1">
      <strong>CodeBase AI</strong>
      {partial === '' ? <div className="typing" aria-label="Typing"><i/><i/><i/></div> : <p>{partial ?? body}</p>}
      {partial == null && name && <>
        <div className="snippet">
          <div>{name} · L{start}–{end}<CopyCode code={code}/></div>
          <CodeBlock code={code} language={name.split('.').pop()} start={start}/>
        </div>
        <details><summary><ChevronDown/>{refs.length} source references</summary>
          {refs.map(([file,a,b]) => <Link key={file+a} className="reference" to={codeURL(file,a)}>
            {filePath(file)} · L{a}{a!==b && '–'+b}<ArrowUpRight/></Link>)}
        </details>
      </>}
    </div>
  </div>
}

export default function Assistant() {
  const [params, setParams] = useSearchParams()
  const context = params.get('file')
  const { threads,setThreads,repo,prefs } = useWorkspace()
  const [id,setId] = useState(null)
  const [input,setInput] = useState(context ? 'Explain '+context : '')
  const [history,setHistory] = useState(false)
  const [remove,setRemove] = useState(null)
  const [stream,setStream] = useState(null)
  const scroll = useRef()
  const field = useRef()
  const reduced = useReducedMotion() || !prefs.motion
  const current = threads.find(t=>t.id===id && t.repo===repo.id)
  const sample = params.has('sample') ? questions[Number(params.get('sample'))] : null
  const messages = current?.messages || (sample ? [{question:sample,answer:responseFor(sample)}] : [])
  useEffect(()=>{ setId(null);setStream(null);setHistory(false) },[repo.id])
  useEffect(()=>{
    if (scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight
  },[stream, messages.length,id])
  useEffect(()=>{
    if (!stream) return
    const timer = setTimeout(()=>{
      setStream(old=>old && old.count < old.length ? {...old,count:old.count+6} : null)
    }, stream.count ? 23 : 450)
    return ()=>clearTimeout(timer)
  },[stream])

  function send(question) {
    const q = question.trim()
    if (!q || stream) return
    const answer = responseFor(q,context)
    const record = {id:current?.id || Date.now(), repo:repo.id, messages:[...messages,{question:q,answer}]}
    setThreads(prev=>[record,...prev.filter(t=>t.id!==record.id)])
    setId(record.id)
    setInput('')
    setHistory(false)
    if (!reduced) setStream({count:0,length:answer.body.length})
    if (sample) setParams({}, {replace:true})
  }
  function open(next) {
    setId(next)
    setParams({},{replace:true})
    setStream(null)
    setHistory(false)
    setInput('')
    field.current?.focus()
  }
  const conversations = threads.filter(t=>t.repo===repo.id)
  return <div className="page chat-page">
    <div className="flex items-center justify-between gap-2">
      <RepoSelect/>
      <div className="flex items-center gap-2">
        <IconButton icon={History} label="Conversation history" className="history-button" onClick={()=>setHistory(!history)}/>
        <Button icon={Plus} onClick={()=>open(null)}>New chat</Button>
      </div>
    </div>
    <Card className="chat-shell">
      <aside className={history ? 'visible':''}>
        <header><h2>History</h2><IconButton label="Close history" className="history-button" icon={X} onClick={()=>setHistory(false)}/></header>
        {!conversations.length && <p className="p-2">Your conversations for this repository will appear here.</p>}
        {conversations.map(t=><div key={t.id} className={t.id===id?'current':''}>
          <button onClick={()=>open(t.id)}><MessageSquare/><span className="truncate">{t.messages[0].question}</span></button>
          <IconButton label="Delete conversation" icon={Trash2} onClick={()=>setRemove(t.id)}/>
        </div>)}
      </aside>
      <section>
        <div className="messages" ref={scroll}>
          {!messages.length ? <motion.div className="chat-intro" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}}>
            <Tile icon={Sparkles}/><h1>Ask about your codebase</h1>
            <p>Explore the sample login module in <strong>{repo.name}</strong>.</p>
            <div>{questions.map(q=><button key={q} onClick={()=>send(q)}>{q}<ArrowUpRight/></button>)}</div>
          </motion.div> : messages.map(({question,answer},i)=><motion.div className="exchange" key={i} initial={{opacity:0,y:6}} animate={{opacity:1,y:0}}>
            <div className="question">{question}</div>
            <Response answer={answer} partial={i===messages.length-1 && stream ? answer.body.slice(0,stream.count) : null}/>
          </motion.div>)}
          {messages.length>0 && !stream && <div className="followups">{questions.filter(q=>!messages.some(m=>m.question===q)).slice(0,2).map(q=><button key={q} onClick={()=>send(q)}>{q}</button>)}</div>}
        </div>
        <form className="composer" onSubmit={e=>{e.preventDefault();send(input)}}>
          <div><textarea rows={2} ref={field} aria-label="Ask a question" placeholder="Ask a question about your code…" value={input} onChange={e=>setInput(e.target.value)}
            onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();send(input)}}}/>
            <Button icon={ArrowUp} type="submit" aria-label="Send question" disabled={!input.trim()||!!stream} kind="primary"/>
          </div>
          <small>Demo responses from sample code · No live AI connection</small>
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
