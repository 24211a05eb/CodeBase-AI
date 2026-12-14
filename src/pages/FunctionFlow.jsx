import { PageTitle, RepoSelect } from '../components/common/UI'
import Playback from '../components/visualizations/Playback'
import { functions } from '../data/mock/graphs'

export default function FunctionFlow() {
  return <div className="page graph-page">
    <PageTitle title="Function Flow" description="Trace a sample login from a React component to the database."><RepoSelect/></PageTitle>
    <Playback items={functions} label="Login demo"/>
  </div>
}
