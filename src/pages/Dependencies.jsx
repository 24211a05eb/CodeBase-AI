import { useMemo, useState } from 'react'
import { Card, PageTitle, RepoSelect, SearchBar, Select, Empty, Button } from '../components/common/UI'
import { Graph, Details } from '../components/visualizations/Graph'
import { dependencies, dependencyLinks } from '../data/mock/dependencies'

export default function Dependencies() {
  const [type,setType] = useState('All nodes')
  const [scope,setScope] = useState('All layers')
  const [query,setQuery] = useState('')
  const [id,setId] = useState('api.js')
  const {items,links} = useMemo(()=>{
    const pool = dependencies.filter(n=>scope==='All layers' || (scope==='Backend')===n.file.endsWith('.java')).filter(n=>type === 'All nodes' || type === n.type)
    const hits = pool.filter(n=>n.title.toLowerCase().includes(query.toLowerCase().trim()))
    const edges = dependencyLinks.filter(([s,t])=>hits.some(n=>n.id===s || n.id===t))
    const items = pool.filter(n=>hits.includes(n) || edges.some(e=>e.includes(n.id)))
    return {items,links:edges.filter(e=>e.every(k=>items.some(n=>n.id===k)))}
  },[type,query,scope])
  const item = items.find(n=>n.id===id)
  function search(value) {
    setQuery(value)
    setId(dependencies.find(n=>(type==='All nodes'||n.type===type) && n.title.toLowerCase().includes(value.trim().toLowerCase()))?.id)
  }
  return <div className="page graph-page">
    <PageTitle title="Dependency Graph" description="Search sample files and functions to see their immediate connections."><RepoSelect/></PageTitle>
    <div className="graph-tools">
      <SearchBar placeholder="Find a file or function…" value={query} onChange={search}/>
      <Select label="Node type" options={['All nodes','File','Function']} value={type} onChange={v=>{setType(v);setId(null)}}/>
      <Select label="Application layer" options={['All layers','Frontend','Backend']} value={scope} onChange={v=>{setScope(v);setId(null)}}/>
      <small>{items.length} nodes · {links.length} connections</small>
    </div>
    {items.length ? <Card className="graph-workspace">
      <Graph items={items} links={links} selected={item?.id} choose={setId}/>
      <Details items={items} links={links} item={item} choose={setId} close={()=>setId(null)}/>
    </Card> : <Card><Empty title="No matching nodes"><Button onClick={()=>{setScope('All layers');setType('All nodes');setQuery('');setId(null)}}>Clear filters</Button></Empty></Card>}
  </div>
}
