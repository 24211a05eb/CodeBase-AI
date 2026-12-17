import { useMemo, useState } from 'react'
import { Card, PageTitle, RepoSelect, SearchBar, Select, Empty, Button } from '../components/common/UI'
import { Graph } from '../components/visualizations/Graph'
import { dependencies, dependencyLinks } from '../data/mock/dependencies'

// Follow each direction separately. Sharing a neighbour alone does not
// make two components dependencies of one another.
function distances(start, links, reverse) {
  const depth = new Map([[start, 0]])
  const queue = [start]
  for (const id of queue) {
    for (const {source:from,target:to} of links) {
      const parent = reverse ? to : from
      const child = reverse ? from : to
      if (parent === id && !depth.has(child)) {
        depth.set(child,depth.get(parent)+1)
        queue.push(child)
      }
    }
  }
  return depth
}

export default function Dependencies() {
  const [type,setType] = useState('All nodes')
  const [scope,setScope] = useState('All layers')
  const [query,setQuery] = useState('')
  const [id,setId] = useState('api.js')
  const [direct,setDirect] = useState(false)
  const pool = useMemo(()=>dependencies.filter(n=>
    (scope==='All layers' || (scope==='Backend')===n.file.endsWith('.java')) &&
    (type==='All nodes' || type===n.type)),[type,scope])

  const {items,links} = useMemo(()=>{
    const matches = pool.filter(n=>n.title.toLowerCase().includes(query.trim().toLowerCase()))
    const edges = dependencyLinks.filter(({source,target})=>matches.some(n=>n.id===source || n.id===target))
    const visible = pool.filter(n=>matches.includes(n) || edges.some(e=>e.source===n.id || e.target===n.id))
    const allowed = new Set(visible.map(n=>n.id))
    const available = edges.filter(e=>allowed.has(e.source) && allowed.has(e.target))
    const downstream = distances(id,available,false)
    const upstream = distances(id,available,true)
    const items = visible.map(n=>({...n, distance:downstream.get(n.id) ?? upstream.get(n.id),
      upstream:upstream.has(n.id)})).filter(n=>!direct || !allowed.has(id) || n.distance<=1)
    const shown = new Set(items.map(n=>n.id))
    return {items,links:available.filter(e=>shown.has(e.source) && shown.has(e.target))}
  },[pool,query,id,direct])

  const item = items.find(n=>n.id===id)
  function search(value) {
    setQuery(value)
    setDirect(false)
    setId(pool.find(n=>n.title.toLowerCase().includes(value.trim().toLowerCase()))?.id)
  }
  function choose(next) {
    setId(next)
    if (!next) setDirect(false)
  }
  return <div className="page graph-page">
    <PageTitle title="Dependency Graph" description="See which files and functions depend on each other in the sample project."><RepoSelect/></PageTitle>
    <div className="graph-tools">
      <SearchBar placeholder="Find a file or function…" value={query} onChange={search}/>
      <Select label="Node type" options={['All nodes','File','Function']} value={type} onChange={v=>{setType(v);choose(null)}}/>
      <Select label="Application layer" options={['All layers','Frontend','Backend']} value={scope} onChange={v=>{setScope(v);choose(null)}}/>
      <Button className="small depth-toggle" title="Show only the selected file or function and its immediate connections" aria-pressed={direct} disabled={!item} onClick={()=>setDirect(!direct)}>Direct only</Button>
      <small>{items.length} nodes · {links.length} connections</small>
    </div>
    {items.length ? <Card className="graph-workspace">
      <Graph items={items} links={links} selected={item?.id} choose={choose}
        guide="Read each arrow from one file or function to the next. Solid lines show direct links. Dashed lines continue the path beyond the selection.">
        {items.some(n=>n.distance>1) && <>
          <h3>Indirect connections</h3>
          {items.filter(n=>n.distance>1).sort((a,b)=>a.distance-b.distance).map(n=>
            <button key={n.id} className="neighbor" onClick={()=>choose(n.id)}>
              <n.icon className={n.color}/><span>{n.title}<small>{n.upstream ? 'Leads to the selection' : 'Reached from the selection'} · {n.distance} links</small></span>
            </button>)}
        </>}
      </Graph>
    </Card> : <Card><Empty title="No matching files or functions"><p>Try a shorter name or remove a filter.</p><Button onClick={()=>{setScope('All layers');setType('All nodes');setQuery('');choose(null)}}>Clear filters</Button></Empty></Card>}
  </div>
}
