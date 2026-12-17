import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ScanSearch } from 'lucide-react'
import { Badge, Button, Card, Empty, PageTitle, Select, Skeleton } from '../components/common/UI'
import { useWorkspace } from '../hooks/workspace'
import { Graph } from '../components/visualizations/Graph'
import { impactSamples, colors, roles, impactGraph } from '../data/mock/impact'
import '../styles/impact.css'

function Results({ sample }) {
  const {items,links} = useMemo(()=>impactGraph(sample),[sample])
  const [id,setId] = useState('selected')
  const files = [...new Set(sample.callers.map(c=>c[0]))]
  return <>
    <Card className="risk">
      <div className="flex gap-3 flex-wrap items-center"><h2>{sample.name}()</h2>
        <Badge color={sample.risk==='High'?'red':'warning'}>{sample.risk} impact</Badge><small>Sample estimate · Tests have not run</small>
      </div>
      <div className="risk-list">
        <div><h3>Direct callers · {sample.callers.length}</h3>{sample.callers.map(c=>c[1]+'()').join(', ')}</div>
        <div><h3>Files with callers · {files.length}</h3>{files.join(', ')}</div>
        <div className="inferred"><h3>Other files to check · {sample.affected.length}</h3>{sample.affected.join(', ')}<small>Inferred from sample links</small></div>
        <div><h3>Related tests · {sample.tests.length}</h3>{sample.tests.join(', ')}</div>
      </div>
      <p><strong>What to test</strong> · {sample.advice}</p>
    </Card>
    <div className="impact-legend">{roles.map((role,i)=><Badge key={role} color={colors[i]}>{role}</Badge>)}</div>
    <Card className="graph-workspace impact-map">
      <Graph items={items} links={links} selected={id} choose={setId}
        guide="Start at the selected function. Arrows point to callers and tests to check. Dashed links show possible effects that need review."/>
    </Card>
  </>
}

export default function Impact() {
  const {repo,repos,setRepoId} = useWorkspace()
  const [params] = useSearchParams()
  const [sample,setSample] = useState(impactSamples[0])
  const [busy,setBusy] = useState(false)
  const [result,setResult] = useState(params.has('sample'))
  const timer = useRef()
  useEffect(()=>()=>clearTimeout(timer.current),[])
  function select(s) {
    clearTimeout(timer.current)
    setSample(s)
    setBusy(false)
    setResult(false)
  }
  function analyse() {
    setBusy(true)
    timer.current = setTimeout(()=>{setResult(true);setBusy(false)},200)
  }
  return <div className="page graph-page">
    <PageTitle title="Change Impact Analysis" description="See which files and tests to check after changing a function in the sample project."/>
    <Card className="impact-form">
      <label>Repository<Select label="Repository" value={repo.id} options={repos.map(r=>({label:r.name,value:r.id}))} onChange={v=>{setRepoId(v);select(impactSamples[0])}}/></label>
      <label>File<Select label="File" value={sample.file} options={[...new Set(impactSamples.map(s=>s.file))]} onChange={v=>select(impactSamples.find(s=>s.file===v))}/></label>
      <label>Function<Select label="Function" value={sample.name} options={impactSamples.filter(s=>s.file===sample.file).map(s=>s.name)} onChange={v=>select(impactSamples.find(s=>s.name===v))}/></label>
      <Button icon={ScanSearch} kind="primary" onClick={analyse} loading={busy}>Analyse Impact</Button>
    </Card>
    {busy ? <Skeleton/> : result ? <Results sample={sample}/> :
      <Card><Empty icon={ScanSearch} title="Choose a function to explore"><p>Choose a file and function, then select Analyse Impact to see what could change.</p></Empty></Card>}
  </div>
}
