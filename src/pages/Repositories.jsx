import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, ChevronRight, LayoutGrid, List, Plus, Trash2 } from 'lucide-react'
import { useWorkspace, useStored } from '../hooks/workspace'
import { Button, Card, Confirm, Empty, PageTitle, SearchBar, Select, Tabs, Tile } from '../components/common/UI'
import { Language, RepoCard, RepoIcon, Status } from '../components/repository/Repository'
import { metrics } from '../data/mock/repositories'
import { navigation } from '../components/layout/navigation'

import '../styles/dashboard.css'

function ProjectList({ items }) {
  return <Card className="catalog">
    <div className="catalog-header">
      <span>Repository</span><span>Language</span><span>Files</span><span>Functions</span><span>Status</span><span>Activity</span>
    </div>
    {items.map(r=><Link key={r.id} to={'/repositories/'+r.id} className="catalog-row">
      <div><RepoIcon repo={r}/><div className="min-w-0">
        <strong className="block truncate">{r.name}</strong>
        <small className="truncate" title={r.description}>{r.description}</small>
      </div></div>
      <Language name={r.languages[0]}/>
      <span>{r.files.toLocaleString('en-US')}<span className="sr-only"> files</span></span>
      <span>{r.functions.toLocaleString('en-US')}<span className="sr-only"> functions</span></span>
      <Status status={r.status} demo={r.demo}/>
      <small>{r.time}</small><ChevronRight/>
    </Link>)}
  </Card>
}

function Details({ id }) {
  const { repos, setRepoId, setImports, notify } = useWorkspace()
  const repo = repos.find(r => r.id === id)
  const [remove, setRemove] = useState(false)
  const navigate = useNavigate()
  useEffect(() => { if (repo) setRepoId(id) }, [id, !!repo, setRepoId])
  if (!repo) return <Empty title="Repository unavailable"><Link to="/repositories" className="accent-link">All repositories</Link></Empty>
  function removeRepo() {
    setImports(prev => prev.filter(r => r.id !== id))
    setRepoId(repos.find(r => r.id !== id).id)
    notify('Demo repository removed')
    navigate('/repositories', {replace:true})
  }
  return <div className="page">
    <Link to="/repositories" className="accent-link self-start"><ArrowLeft/>All repositories</Link>
    <Card className="p-6">
      <div className="flex items-center gap-4 flex-wrap"><RepoIcon repo={repo}/><h1 className="break-all">{repo.name}</h1><Status status={repo.status} demo={repo.demo}/></div>
      <p className="mt-4">{repo.description}</p>
      <div className="flex gap-4 mt-4 flex-wrap items-center">
        {repo.languages.map(l => <Language key={l} name={l}/>)}
        <small>{repo.demo ? 'Added' : 'Last analysed'} {repo.time}</small>
      </div>
      <div className="grid gap-3 sm:grid-cols-3 mt-6">
        {metrics.slice(1).map(m => <div className="metric" key={m.key}><Tile icon={m.icon} color={m.color}/><div><strong>{repo[m.key].toLocaleString('en-US')}</strong><small>{m.title}</small></div></div>)}
      </div>
    </Card>
    <div><h2>Explore repository</h2><p className="mt-1">All projects use the same sample login code. The counts above are examples.</p></div>
    <div className="repo-grid">
      {navigation.slice(2,9).map(n => <Link className="card feature-link" key={n.path} to={n.path}><n.icon/>{n.title}<ArrowUpRight/></Link>)}
    </div>
    {repo.demo && <Button kind="danger" className="self-start" icon={Trash2} onClick={() => setRemove(true)}>Remove from workspace</Button>}
    {remove && <Confirm close={() => setRemove(false)} confirm={removeRepo} title="Remove demo repository?">This removes the local entry for {repo.name}. Your original files stay untouched.</Confirm>}
  </div>
}

export default function Repositories() {
  const { repos } = useWorkspace()
  const { id } = useParams()
  const navigate = useNavigate()
  const [view,setView] = useStored('repo-view','list')
  const [order,setOrder] = useState('Recent first')
  const [query,setQuery] = useState('')
  const [lang,setLang] = useState('All languages')
  const [status,setStatus] = useState('All statuses')
  if (id) return <Details id={id}/>
  const hasDemo = repos.some(r=>r.demo)
  const items = repos.filter(r => r.name.toLowerCase().includes(query.trim().toLowerCase()) &&
    (lang === 'All languages' || r.languages.includes(lang)) && (status === 'All statuses' || (r.demo ? 'Demo' : r.status) === status))
  if (order==='Name A–Z') items.sort((a,b)=>a.name.localeCompare(b.name))
  if (order==='Most files') items.sort((a,b)=>b.files-a.files)
  return <div className="page">
    <PageTitle title="Repositories" description={items.length + ' of ' + repos.length + ' projects in your sample workspace'}>
      <Button icon={Plus} kind="primary" onClick={() => navigate('/import')}>Import repository</Button>
    </PageTitle>
    <div className="repo-tools">
      <SearchBar placeholder="Search repositories…" value={query} onChange={setQuery}/>
      <Select label="Language" options={['All languages', ...new Set(repos.flatMap(r=>r.languages))]} value={lang} onChange={setLang}/>
      <Select label="Status" options={['All statuses','Analysed','Needs update', ...(hasDemo ? ['Demo'] : [])]} value={status} onChange={setStatus}/>
      <Select label="Sort repositories" options={['Recent first','Name A–Z','Most files']} value={order} onChange={setOrder}/>
      <Tabs label="Repository view" options={[{id:'grid',label:'Grid view',icon:LayoutGrid,iconOnly:true},{id:'list',label:'List view',icon:List,iconOnly:true}]} value={view} onChange={setView}/>
    </div>
    {items.length ? view === 'grid' ? <div className="repo-grid">{items.map(r => <RepoCard key={r.id} repo={r}/>)}</div>
      : <ProjectList items={items}/>
      : <Card><Empty title="No matching repositories"><p>Try a different project name, language or status.</p><Button onClick={() => {setQuery(''); setLang('All languages'); setStatus('All statuses')}}>Clear filters</Button></Empty></Card>}
  </div>
}
