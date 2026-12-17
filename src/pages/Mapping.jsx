import { useMemo, useState } from 'react'
import { CircleAlert, CircleCheck } from 'lucide-react'
import { PageTitle, Tabs } from '../components/common/UI'
import Playback from '../components/visualizations/Playback'
import { lanes, loginMapping, mappingLinks } from '../data/mock/mapping'

const scenarios = [
  {id:'success',label:'Successful login',icon:CircleCheck},
  {id:'failure',label:'Failed login',icon:CircleAlert},
]
export default function Mapping() {
  const [scenario,setScenario] = useState('success')
  const items = useMemo(()=>loginMapping(scenario==='failure'),[scenario])
  const links = useMemo(()=>mappingLinks(scenario==='failure'),[scenario])
  return <div className="page graph-page">
    <PageTitle title="Frontend–Backend Mapping" description="Follow a sample login request to the server and see what the browser gets back.">
      <Tabs label="Scenario" value={scenario} onChange={setScenario} options={scenarios}/>
    </PageTitle>
    <Playback key={scenario} items={items} links={links} lanes={lanes} label="Login demo"/>
  </div>
}
