import { useState } from 'react'
import { Card, PageTitle, RepoSelect } from '../components/common/UI'
import { Graph, Details } from '../components/visualizations/Graph'
import { architecture as items, architectureEdges as links } from '../data/mock/graphs'

export default function Architecture() {
  const [id,setId] = useState('api')
  return <div className="page graph-page">
    <PageTitle title="Architecture Explorer" description="Explore the six connected layers of the sample application."><RepoSelect/></PageTitle>
    <Card className="graph-workspace">
      <Graph items={items} links={links} selected={id} choose={setId}/>
      <Details items={items} links={links} item={items.find(n=>n.id===id)} choose={setId} close={()=>setId(null)}/>
    </Card>
  </div>
}
