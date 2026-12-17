import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useTransform } from 'motion/react'
import { ReactFlow, Background, Controls, Handle, Position, BaseEdge, getSmoothStepPath, MarkerType, useNodesState, useReactFlow, ReactFlowProvider } from '@xyflow/react'
import { ArrowUpRight, Focus, Maximize2, Minimize2, X } from 'lucide-react'
import '@xyflow/react/dist/style.css'
import '../../styles/graphs.css'
import { useWorkspace } from '../../hooks/workspace'
import { Tile, IconButton, Badge, Select, transition } from '../common/UI'
import { codeURL, getFile } from '../../data/mock/files'

const isDependency = node => node.type === 'File' || node.type === 'Function'

function NodeCard({ data }) {
  const { title, type, icon, color, active, faded, index, step } = data
  return <div data-type={type} data-indirect={data.distance>1 || undefined} className={`graph-node ${color} ${active?'chosen':''} ${faded?'faded':''}`}>
    {Object.values(Position).flatMap(pos => ['source','target'].map(t =>
      <Handle key={t+pos} type={t} isConnectable={false} position={pos} id={t+pos}/>))}
    {isDependency(data) && [Position.Top,Position.Bottom].flatMap(pos => ['source','target'].map(t =>
      <Handle key={t+pos+'-offset'} type={t} isConnectable={false} position={pos} id={t+pos+'-offset'}
        style={{left:t==='source' ? '74%' : '26%', opacity:0}}/>))}
    <Tile icon={icon} color={color}/>
    <div><small>{type}</small><strong className={title.length > 17 ? 'long-name' : undefined}>{title}</strong></div>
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
const fit = {padding:0.12, maxZoom:1.2, duration:0}
const sides = {l:Position.Left, r:Position.Right, t:Position.Top, b:Position.Bottom}

function Canvas({ items, links, selected, choose, step, progress, playing, lanes=blank }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const { fitView } = useReactFlow()
  const { prefs } = useWorkspace()
  const animate = !useReducedMotion() && prefs.motion
  const box = useRef()

  const layout = items.map(n=>n.id+n.x+','+n.y).join('|')
  const [expanded,setExpanded] = useState(false)
  const [follow,setFollow] = useState(false)
  const focusId = follow && selected
  const view = useRef(fit)
  function showAll() {
    setFollow(false)
    fitView(fit)
  }
  function activateNode(event) {
    if (event.key !== 'Enter' && event.key !== ' ') return
    const { nodeId, edgeTarget } = event.target.dataset
    if (!nodeId && !edgeTarget) return
    event.preventDefault()
    event.stopPropagation()
    choose(nodeId || edgeTarget)
  }
  useEffect(() => {
    setNodes([])
  },[layout,setNodes])
  useEffect(() => {
    const contacts = links.filter(e=>e.includes(selected)).flat()
    setNodes(old => [
      ...lanes.map(l => ({id:l.id, type:'lane',position:{x:l.x,y:-74}, selectable:false, draggable:false, focusable:false, data:l,zIndex:-2})),
      ...items.map((n,i) => ({
        id:n.id, type:'card', ariaLabel:n.title, ariaRole:'button', selected:n.id===selected,
        domAttributes:{'data-node-id':n.id, 'aria-pressed':n.id===selected},
        position:old.find(p=>p.id===n.id)?.position || {x:n.x,y:n.y},
        data:{ ...n, index:i, step, active:n.id===selected, faded:!step && selected && !contacts.includes(n.id) && selected!==n.id && !n.distance },
      })),
    ])
  },[items, links, selected, step, lanes, setNodes])
  useEffect(() => {
    if (!selected && follow) {
      setFollow(false)
      fitView(fit)
    }
  },[selected,follow,fitView])
  useEffect(() => {
    // User pan or zoom should leave follow mode without resetting their viewport.
    view.current = focusId ? {
      ...fit, nodes:[{id:focusId}], padding:.2, maxZoom:1.35, duration:animate ? 240 : 0,
    } : fit
    if (!focusId) return
    const frame = requestAnimationFrame(()=>fitView(view.current))
    return ()=>cancelAnimationFrame(frame)
  },[focusId,fitView,animate])
  useEffect(() => {
    let timer
    const resize = () => {
      clearTimeout(timer)
      timer = setTimeout(()=>fitView(view.current),60)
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
    // Fan diagonal dependencies in from above or below instead of hiding the
    // horizontal link behind a second arrow on the same handle.
    const diagonal = !step && isDependency(a) && isDependency(b) && a.x!==b.x && a.y!==b.y
    const port = diagonal ? '-offset' : ''
    const horizontal = a.x!==b.x && !diagonal
    const outgoing = sides[from] || (horizontal ? (a.x < b.x ? Position.Right:Position.Left) : (a.y < b.y ? Position.Bottom:Position.Top))
    const incoming = sides[to] || (horizontal ? (a.x < b.x ? Position.Left:Position.Right) : (a.y < b.y ? Position.Top:Position.Bottom))
    const active = source===selected || (!step && target===selected)
    const returning = step && (target === 'response' || source === 'response')
    const indirect = target.startsWith('indirect') || (!active && (a.distance>1 || b.distance>1) && a.distance!=null && b.distance!=null)
    const failed = returning && (a.color==='red' || b.color==='red')
    const color = failed ? 'var(--red)' : returning ? 'var(--selected)' : indirect ? 'var(--blue)' :
      active || step ? 'var(--accent)' : 'var(--edge)'
    const dashed = returning || indirect
    return {id:source+'-'+target,type:'connection',source,target,sourceHandle:'source'+outgoing+port,targetHandle:'target'+incoming+port,
      ariaLabel:a.title+' to '+b.title+(indirect ? ' · indirect' : ''), domAttributes:{'data-edge-target':target},
      animated:animate && (!step || playing) && (!selected || active),
      style:{stroke:color,strokeWidth:active ? 3 : 2.1,strokeDasharray:dashed ? '6 5' : step && active && playing ? '18 3' : undefined},
      markerEnd:{type:MarkerType.ArrowClosed,color,width:15,height:15},
      data:{progress:active && animate && progress ? progress : null} }
  }),[items, links, selected, step, animate, progress, playing])
  return <div ref={box} onKeyDownCapture={activateNode} className={'canvas '+(expanded ? 'enlarged':'')}>
    <ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} nodeTypes={nodeTypes} edgeTypes={edgeTypes}
      onMoveStart={event=>{ if (event) setFollow(false) }}
      onNodeClick={(_,n)=>n.type === 'card' && choose(n.id)} onEdgeClick={(_,e)=>choose(e.target)}
      onPaneClick={()=>!step && choose(null)} onNodeDoubleClick={(_,n)=>n.type==='card' && choose(n.id)}
      nodesConnectable={false} deleteKeyCode={null} minZoom={0.18} maxZoom={2.2} fitView fitViewOptions={fit}
      colorMode={prefs.theme} zoomOnDoubleClick={false} elevateNodesOnSelect>
      <Background gap={19} size={1.25} color="var(--line)"/>
      <Controls showInteractive={false} fitViewOptions={fit} onFitView={showAll}
        onZoomIn={()=>setFollow(false)} onZoomOut={()=>setFollow(false)}/>
    </ReactFlow>
    <div className="canvas-actions">
      <button type="button" className="focus-node" disabled={!selected} aria-pressed={follow}
        title={follow ? 'Show the full diagram' : 'Zoom to the selected node and follow changes'}
        onClick={()=>follow ? showAll() : setFollow(true)}>
        <Focus/>{follow ? 'Show all' : 'Focus'}
      </button>
      <IconButton className="enlarge" icon={expanded ? Minimize2:Maximize2} label={expanded ? 'Restore diagram':'Expand diagram'} onClick={()=>setExpanded(!expanded)}/>
    </div>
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
  const details = useRef()
  useEffect(()=>{ details.current.scrollTop = 0 },[item?.id])
  return <aside ref={details} className="graph-details">
    <header><h2>{item ? links ? 'Node details' : 'Stage details':'Diagram guide'}</h2>{close && item && <IconButton icon={X} label="Clear selection" onClick={close}/>}</header>
    {item ? <motion.div key={item.id} {...transition}>
      <Tile icon={item.icon} color={item.color}/>
      <h2>{item.title}</h2><Badge color={item.color}>{item.type}</Badge>
      <p>{item.info}</p>
      {item.fields && <dl>{Object.entries(item.fields).map(([label,value]) =>
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
      {item.file && <><h3>Source reference</h3><Link className="reference" to={codeURL(item.file,item.line)}><span>{getFile(item.file).folder}/<wbr/>{item.file} <b>L{item.line}</b></span><ArrowUpRight/></Link></>}
      {links && <><h3>{item.distance===0 ? 'Direct connections' : 'Connected nodes'}</h3>
        {items.filter(n=>links.some(([a,b])=>a===item.id && b===n.id || a===n.id && b===item.id)).map(n => <button className="neighbor" key={n.id} onClick={()=>choose(n.id)}><n.icon className={n.color}/><span>{n.title}
          <small>{links.some(([a,b])=>a===item.id && b===n.id) ? 'Outgoing →' : '← Incoming'}</small>
        </span></button>)}
        {!links.some(e=>e.includes(item.id)) && <small>No visible connections</small>}
      </>}
      {children}
    </motion.div> : <div>
      <p>Select a node to inspect it and highlight its connections. Drag nodes to rearrange the diagram, or use the controls to zoom and fit.</p>
      {items.map(n=><button className="neighbor" key={n.id} onClick={()=>choose(n.id)}><n.icon className={n.color}/>{n.title}</button>)}
    </div>}
  </aside>
}
