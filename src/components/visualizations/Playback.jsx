import { motion } from 'motion/react'
import { usePlayback } from '../../hooks/usePlayback'
import { useWorkspace } from '../../hooks/workspace'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { Badge, Button, Card, IconButton, Select } from '../common/UI'
import { Graph } from './Graph'

export default function Playback({ items, links, lanes, label }) {
  const {motionEnabled} = useWorkspace()
  const {index,playing,jump,toggle,progress,last,pause} = usePlayback(items.length, lanes ? 2.2 : 1.9)
  const current = items[index]
  const next = items[index+1]
  return <Card className="playback">
    <div className="playbar">
      <Button icon={playing ? Pause : Play} kind="primary" onClick={toggle}>{playing ? 'Pause' : 'Play'}</Button>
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
      <button key={n.id} title={n.title} aria-label={'Go to '+n.title} aria-current={i===index} className={i<=index ? 'reached':''} onClick={()=>jump(i)}>
        {index===i && motionEnabled && <motion.i style={{scaleX:progress}}/>}
      </button>)}</div>
    <div className="graph-workspace">
      <Graph items={items} links={links} selected={current.id} choose={id=>jump(items.findIndex(n=>n.id===id))} step progress={progress} playing={playing} lanes={lanes} pause={pause}
        guide={lanes
          ? 'Follow the numbers from browser to server. Solid arrows carry the request. Dashed arrows show the reply and what the browser does next.'
          : 'Each box is a step in the sample login. Select Play to follow the arrows and see what runs next.'}>
        <h3>{next ? 'Next step' : 'End of walkthrough'}</h3>
        <button className="neighbor next-stage" onClick={()=>jump(next ? index+1 : 0)}>
          {next ? <><ChevronRight/>{next.title}</> : <><RotateCcw/>Back to the start</>}
        </button>
      </Graph>
    </div>
  </Card>
}
