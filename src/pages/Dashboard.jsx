import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, FileCode2, Plus, Upload, ChevronDown, CodeXml, Network, Workflow, Sparkles, ArrowLeftRight } from 'lucide-react'
import { Card, Button, Modal, Tile } from '../components/common/UI'
import Stats from '../components/dashboard/Stats'
import StackArt from '../components/dashboard/StackArt'
import { RepoRow, Language } from '../components/repository/Repository'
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

function ProjectCover() {
  const {repo,repos,setRepoId} = useWorkspace()
  return <section className="project-cover" aria-label="Selected project">
    <div className="project-copy">
      <div className="project-picker">
        <h1 className="truncate">{repo.name}</h1><ChevronDown/>
        <select aria-label="Switch repository" value={repo.id} onChange={e=>setRepoId(e.target.value)}>
          {repos.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </div>
      <div className="project-meta">
        {repo.languages.map(name=><Language key={name} name={name}/>)}
        <span>{repo.demo?'Demo':'Sample project'}</span>
      </div>
      <div className="cover-actions">
        <Link to="/code-explorer"><CodeXml/>Explore code</Link>
        <Link to="/architecture"><Network/>Architecture</Link>
      </div>
    </div>
    <StackArt/>
  </section>
}

function RecentWork() {
  const {repos,recent} = useWorkspace()
  const [showFiles,setShowFiles] = useState(false)
  return <section className="work-list">
    <header className="work-tabs">
      <div role="group" aria-label="Recent work">
        <button aria-pressed={!showFiles} onClick={()=>setShowFiles(false)}>Repositories</button>
        <button aria-pressed={showFiles} onClick={()=>setShowFiles(true)}>Recent files</button>
      </div>
      <Link className="accent-link" to={showFiles?'/code-explorer':'/repositories'}>{showFiles?'Explorer':'View all'}<ArrowRight/></Link>
    </header>
    {showFiles ? recent.map(name=><Link key={name} className="recent-file" to={'/code-explorer?file='+name}>
      <FileCode2 className="blue"/>{name}<small className="truncate">{files.find(f=>f.name===name)?.folder}</small><ArrowUpRight/>
    </Link>) : <div className="repo-list">{repos.slice(0,4).map(r=><RepoRow key={r.id} repo={r}/>)}</div>}
  </section>
}

function ProjectStatus() {
  const { repos } = useWorkspace()
  const done = repos.filter(r=>!r.demo && r.status==='Analysed').length
  const demos = repos.filter(r=>r.demo).length
  const counts = [['Analysed',done,'success'],['Needs update',repos.length-done-demos,'warning'],['Demo',demos,'purple']]
  return <section className="status-summary">
    <h2>Project status</h2>
    <div aria-hidden="true">{counts.map(([label,n,color])=>n>0 && <i key={label} className={color} style={{flex:n}}/>)}</div>
    {counts.map(([label,n,color])=>n>0 && <p key={label}><i className={color}/>{label}<strong>{n}</strong></p>)}
  </section>
}

export default function Dashboard() {
  const [all,setAll] = useState(false)
  const navigate = useNavigate()
  return <div className="page dashboard">
    <div className="dash-heading">
      <h2>Workspace overview</h2>
      <div className="flex gap-2">
        <Button icon={Upload} onClick={()=>navigate('/import?tab=zip')}>Upload ZIP</Button>
        <Button icon={Plus} kind="primary" onClick={()=>navigate('/import')}>Import repository</Button>
      </div>
    </div>
    <div className="workspace-summary">
      <ProjectCover/>
      <Stats/>
    </div>
    <div className="work-columns">
      <RecentWork/>
      <section className="work-events">
        <header className="work-tabs"><h2>Recent activity</h2>
          <button className="accent-link" onClick={()=>setAll(true)}>View all <ArrowRight/></button>
        </header>
        <Activity/>
      </section>
      <Card className="quick" title="Quick access" action={<Link className="accent-link" to="/assistant?mode=visual&sample=3">Visual explain <ArrowRight/></Link>}>
        <div>{shortcuts.map(([icon,title,to,color])=><Link key={to} to={to}><Tile icon={icon} color={color}/>{title}<ArrowUpRight/></Link>)}</div>
      </Card>
      <ProjectStatus/>
    </div>
    {all && <Modal title="Recent activity" close={()=>setAll(false)}><Activity all/></Modal>}
  </div>
}
