import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, FileArchive, GitBranch, Info, CircleAlert, CircleCheck, UploadCloud, X } from 'lucide-react'
import { Button, Card, IconButton, PageTitle, Tabs, Tile } from '../components/common/UI'
import { useWorkspace } from '../hooks/workspace'
import '../styles/import.css'

const example = 'https://github.com/vercel/next.js'
const gitUrl = /^https:\/\/github\.com\/([a-z0-9-]+)\/([a-z0-9_.-]+)\/?$/i
const tabs = [{id:'github',label:'GitHub URL',icon:GitBranch},{id:'zip',label:'ZIP file',icon:FileArchive}]

function ZipPicker({ file, select }) {
  const input = useRef()
  const [over,setOver] = useState(false)
  if (file) return <div className="file-choice">
    <Tile icon={FileArchive}/><div className="flex-1 min-w-0"><h3 className="truncate">{file.name}</h3>
      <small>{file.size > 1048576 ? (file.size/1048576).toFixed(2)+' MB' : (file.size/1024).toFixed(2)+' KB'}</small></div>
    <IconButton icon={X} label="Remove file" onClick={() => select(null)}/>
  </div>
  return <div className={'dropzone ' + (over ? 'over' : '')}
    onDragOver={e => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)}
    onDrop={e => { e.preventDefault(); setOver(false); select(e.dataTransfer.files[0], e.dataTransfer.files.length) }}>
    <input ref={input} type="file" accept=".zip" hidden onChange={e => {select(e.target.files[0]); e.target.value=''}}/>
    <Tile icon={UploadCloud}/><h3>Drop a ZIP archive here</h3>
    <p>Choose one non-empty .zip file from your computer.</p>
    <Button onClick={() => input.current.click()}>Browse Files</Button>
  </div>
}

export default function Import() {
  const [params,setParams] = useSearchParams()
  const zip = params.get('tab') === 'zip'
  const [url,setUrl] = useState('')
  const [file,setFile] = useState(null)
  const [error,setError] = useState('')
  const [busy,setBusy] = useState(false)
  const { repos, setImports, setRepoId, notify } = useWorkspace()
  const timer = useRef()
  const navigate = useNavigate()
  useEffect(() => () => clearTimeout(timer.current), [])
  const project = (zip ? file?.name.replace(/\.zip$/i,'') : url.trim().match(gitUrl)?.[2].replace(/\.git$/i,''))?.trim()
  const name = project && !/^\.+$/.test(project) ? project : ''
  const duplicate = repos.find(r=>r.name.toLowerCase()===name.toLowerCase())

  function select(f, count=1) {
    const issue = count!==1 ? 'Drop one archive at a time.' :
      f && !/^.+\.zip$/i.test(f.name) ? 'Choose a file ending in .zip, such as project.zip.' :
      f && !f.size ? 'The selected archive is empty. Choose a ZIP file with content.' : ''
    setError(issue)
    setFile(issue ? null : f)
  }
  function submit(e) {
    e.preventDefault()
    if (busy) return
    if (!name) return setError(zip ? 'Choose a ZIP file with a project name, such as project.zip.' :
      url.trim() ? 'Use the HTTPS repository root, such as https://github.com/owner/project. Remove file paths and query parameters.' : 'Paste a GitHub repository URL or try the example.')
    if (duplicate) return setError('A project with this name is already here. Open it below or choose another name.')
    setError('')
    setBusy(true)
    timer.current = setTimeout(() => {
      const id = 'demo-' + Date.now()
      setImports(prev => [{id, name, demo:true, files:482, functions:1284, dependencies:156, languages:['JavaScript','Java'],
        time:'Just now', description:'Demo project from a ' + (zip ? 'ZIP selection' : 'GitHub URL') + '. All metrics and code are samples.',
        color:'mint',status:'Demo'}, ...prev])
      setRepoId(id)
      notify('Demo repository added to your workspace')
      navigate('/repositories/' + id, { replace:true })
    },1500)
  }
  return <div className="page import-page">
    <PageTitle title="Import Repository" description="Create a demo project with sample code and statistics."/>
    <Card className="import-box">
      <div className="notice" id="demo-scope">
        <Info/><div><strong>Local demo</strong>
          <p>{zip
            ? 'Only the ZIP name and size are checked. The archive stays on your device. Its contents are never extracted, uploaded or analysed.'
            : 'The URL supplies a project name. This demo checks its format without contacting GitHub, fetching code or running an analysis.'}</p>
        </div>
      </div>
      <form noValidate onSubmit={submit} aria-describedby="demo-scope">
        <fieldset disabled={busy}>
          <Tabs label="Import source" options={tabs} value={zip ? 'zip' : 'github'} onChange={v=>{setError(''); setParams({tab:v},{replace:true})}}/>
          <div><h2>{zip ? 'Choose a ZIP archive' : 'GitHub repository'}</h2>
            <p>{zip ? 'The file name will be used for your project.' : 'Use an HTTPS repository URL or try the example below.'}</p></div>
          {zip ? <ZipPicker file={file} select={select}/> : <div className="url-field"><label htmlFor="github-url">Repository URL</label>
            <input id="github-url" type="url" autoCapitalize="none" spellCheck={false} aria-invalid={Boolean(error)} aria-describedby={error ? 'import-error' : undefined} className="field" value={url} placeholder="https://github.com/owner/project" onChange={e => {setUrl(e.target.value);setError('')}}/>
            <button type="button" className="accent-link justify-self-start" onClick={() => {setUrl(example);setError('')}}>Try {example}</button>
          </div>}
          {error ? <div role="alert" className="import-feedback problem" id="import-error">
            <CircleAlert/><span>{error}</span>
            {duplicate && <button className="accent-link" type="button" onClick={()=>navigate('/repositories/'+duplicate.id)}>Open project</button>}
          </div> : name && <div role="status" className="import-feedback">
            <CircleCheck/><span>{busy ? 'Preparing sample data for ' : 'Demo project name · '}<strong>{name}</strong></span>
          </div>}
          {busy && <div role="progressbar" aria-label="Preparing demo" className="progress"><motion.div initial={{width:'0%'}} animate={{width:'100%'}} transition={{duration:1.45}}/></div>}
          <Button kind="primary" icon={ArrowRight} type="submit" loading={busy}>{busy ? 'Preparing demo…' : 'Add demo repository'}</Button>
        </fieldset>
      </form>
      <small className="demo-storage">The project name and sample data are saved in this browser. You can remove the entry from its details page.</small>
    </Card>
  </div>
}
