import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, FileCode2, Plus, Upload, Network, Workflow, Sparkles, ArrowLeftRight } from 'lucide-react'
import { Card, Button, Modal, Tile } from '../components/common/UI'
import Stats from '../components/dashboard/Stats'
import StackArt from '../components/dashboard/StackArt'
import { RepoRow } from '../components/repository/Repository'
import { activity } from '../data/mock/repositories'
import { files } from '../data/mock/files'
import { useWorkspace } from '../hooks/workspace'
import '../styles/dashboard.css'

const shortcuts = [
  [Network, 'Architecture Explorer','/architecture','blue'],
  [Workflow, 'Function Flow','/function-flow','orange'],
  [ArrowLeftRight, 'Frontend–Backend Mapping','/mapping','mint'],
  [Sparkles, 'AI Assistant','/assistant','purple'],
]

function Activity({ all }) {
  const { setRepoId, imports } = useWorkspace()
  const events = [...imports.map(r => ({title:'Demo repository added', detail:r.name, time:r.time, color:'mint', icon:Plus, to:'/repositories/'+r.id})), ...activity]
  return <div className="activity">
    {events.slice(0, all ? undefined : 4).map(({ title, detail, icon, color, time, to, repo }) =>
      <Link to={to} key={to} onClick={() => repo && setRepoId(repo)}>
        <Tile icon={icon} color={color}/>
        <div className="min-w-0 flex-1"><strong>{title}</strong><small className="truncate">{detail}</small></div>
        <small>{time}</small>
      </Link>)}
  </div>
}

function Overview() {
  const { repos } = useWorkspace()
  const done = repos.filter(r => !r.demo && r.status === 'Analysed').length
  const demos = repos.filter(r => r.demo).length
  return <Card title="Project status">
    <div className="overview">
      <div className="ring" style={{'--done':(done/repos.length*100) + '%','--current':((repos.length-demos)/repos.length*100)+'%'}}><strong>{repos.length}<small>Repositories</small></strong></div>
      <div className="grid gap-4">
        <span><i className="success"/>Analysed <strong>{done}</strong></span>
        <span><i className="warning"/>Needs update <strong>{repos.length - done - demos}</strong></span>
        {demos>0 && <span><i className="purple"/>Demo <strong>{demos}</strong></span>}
      </div>
    </div>
    <p className="chart-note status-note">The ring groups sample projects by status. A project marked “Needs update” has an older analysis.</p>
  </Card>
}

export default function Dashboard() {
  const { repos, recent } = useWorkspace()
  const [all, setAll] = useState(false)
  const navigate = useNavigate()
  return <div className="page dashboard">
    <section className="welcome">
      <div className="relative z-1">
        <h1>Understand your codebase<span>.</span></h1>
        <p>Explore sample projects, follow a function call or see how a login works step by step.</p>
        <div className="flex gap-3 flex-wrap">
          <Button icon={Plus} kind="primary" onClick={() => navigate('/import')}>Import Repository</Button>
          <Button icon={Upload} onClick={() => navigate('/import?tab=zip')}>Upload ZIP</Button>
        </div>
      </div>
      <StackArt/>
    </section>
    <Stats/>
    <div className="dashboard-grid">
      <Card title="Recent Repositories" action={<Link className="accent-link" to="/repositories">View all <ArrowRight/></Link>}>
        <div className="repo-list">{repos.slice(0,4).map(r => <RepoRow key={r.id} repo={r}/>)}</div>
      </Card>
      <Card title="Recent Activity" action={<button className="accent-link" onClick={() => setAll(true)}>View all <ArrowRight/></button>}>
        <Activity/>
      </Card>
    </div>
    <Card className="quick" title="Quick Access" action={<Link className="accent-link" to="/assistant?mode=visual&sample=3">Visual Explain <ArrowRight/></Link>}>
      <div>{shortcuts.map(([icon,title,to,color]) => <Link key={to} to={to}><Tile icon={icon} color={color}/>{title}<ArrowUpRight/></Link>)}</div>
    </Card>
    <div className="dashboard-grid">
      <Card title="Recently Explored Files" action={<Link to="/code-explorer" className="accent-link">Explorer <ArrowRight/></Link>}>
        {recent.map(name => <Link key={name} className="recent-file" to={'/code-explorer?file='+name}>
          <FileCode2 className="blue"/>{name}<small className="truncate">{files.find(f => f.name === name)?.folder}</small><ArrowUpRight/>
        </Link>)}
      </Card>
      <Overview/>
    </div>
    {all && <Modal title="Recent Activity" close={() => setAll(false)}><Activity all/></Modal>}
  </div>
}
