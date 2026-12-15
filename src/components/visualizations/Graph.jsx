import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useTransform } from 'motion/react'
import { ReactFlow, Background, Controls, Handle, Position, BaseEdge, getSmoothStepPath, MarkerType, useNodesState, useReactFlow, ReactFlowProvider } from '@xyflow/react'
import { ArrowUpRight, Maximize2, Minimize2, X } from 'lucide-react'
import '@xyflow/react/dist/style.css'
import '../../styles/graphs.css'
import { useWorkspace } from '../../hooks/workspace'
import { Tile, IconButton, Badge, Select, transition } from '../common/UI'
import { codeURL, filePath } from '../../data/mock/files'

function NodeCard({ data }) {
  const { title, type, icon, color, active, faded, index, step } = data
  return <div className={`graph-node ${color} ${active?'chosen':''} ${faded?'faded':''}`}>
    {Object.values(Position).flatMap(pos => ['source','target'].map(t =>
      <Handle key={t+pos} type={t} isConnectable={false} position={pos} id={t+pos}/>))}
    <Tile icon={icon} color={color}/>
    <div><small>{type}</small><strong>{title}</strong></div>
    {step && <span className="node-index">{index+1}</span>}
  </div>
}

function Lane({data}) {
  return <div className={'lane '+data.color}><strong>{data.title}</strong>
    {data.id==='api-lane' && <div className="directions"><span>Request →</span><span>← Response</span></div>}
  </div>
}

function Traveller({path, progress, color}) {
  const distance = useTransform(progress, v => (v * 100) + '%')
  return <motion.circle r="5.5" stroke="var(--panel)" strokeWidth={2} fill={color}
    style={{offsetPath:'path("'+path+'")',offsetDistance:distance,filter:'drop-shadow(0 0 3px '+color+')'}}/>
}

function Connection({id,data,markerEnd,style,...props}) {
  const [path] = getSmoothStepPath({...props, borderRadius:16})
  return <>
    <BaseEdge id={id} path={path} style={style} markerEnd={markerEnd} interactionWidth={22}/>
    {data.progress && <Traveller path={path} progress={data.progress} color={style.stroke}/>}
  </>
}

const nodeTypes = { card:NodeCard, lane:Lane }
const edgeTypes = { connection:Connection }
const blank = []
const fit = {padding:0.11, maxZoom:1.2, duration:0}
const sides = {l:Position.Left, r:Position.Right, t:Position.Top, b:Position.Bottom}

