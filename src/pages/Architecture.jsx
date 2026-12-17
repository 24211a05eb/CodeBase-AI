import { useState } from 'react'
import { Card, PageTitle, RepoSelect } from '../components/common/UI'
import { Graph } from '../components/visualizations/Graph'
import { architecture as items, architectureEdges as links } from '../data/mock/graphs'

export default function Architecture() {
  const [id,setId] = useState('api')
  return <div className="page graph-page">
    <PageTitle title="Architecture Explorer" description="See how the sample app connects the browser, server and database."><RepoSelect/></PageTitle>
    <Card className="graph-workspace">
      <Graph items={items} links={links} selected={id} choose={setId}
        guide="Each box is part of the sample app. Follow the arrows to see how the parts work together. Inferred links are suggestions from the diagram."/>
    </Card>
  </div>
}
