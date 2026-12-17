import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useTransform } from 'motion/react'
import { ReactFlow, EdgeLabelRenderer, useStore, Background, Controls, Handle, Position, BaseEdge, getSmoothStepPath, MarkerType, useNodesState, useReactFlow, ReactFlowProvider } from '@xyflow/react'
import { ArrowUpRight, ArrowRight, Focus, Info, Maximize2, Minimize2, X } from 'lucide-react'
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
    {(isDependency(data) || data.impact) && [Position.Top,Position.Bottom].flatMap(pos => ['source','target'].map(t =>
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
  return <motion.circle r="4.5" stroke="var(--panel)" strokeWidth={2} fill={color}
    style={{offsetPath:'path("'+path+'")',offsetDistance:distance}}/>
}

function Connection({id,data,markerEnd,style,...props}) {
  const [path,x,y] = getSmoothStepPath({...props, borderRadius:15})
  // Compensate for zoom within the space reserved between cards.
  const scale = useStore(state=>Math.max(.78,Math.min(1.38,1/state.transform[2])))
  const {link,active,open,inspect,description} = data
  const shift = props.sourceY===props.targetY ? Math.sign(props.sourceX-props.targetX)*6 : 0
  return <>
    <BaseEdge id={id} path={path} style={style} markerEnd={markerEnd} interactionWidth={26}/>
    {data.progress && <Traveller path={path} progress={data.progress} color={style.stroke}/>}
    <EdgeLabelRenderer>
      <button type="button" className="edge-label nodrag nopan" tabIndex={-1}
        style={{transform:'translate(-50%,-50%) translate('+(x+shift)+'px,'+y+'px) scale('+scale+')'}}
        title={link.method ? description+' · '+link.method : description} aria-label={description} aria-pressed={open} data-active={active}
        onClick={()=>inspect(link)}>
        {link.label}{link.inferred && <small>inferred</small>}
      </button>
    </EdgeLabelRenderer>
  </>
}

const nodeTypes = { card:NodeCard, lane:Lane }
const edgeTypes = { connection:Connection }
const blank = []
function ZoomLevel() {
  const zoom = useStore(state=>Math.round(state.transform[2]*100))
  return <small className="zoom-readout" title="Current zoom">{zoom}%</small>
}

const fit = {padding:'20px', maxZoom:1.12, duration:0}

function Canvas({ items, links, selected, choose, step, progress, playing, lanes=blank, inspected, inspect }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const { fitView, getNode, getNodes, getNodesBounds, getViewport, setViewport } = useReactFlow()
  const { prefs, motionEnabled:animate } = useWorkspace()
  const box = useRef()

  const layout = items.map(n=>n.id+n.x+','+n.y).join('|')
  const [expanded,setExpanded] = useState(false)
  const [follow,setFollow] = useState(false)
  const focusId = follow && selected
  const view = useRef(fit)
  const anchor = useRef()
  anchor.current = selected || items[0]?.id
  function showAll() {
    setFollow(false)
    fitView(fit)
  }
  function activateNode(event) {
    if (event.key !== 'Enter' && event.key !== ' ') return
    const { nodeId, edgeId } = event.target.dataset
    if (!nodeId && !edgeId) return
    event.preventDefault()
    event.stopPropagation()
    if (nodeId) choose(nodeId)
    else inspect(links.find(link=>link.id===edgeId))
  }
  useEffect(() => {
    setNodes([])
  },[layout,setNodes])
  useEffect(() => {
    const contacts = links.filter(e=>e.source===selected || e.target===selected).flatMap(e=>[e.source,e.target])
    const endpoints = inspected && [inspected.source,inspected.target]
    setNodes(old => [
      ...lanes.map(l => ({id:l.id, type:'lane',position:{x:l.x,y:-74}, selectable:false, draggable:false, focusable:false, data:l,zIndex:-2})),
      ...items.map((n,i) => ({
        id:n.id, type:'card', ariaLabel:n.title, ariaRole:'button', selected:n.id===selected,
        domAttributes:{'data-node-id':n.id, 'aria-pressed':n.id===selected},
        position:old.find(p=>p.id===n.id)?.position || {x:n.x,y:n.y},
        data:{ ...n, index:i, step, active:endpoints ? endpoints.includes(n.id) : n.id===selected,
          faded:endpoints ? !endpoints.includes(n.id) : !step && selected && !contacts.includes(n.id) && selected!==n.id && !n.distance },
      })),
    ])
  },[items, links, selected, step, lanes, setNodes, inspected])
  useEffect(() => {
    if (!selected && follow) {
      setFollow(false)
      fitView(fit)
    }
  },[selected,follow,fitView])
  useEffect(() => {
    // User pan or zoom should leave follow mode without resetting their viewport.
    view.current = focusId ? {
      ...fit, nodes:[{id:focusId}], padding:.2, maxZoom:1.18, duration:animate ? 200 : 0,
    } : fit
    if (!focusId) return
    const frame = requestAnimationFrame(()=>fitView(view.current))
    return ()=>cancelAnimationFrame(frame)
  },[focusId,fitView,animate])
  useEffect(() => {
    let timer
    const resize = () => {
      clearTimeout(timer)
      timer = setTimeout(()=>{
        const {clientWidth:w,clientHeight:h} = box.current
        const current = getNode(anchor.current)
        if (view.current!==fit || w>=630 || !current) {
          fitView(view.current)
          return
        }
        // Start with readable text on phones. Keep the selected card visible
        // without leaving a large empty margin along the outside of the graph.
        const zoom = Math.max(.68,Math.min(.78,(h-20)/442))
        const bounds = getNodesBounds(getNodes())
        function position(size,center,start,span,inset) {
          if (size>=span*zoom+2*inset) return (size-span*zoom)/2-start*zoom
          return Math.min(inset-start*zoom,Math.max(size-inset-(start+span)*zoom,size/2-center*zoom))
        }
        const card = getNodesBounds([current])
        const x = position(w,card.x+card.width/2,bounds.x,bounds.width,16)
        const y = position(h,card.y+card.height/2,bounds.y,bounds.height,20)
        setViewport({x,y,zoom})
      },60)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(box.current)
    resize()
    return ()=>{ clearTimeout(timer); observer.disconnect() }
  },[fitView,layout,getNodes,getNode,getNodesBounds,setViewport])
  const previousSelection = useRef(selected)
  // Step controls and the mobile picker can select a box outside the viewport.
  // Shift only enough to reveal it, preserving the user's zoom and pan.
  useEffect(()=>{
    if (previousSelection.current===selected) return
    previousSelection.current = selected
    if (follow || !selected || box.current.clientWidth>=630) return
    const card = getNode(selected)
    if (!card) return
    const {x,y,zoom} = getViewport()
    const bounds = getNodesBounds([card])
    const reveal = (offset, start, span, size) => {
      const first = offset+start*zoom
      const last = first+span*zoom
      if (span*zoom>size-32) return offset
      if (first<16) return offset+16-first
      if (last>size-16) return offset+size-16-last
      return offset
    }
    const left = reveal(x,bounds.x,bounds.width,box.current.clientWidth)
    const top = reveal(y,bounds.y,bounds.height,box.current.clientHeight)
    if (left!==x || top!==y) {
      setViewport({x:left,y:top,zoom},{duration:animate ? 180 : 0})
    }
  },[selected,animate,follow,getNode,getNodesBounds,getViewport,setViewport])
  useEffect(() => {
    if (!expanded || inspected) return
    const escape = e => e.key === 'Escape' && setExpanded(false)
    window.addEventListener('keydown',escape)
    return () => window.removeEventListener('keydown',escape)
  },[expanded,inspected])
  const edges = useMemo(()=>links.map(link=>{
    const {source,target} = link
    const a = items.find(n=>n.id===source), b = items.find(n=>n.id===target)
    // Fan diagonal dependencies in from above or below instead of hiding the
    // horizontal link behind a second arrow on the same handle.
    const diagonal = !step && (isDependency(a) && isDependency(b) || link.offset) && a.x!==b.x && a.y!==b.y
    const port = diagonal ? '-offset' : ''
    const horizontal = a.x!==b.x && !diagonal
    const outgoing = horizontal ? (a.x < b.x ? Position.Right:Position.Left) : (a.y < b.y ? Position.Bottom:Position.Top)
    const incoming = horizontal ? (a.x < b.x ? Position.Left:Position.Right) : (a.y < b.y ? Position.Top:Position.Bottom)
    const open = inspected===link
    const active = inspected ? open : source===selected || (!step && target===selected)
    const returning = step && (target==='response' || source==='response')
    const indirect = a.distance!=null && b.distance!=null && (a.distance>1 || b.distance>1)
    const failed = returning && (a.color==='red' || b.color==='red')
    const color = open ? 'var(--selected)' : failed ? 'var(--red)' : returning ? 'var(--selected)' :
      indirect || link.inferred ? 'var(--blue)' : active ? 'var(--accent)' : 'var(--edge)'
    const description = a.title+' → '+b.title+' · '+link.label+(link.inferred ? ' (inferred)' : '')
    return {id:link.id,type:'connection',source,target,sourceHandle:'source'+outgoing+port,targetHandle:'target'+incoming+port,
      ariaLabel:description, ariaRole:'button', domAttributes:{'data-edge-id':link.id,'aria-pressed':open},
      style:{stroke:color,strokeWidth:active ? 2.8 : 2,strokeDasharray:returning || indirect || link.inferred ? '6 5' : undefined},
      markerEnd:{type:MarkerType.ArrowClosed,color,width:14,height:14},
      data:{link,active,open,description,inspect,progress:active && animate && playing ? progress : null} }
  }),[items, links, selected, step, animate, progress, playing, inspected, inspect])
  return <div onKeyDownCapture={activateNode} className={'canvas '+(expanded ? 'enlarged':'')}>
    <div className="canvas-toolbar">
      <Controls showInteractive={false} fitViewOptions={fit} onFitView={showAll}
        onZoomIn={()=>setFollow(false)} onZoomOut={()=>setFollow(false)}/>
      <ZoomLevel/>
      <div className="canvas-actions">
        <button type="button" className="focus-node" disabled={!selected} aria-pressed={follow}
          title={follow ? 'Show the full diagram' : 'Zoom in and follow the selected box'}
          onClick={()=>follow ? showAll() : setFollow(true)}>
          <Focus/>{follow ? 'Show all' : 'Focus'}
        </button>
        <IconButton className="enlarge" icon={expanded ? Minimize2:Maximize2} label={expanded ? 'Restore diagram':'Expand diagram'} onClick={()=>setExpanded(!expanded)}/>
      </div>
    </div>
    <div className="flow-view" ref={box}>
      <ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} nodeTypes={nodeTypes} edgeTypes={edgeTypes}
        onMoveStart={event=>{ if (event) setFollow(false) }}
        onNodeClick={(_,n)=>n.type === 'card' && choose(n.id)} onEdgeClick={(_,e)=>inspect(e.data.link)}
        onPaneClick={()=>inspected ? inspect(null) : !step && choose(null)} onNodeDoubleClick={(_,n)=>n.type==='card' && choose(n.id)}
        nodesConnectable={false} deleteKeyCode={null} minZoom={0.18} maxZoom={2.2} fitView fitViewOptions={fit}
        colorMode={prefs.theme} zoomOnDoubleClick={false} elevateNodesOnSelect>
        <Background gap={20} size={1.25} color="var(--line)"/>
      </ReactFlow>
    </div>
  </div>
}

function ConnectionDetails({link,items,choose,close}) {
  const panel = useRef()
  useEffect(()=>{
    const el = panel.current
    el.scrollTop = 0
    if (el.getBoundingClientRect().top > window.innerHeight - 130) el.scrollIntoView({block:'nearest'})
  },[link])
  const from = items.find(n=>n.id===link.source)
  const to = items.find(n=>n.id===link.target)
  return <aside ref={panel} className="graph-details connection-details" aria-label="Connection details">
    <header><h2>Connection details</h2><IconButton icon={X} label="Close connection details" onClick={close}/></header>
    <motion.div key={link.id} {...transition} aria-live="polite">
      <div className="connection-route">
        <button onClick={()=>choose(from.id)}><small>From</small>{from.title}</button>
        <ArrowRight/>
        <button onClick={()=>choose(to.id)}><small>To</small>{to.title}</button>
      </div>
      <Badge color={link.inferred ? 'blue':'purple'}>{link.label}{link.inferred && ' · inferred'}</Badge>
      <p>{link.explanation}</p>
      {link.method && <dl><div><dt>Related code or API</dt><dd>{link.method}</dd></div></dl>}
      {link.refs.length>0 && <>
        <h3>Sample source</h3>
        {link.refs.map(([file,line])=><Link key={file+line} className="reference" to={codeURL(file,line)}>
          <span>{file} <b>· L{line}</b></span><ArrowUpRight/>
        </Link>)}
      </>}
    </motion.div>
  </aside>
}

export function Graph({guide,children,...props}) {
  const {items,links,selected,choose,step,pause,playing} = props
  const [link,setLink] = useState(null)
  const inspected = !playing && links.includes(link) ? link : null
  const item = items.find(n=>n.id===selected)
  const options = items.map((n,i)=>({value:n.id, label:(step ? (i+1)+'. ' : '')+n.title+' · '+n.type}))
  if (!step) options.unshift({value:'',label:'Choose a box'})
  useEffect(()=>{setLink(null)},[selected,links])
  useEffect(()=>{if (playing) setLink(null)},[playing])
  useEffect(()=>{
    if (!inspected) return
    const escape = event=>{ if (event.key==='Escape') setLink(null) }
    window.addEventListener('keydown',escape)
    return ()=>window.removeEventListener('keydown',escape)
  },[inspected])

  const inspect = useCallback(next=>{
    if (next) pause?.()
    setLink(next)
  },[pause])
  function selectNode(id) {
    setLink(null)
    choose(id)
  }

  return <>
    <figure className="graph-area">
      <ReactFlowProvider><Canvas {...props} choose={selectNode} inspected={inspected} inspect={inspect}/></ReactFlowProvider>
      <figcaption><Info/><span>{guide} {links.length>0 && <strong>Select a line for details.</strong>}</span></figcaption>
      <div className="mobile-node-picker">
        <Select label="Inspect diagram node" value={selected || ''} options={options} onChange={id=>selectNode(id || null)}/>
        {links.length>0 && <Select label="Inspect a connection" value={inspected?.id || ''}
          options={[{value:'',label:'Choose a connection'},...links.map(e=>({value:e.id,
            label:items.find(n=>n.id===e.source).title+' → '+items.find(n=>n.id===e.target).title+' · '+e.label+(e.inferred ? ' (inferred)' : '')}))]}
          onChange={id=>inspect(links.find(e=>e.id===id) || null)}/>}
      </div>
    </figure>
    {inspected
      ? <ConnectionDetails link={inspected} items={items} choose={selectNode} close={()=>setLink(null)}/>
      : <Details item={item} items={items} links={step ? null : links} choose={choose}
          close={step ? null : ()=>choose(null)}>{children}</Details>}
  </>
}

function Details({item, items, links, choose, close, children}) {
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
        {items.filter(n=>links.some(({source,target})=>source===item.id && target===n.id || source===n.id && target===item.id)).map(n => <button className="neighbor" key={n.id} onClick={()=>choose(n.id)}><n.icon className={n.color}/><span>{n.title}
          <small>{links.some(e=>e.source===item.id && e.target===n.id) ? 'Outgoing →' : '← Incoming'}</small>
        </span></button>)}
        {!links.some(e=>e.source===item.id || e.target===item.id) && <small>No visible connections</small>}
      </>}
      {children}
    </motion.div> : <div>
      <p>Select a box to see its connections. Drag boxes to move them, or drag the background to move the whole diagram.</p>
      {items.map(n=><button className="neighbor" key={n.id} onClick={()=>choose(n.id)}><n.icon className={n.color}/>{n.title}</button>)}
    </div>}
  </aside>
}