function Canvas({ items, links, selected, choose, step, progress, playing, lanes=blank }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const { fitView } = useReactFlow()
  const { prefs } = useWorkspace()
  const animate = !useReducedMotion() && prefs.motion
  const box = useRef()

  const layout = items.map(n=>n.id+n.x+','+n.y).join('|')
  const [expanded,setExpanded] = useState(false)
  useEffect(() => {
    setNodes([])
  },[layout,setNodes])
  useEffect(() => {
    const contacts = links.filter(e=>e.includes(selected)).flat()
    setNodes(old => [
      ...lanes.map(l => ({id:l.id, type:'lane',position:{x:l.x,y:-74}, selectable:false, draggable:false, focusable:false, data:l,zIndex:-2})),
      ...items.map((n,i) => ({
        id:n.id, type:'card', ariaLabel:n.title, selected:n.id===selected,
        position:old.find(p=>p.id===n.id)?.position || {x:n.x,y:n.y},
        data:{ ...n, index:i, step, active:n.id===selected, faded:!step && selected && !contacts.includes(n.id) && selected!==n.id },
      })),
    ])
  },[items, links, selected, step, lanes, setNodes])
  useEffect(() => {
    let timer
    const resize = () => {
      clearTimeout(timer)
      timer = setTimeout(()=>fitView(fit),70)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(box.current)
    resize()
    return ()=>{ clearTimeout(timer); observer.disconnect() }
  },[fitView,layout])
  useEffect(() => {
    if (!expanded) return
    const escape = e => e.key === 'Escape' && setExpanded(false)
    window.addEventListener('keydown',escape)
    return () => window.removeEventListener('keydown',escape)
  },[expanded])
  const edges = useMemo(()=>links.map(([source,target,from,to])=>{
    const a = items.find(n=>n.id===source), b = items.find(n=>n.id===target)
    const horizontal = a.x!==b.x
    const outgoing = sides[from] || (horizontal ? (a.x < b.x ? Position.Right:Position.Left) : (a.y < b.y ? Position.Bottom:Position.Top))
    const incoming = sides[to] || (horizontal ? (a.x < b.x ? Position.Left:Position.Right) : (a.y < b.y ? Position.Top:Position.Bottom))
    const active = source===selected || (!step && target===selected)
    const returning = step && (target === 'response' || source === 'response')
    const color = returning ? 'var(--purple)' : active || step ? 'var(--accent)' : 'var(--faint)'
    return {id:source+'-'+target,type:'connection',source,target,sourceHandle:'source'+outgoing,targetHandle:'target'+incoming,
      animated:animate && (!step || playing) && (!selected || active), style:{stroke:color,strokeWidth:active ? 2.6:1.8,opacity:active || !selected ? 1:.69},
      markerEnd:{type:MarkerType.ArrowClosed,color,width:16,height:16},
      data:{progress:active && animate && progress ? progress : null} }
  }),[items, links, selected, step, animate, progress, playing])
  return <div ref={box} className={'canvas '+(expanded ? 'enlarged':'')}>
    <ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} nodeTypes={nodeTypes} edgeTypes={edgeTypes}
      onNodeClick={(_,n)=>n.type === 'card' && choose(n.id)} onEdgeClick={(_,e)=>choose(e.target)}
      onPaneClick={()=>!step && choose(null)} onNodeDoubleClick={(_,n)=>n.type==='card' && choose(n.id)}
      nodesConnectable={false} deleteKeyCode={null} minZoom={0.18} maxZoom={2.2} fitView fitViewOptions={fit}
      colorMode={prefs.theme} zoomOnDoubleClick={false} elevateNodesOnSelect>
      <Background gap={19} size={1.25} color="var(--line)"/>
      <Controls showInteractive={false} fitViewOptions={fit}/>
    </ReactFlow>
    <IconButton className="enlarge" icon={expanded ? Minimize2:Maximize2} label={expanded ? 'Restore diagram':'Expand diagram'} onClick={()=>setExpanded(!expanded)}/>
  </div>
}

export function Graph(props) {
  const {items,selected,choose,step} = props
  const options = items.map((n,i)=>({value:n.id, label:(step ? (i+1)+'. ' : '')+n.title+' · '+n.type}))
  if (!step) options.unshift({value:'',label:'Select a node'})
  return <>
    <ReactFlowProvider><Canvas {...props}/></ReactFlowProvider>
    <div className="mobile-node-picker">
      <Select label="Inspect diagram node" value={selected || ''} options={options} onChange={id=>choose(id || null)}/>
    </div>
  </>
}

export function Details({item, items, links, choose, close, children}) {
  return <aside className="graph-details">
    <header><h2>{item ? links ? 'Node details' : 'Stage details':'Diagram guide'}</h2>{close && item && <IconButton icon={X} label="Clear selection" onClick={close}/>}</header>
    {item ? <motion.div key={item.id} {...transition}>
      <Tile icon={item.icon} color={item.color}/>
      <h2>{item.title}</h2><Badge color={item.color}>{item.type}</Badge>
      <p>{item.info}</p>
      {item.fields && <dl>{Object.entries(item.fields).map(([label,value]) =>
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
      {item.file && <><h3>Source reference</h3><Link className="reference" to={codeURL(item.file,item.line)}>{filePath(item.file)} · L{item.line}<ArrowUpRight/></Link></>}
      {children}
      {links && <><h3>Connected nodes</h3>
        {items.filter(n=>links.some(([a,b])=>a===item.id && b===n.id || a===n.id && b===item.id)).map(n => <button className="neighbor" key={n.id} onClick={()=>choose(n.id)}><n.icon className={n.color}/>{n.title}</button>)}
        {!links.some(e=>e.includes(item.id)) && <small>No visible connections</small>}
      </>}
    </motion.div> : <div>
      <p>Select a node to inspect it and highlight its connections. Drag nodes to rearrange the diagram, or use the controls to zoom and fit.</p>
      {items.map(n=><button className="neighbor" key={n.id} onClick={()=>choose(n.id)}><n.icon className={n.color}/>{n.title}</button>)}
    </div>}
  </aside>
}
