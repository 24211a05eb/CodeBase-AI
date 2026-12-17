import { PageTitle, RepoSelect } from '../components/common/UI'
import Playback from '../components/visualizations/Playback'
import { functions, functionLinks } from '../data/mock/graphs'

export default function FunctionFlow() {
  return <div className="page graph-page">
    <PageTitle title="Function Flow" description="See which function calls the next one when someone signs in."><RepoSelect/></PageTitle>
    <Playback items={functions} links={functionLinks} label="Login demo"/>
  </div>
}
