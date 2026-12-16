import { Link } from 'react-router-dom'
import { CircleCheck, Clock3, ChevronRight, File, FolderGit2 } from 'lucide-react'
import { Badge, Tile } from '../common/UI'
import { projectIcons, languageColors } from '../../data/mock/repositories'
import { useWorkspace } from '../../hooks/workspace'

export function Language({ name }) {
  return <span className="language"><i style={{background:languageColors[name]}}/>{name}</span>
}

export function Status({ status, demo }) {
  if (demo) return <Badge color="purple">Demo</Badge>
  return <Badge color={status === 'Analysed' ? 'success' : 'warning'} icon={status === 'Analysed' ? CircleCheck : Clock3}>{status}</Badge>
}

export function RepoIcon({ repo }) {
  return <Tile icon={projectIcons[repo.icon] || FolderGit2} color={repo.color}/>
}

export function RepoRow({ repo }) {
  const { setRepoId } = useWorkspace()
  return <Link className="repo-row" to={'/repositories/' + repo.id} onClick={() => setRepoId(repo.id)}>
    <RepoIcon repo={repo}/>
    <div className="min-w-0 flex-1"><strong className="truncate block">{repo.name}</strong>
      <div className="repo-meta"><Language name={repo.languages[0]}/><i/> {repo.files.toLocaleString('en-US')} files</div>
    </div>
    <Status status={repo.status} demo={repo.demo}/><small>{repo.time}</small><ChevronRight/>
  </Link>
}

export function RepoCard({ repo }) {
  const { setRepoId } = useWorkspace()
  return <Link className="card repo-card" to={'/repositories/' + repo.id} onClick={() => setRepoId(repo.id)}>
    <div className="flex justify-between items-center"><RepoIcon repo={repo}/><Status status={repo.status} demo={repo.demo}/></div>
    <h2 className="truncate mt-4">{repo.name}</h2>
    <p>{repo.description}</p>
    <div className="flex flex-wrap gap-4">{repo.languages.map(l => <Language name={l} key={l}/>)}</div>
    <footer><File/>{repo.files.toLocaleString('en-US')} files <span className="ml-auto">{repo.demo ? 'Added' : 'Analysed'} {repo.time}</span><ChevronRight/></footer>
  </Link>
}
