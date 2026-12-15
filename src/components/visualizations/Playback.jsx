import { useEffect, useMemo, useState } from 'react'
import { animate, useMotionValue } from 'motion/react'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { sequence } from '../../data/mock/graphs'
import { Badge, Button, Card, IconButton, Select } from '../common/UI'
import { Details, Graph } from './Graph'

export default function Playback({ items, lanes, label }) {
  const [index,setIndex] = useState(0)
  const [playing,setPlaying] = useState(false)
  const [restart,setRestart] = useState(0)
  const progress = useMotionValue(0)
  const links = useMemo(()=>sequence(items),[items])
  const last = items.length - 1
  const current = items[index]

  useEffect(()=>{
    if (!playing || index===last) return
    // A new edge mounts at each step. Keep the clock independent of its SVG subscriptions.
    const controls = animate(progress.get(),1,{
      onUpdate:value=>progress.set(value),
      duration:1.7 * (1-progress.get()),ease:'linear',
      onComplete:()=>{
        progress.set(0)
        setIndex(index+1)
        if (index+1===last) setPlaying(false)
      }
    })
    return ()=>controls.stop()
  },[index,playing,progress,last,restart])

  function jump(i, play=false) {
    progress.set(0)
    if (play) setRestart(n=>n+1)
    setIndex(i)
    setPlaying(play)
  }
  return <Card className="playback">
    <div className="playbar">
      <Button icon={playing ? Pause : Play} kind="primary" onClick={()=>{
        if (index === last) jump(0,true)
        else setPlaying(!playing)
      }}>{playing ? 'Pause' : 'Play'}</Button>
      <Button icon={RotateCcw} onClick={()=>jump(0,true)}>Replay</Button>
      <div className="steps">
        <IconButton label="Previous step" icon={ChevronLeft} onClick={()=>jump(index-1)} disabled={!index}/>
        <span aria-live="polite">Step {index+1} of {items.length}</span>
        <IconButton label="Next step" icon={ChevronRight} onClick={()=>jump(index+1)} disabled={index===last}/>
      </div>
      {!lanes && <Select label="Jump to function" options={items.map(n=>({label:n.title,value:n.id}))} value={current.id} onChange={id=>jump(items.findIndex(n=>n.id===id))}/>}
      <Badge color={index===last ? current.color : 'blue'}>{index===last ? 'Complete' : label}</Badge>
    </div>
    <div className="timeline">{items.map((n,i)=>
      <button key={n.id} title={n.title} aria-label={'Go to '+n.title} aria-current={i===index} className={i<=index ? 'reached':''} onClick={()=>jump(i)}/>)}</div>
    <div className="graph-workspace">
      <Graph items={items} links={links} selected={current.id} choose={id=>jump(items.findIndex(n=>n.id===id))} step progress={progress} playing={playing} lanes={lanes}/>
      <Details item={current}/>
    </div>
  </Card>
}
