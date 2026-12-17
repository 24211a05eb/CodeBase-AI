import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useTransform } from 'motion/react'
import { ArrowUpRight, Braces, Check, ChevronDown, ChevronLeft, ChevronRight, CircleAlert, Database,
  Globe, LayoutDashboard, Monitor, MousePointerClick, PanelsTopLeft, Pause, Play, RotateCcw,
  Server, ShieldCheck, SquareCode } from 'lucide-react'
import { Button, IconButton, Select } from '../common/UI'
import { useWorkspace } from '../../hooks/workspace'
import { usePlayback } from '../../hooks/usePlayback'
import { codeURL } from '../../data/mock/files'
import { ExampleCode } from './GeminiAnswer'
import Snippet from './Snippet'
import '../../styles/visual-explain.css'

const nodes = {
  concept:[Braces,'Concept','blue'], result:[Check,'Result','mint'],
  visitor:[MousePointerClick,'You','blue'], form:[PanelsTopLeft,'Login form','purple'],
  client:[Monitor,'Browser','mint'], server:[Server,'Server','purple'],
  service:[ShieldCheck,'AuthService','purple'], repository:[Database,'UserRepository','mint'],
  dashboard:[LayoutDashboard,'Dashboard','blue'], error:[CircleAlert,'Login form','red'],
  api:[Globe,'User API','purple'],
}

function FlowNode({id,label}) {
  const [Icon,name,tone] = nodes[id]
  return <div className={'lesson-node '+tone}>
    <div><Icon/></div>
    <strong>{label || name}</strong>
  </div>
}

function Illustration({step, progress, reduced}) {
  const reverse = step.animationType==='response' || (step.animationType==='error' && step.source==='server')
  const position = useTransform(progress,[0,.1,.72,1],reverse ? ['100%','100%','0%','0%'] : ['0%','0%','100%','100%'])
  return <div className={'illustration '+step.animationType} role="img"
    aria-label={(step.sourceLabel || nodes[step.source][1])+' to '+(step.destinationLabel || nodes[step.destination][1])+' · '+step.label}>
    <FlowNode id={reverse ? step.destination : step.source} label={reverse ? step.destinationLabel : step.sourceLabel}/>
    <div className={'lesson-path'+(reverse ? ' reverse':'')}>
      <strong>{step.label}</strong>
      <motion.div className="lesson-line" style={{transformOrigin:reverse ? 'right' : 'left'}}
        initial={reduced ? false : {scaleX:0}} animate={{scaleX:1}} transition={{duration:.32,ease:'easeOut'}}>
        {!reduced && <motion.i style={{left:position}}/>}
      </motion.div>
      <span>{reverse ? 'Response' : ({
        flow:'Concept',request:'Request',call:'Function call',event:'Form event',lookup:'Account lookup',error:'UI update',update:step.sourceLabel ? 'Update' : 'UI update',
      })[step.animationType]}</span>
    </div>
    <FlowNode id={reverse ? step.source : step.destination} label={reverse ? step.sourceLabel : step.destinationLabel}/>
  </div>
}

export default function VisualExplain({steps, overview, scenario, changeScenario, question, initialStep, onStep}) {
  const {prefs} = useWorkspace()
  const reduced = useReducedMotion() || !prefs.motion
  const start = steps.findIndex(s=>s.stepNumber===initialStep)
  const {index,playing,jump,toggle,progress,last,pause} = usePlayback(steps.length,6,Math.max(0,start))
  const step = steps[index]
  const top = useRef()
  const details = useRef()

  useEffect(()=>{
    // Keep the stage when a reader opens a source reference and returns.
    if ((initialStep || 1) !== step.stepNumber) onStep(step.stepNumber)
  },[initialStep,onStep,step])
  useEffect(()=>{
    const pane = top.current.closest('.messages')
    if (pane) pane.scrollTop = 0
    details.current.open = false
  },[step])

  return <article ref={top} className="visual-lesson" aria-label={overview ? 'Illustrative walkthrough' : 'Sample code walkthrough'}>
    <div className="lesson-heading">
      <div><small>{overview ? 'Gemini · Illustrative walkthrough' : 'Sample walkthrough'}</small><h2>{question}</h2>
        {overview && <p>{overview}</p>}</div>
      {scenario && scenario!=='profile' && <Select label="Login outcome" value={scenario} onChange={changeScenario}
        options={[{value:'login',label:'Successful login'},{value:'failure',label:'Failed login'}]}/>}
    </div>
    <div className="lesson-card">
      <div className="lesson-toolbar">
        <Button kind="primary" className="small" icon={playing ? Pause : Play} onClick={toggle}>{playing ? 'Pause':'Play'}</Button>
        <IconButton icon={RotateCcw} label="Replay" onClick={()=>jump(0,true)}/>
        <div className="lesson-stepper">
          <IconButton icon={ChevronLeft} label="Previous step" disabled={!index} onClick={()=>jump(index-1)}/>
          <span aria-live="polite">Step {step.stepNumber} of {steps.length}</span>
          <IconButton icon={ChevronRight} label="Next step" disabled={index===last} onClick={()=>jump(index+1)}/>
        </div>
      </div>
      <div className="lesson-track" role="group" aria-label="Walkthrough steps">
        {steps.map((s,i)=><button type="button" key={s.stepNumber} aria-current={i===index ? 'step' : undefined}
          aria-label={'Step '+s.stepNumber+' · '+s.title} title={s.title} onClick={()=>jump(i)}
          className={i<index ? 'passed' : ''}>
          <span>{i<index ? <Check/> : s.stepNumber}</span>
          {i<last && <i>{index===i && !reduced && <motion.b style={{scaleX:progress}}/>}</i>}
        </button>)}
      </div>
      <motion.div key={index} initial={reduced ? false : {opacity:0,y:4}} animate={{opacity:1,y:0}} transition={{duration:.2}}>
        <Illustration step={step} reduced={reduced} progress={progress}/>
        <div className="lesson-caption" aria-live="polite" aria-atomic="true">
          <h3>{step.title}</h3>
          <p>{step.simple}</p>
        </div>
      </motion.div>
      <div className="lesson-source">
        {step.fileName ? <>
          <strong><Braces/>{step.functionName}</strong>
          <Snippet file={step.fileName} code={step.codeSnippet} path={step.filePath} {...step.lineRange} highlight={step.highlight}/>
        </> : step.codeSnippet && <ExampleCode code={step.codeSnippet}/>}

        {step.related && <Link to={codeURL(step.related[0],step.related[1])} className="reference">
          <span>{step.related[0]} · L{step.related[1]} · {step.related[2]}</span><ArrowUpRight/>
        </Link>}
        <details ref={details} onToggle={e=>{if (e.currentTarget.open) pause()}}>
          <summary><SquareCode/>Technical details<ChevronDown/></summary>
          <p>{step.technical}</p>
          {step.fileName && <Link className="reference" to={codeURL(step.fileName,step.highlight)}>{step.filePath} · L{step.highlight}<ArrowUpRight/></Link>}
        </details>
      </div>
    </div>
  </article>
}
