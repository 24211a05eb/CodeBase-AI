import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, FileArchive, GitBranch, Info, UploadCloud, X } from 'lucide-react'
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
    onDrop={e => { e.preventDefault(); setOver(false); select(e.dataTransfer.files[0]) }}>
    <input ref={input} type="file" accept=".zip" hidden onChange={e => {select(e.target.files[0]); e.target.value=''}}/>
    <Tile icon={UploadCloud}/><h3>Drop a ZIP archive here</h3>
    <p>Choose one .zip file from your computer.</p>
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
  function select(f) {
    const invalid = f && (!/^.+\.zip$/i.test(f.name) || f.size === 0)
    setError(invalid ? 'Choose a non-empty file with a .zip extension.' : '')
    setFile(invalid ? null : f)
  }
  function submit(e) {
    e.preventDefault()
    if (busy) return
    const name = zip ? file?.name.replace(/\.zip$/i,'') : url.trim().match(gitUrl)?.[2].replace(/\.git$/i,'')
    if (!name || /^\.+$/.test(name)) return setError(zip ? 'Choose a ZIP archive first.' : 'Enter a repository URL like https://github.com/owner/project.')
    if (repos.some(r => r.name.toLowerCase() === name.toLowerCase())) return setError('This repository name is already in your workspace.')
    setError('')
    setBusy(true)
    timer.current = setTimeout(() => {
      const id = 'demo-' + Date.now()
      setImports(prev => [{id, name, demo:true, files:482, functions:1284, dependencies:156, languages:['JavaScript','Java'],
        time:'Just now', description:'Demo project from a ' + (zip ? 'ZIP selection' : 'GitHub URL') + '. All metrics and code are samples.',
        color:'mint',status:'Analysed'}, ...prev])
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
            <input id="github-url" aria-invalid={Boolean(error)} aria-describedby={error ? 'import-error' : undefined} className="field" value={url} placeholder="https://github.com/owner/project" onChange={e => {setUrl(e.target.value);setError('')}}/>
            <button type="button" className="accent-link justify-self-start" onClick={() => {setUrl(example);setError('')}}>Try {example}</button>
          </div>}
          {error && <p role="alert" className="red" id="import-error">{error}</p>}
          {busy && <div role="progressbar" aria-label="Preparing demo" className="progress"><motion.div initial={{width:'0%'}} animate={{width:'100%'}} transition={{duration:1.45}}/></div>}
          <Button kind="primary" icon={ArrowRight} type="submit" loading={busy}>{busy ? 'Preparing demo…' : 'Add demo repository'}</Button>
        </fieldset>
      </form>
      <small className="demo-storage">The project name and sample data are saved in this browser. You can remove the entry from its details page.</small>
    </Card>
  </div>
}
