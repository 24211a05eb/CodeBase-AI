import { useEffect, useState } from 'react'
import { useSearchParams, useNavigationType, Link } from 'react-router-dom'
import { Braces, ChevronRight, FolderTree, PanelLeft, PanelRight, Sparkles, SquareCode, ArrowUpRight, WrapText } from 'lucide-react'
import { motion } from 'motion/react'
import { useWorkspace } from '../hooks/workspace'
import { files, getFile, codeURL, symbolLinks } from '../data/mock/files'
import { Badge, IconButton, RepoSelect, Tabs, transition } from '../components/common/UI'
import { CodeBlock, CopyCode } from '../components/common/CodeBlock'
import FileTree, { FileIcon } from '../components/code-explorer/FileTree'

const panels = [{id:'files',label:'Files',icon:FolderTree},{id:'code',label:'Code',icon:SquareCode},{id:'info',label:'Insights',icon:Sparkles}]

export default function CodeExplorer() {
  const [params,setParams] = useSearchParams()
  const navigation = useNavigationType()
  const [tab,setTab] = useState('code')
  const [left,setLeft] = useState(true)
  const [wrap,setWrap] = useState(()=>window.matchMedia("(max-width: 1350px)").matches)
  const [right,setRight] = useState(true)
  const {recent,setRecent} = useWorkspace()
  const file = getFile(params.get('file'))
  const [openFiles,setOpenFiles] = useState(()=>[file.name,...recent.filter(name=>name!==file.name)].slice(0,4))
  useEffect(()=>{
    setOpenFiles(names=>names.includes(file.name) ? names : [...names.slice(-3),file.name])
  },[file])
  const requested = Number(params.get('line'))
  const line = Number.isInteger(requested) && requested > 0 && requested <= file.code.split('\n').length ? requested : 0
  const symbol = file.symbols.findLast(s=>s.start <= line && s.end >= line)
  const connected = symbolLinks[file.name]?.[symbol?.name]
  useEffect(() => {
    setRecent(old => [file.name,...old.filter(n=>n!==file.name)].slice(0,4))
  },[file,setRecent])
  useEffect(() => {
    if (navigation === 'POP') setTab('code')
  }, [file,navigation])
  useEffect(()=>{
    const selected = document.querySelector('.file-tabs [aria-current]')
    if (selected) selected.parentElement.scrollLeft = selected.offsetLeft - 12
  },[file,openFiles,tab])
  function choose(name, line) {
    setParams(line ? {file:name, line} : {file:name})
    setTab('code')
  }
  return <div className="page editor-page">
    <div className="editor-tools">
      <RepoSelect/><Badge color="blue">Sample code</Badge>
      <div className="panel-toggles">
        <IconButton label="Toggle project files" icon={PanelLeft} aria-pressed={left} onClick={()=>setLeft(!left)}/>
        <IconButton label="Toggle explanation" icon={PanelRight} aria-pressed={right} onClick={()=>setRight(!right)}/>
      </div>
    </div>
    <Tabs label="Panels" value={tab} onChange={setTab} options={panels}/>
    <div className={'card editor ' + tab + (!left ? ' no-tree':'') + (!right ? ' no-info':'')}>
      <section className="file-panel">
        <header><FolderTree/>Project files<small>{files.length}</small></header>
        <FileTree selected={file.name} choose={choose}/>
      </section>
      <section className="source-panel">
        <header>
          <nav className="file-tabs" aria-label="Recent files">
            {openFiles.map(name=><button key={name} title={name} aria-current={name===file.name?'page':undefined}
              onClick={()=>choose(name)}><FileIcon name={name}/>{name}</button>)}
          </nav>
          <div className="ml-auto flex gap-1">
            <IconButton label="Wrap lines" icon={WrapText} aria-pressed={wrap} onClick={()=>setWrap(!wrap)}/>
            <CopyCode code={file.code}/>
          </div>
        </header>
        <small className="path">{file.folder} / <strong>{file.name}</strong>{symbol && <> / <b>{symbol.name}</b></>}</small>
        <CodeBlock key={file.name} code={file.code} language={file.name.split('.').pop()} selection={symbol} line={line} wrap={wrap} onLine={n=>choose(file.name,n)}/>
        <footer aria-live="polite">{line ? 'Ln ' + line : file.code.split('\n').length+' lines'}<span>{symbol?.name}</span><span>{file.name.split('.').pop().toUpperCase()}</span></footer>
      </section>
      <section className="info-panel">
        <header><Sparkles className="mint"/>Code insights</header>
        <motion.div className="explanation" key={file.name} {...transition}>
          <h3>File summary</h3><p>{file.summary}</p>
          <h3>Functions & classes</h3>
          {file.symbols.map(s => <div key={s.name}>
            <button className="symbol" aria-pressed={symbol===s} onClick={()=>setParams({file:file.name,line:s.start})}>
              <Braces/>{s.name}<small>L{s.start}–{s.end}</small>
            </button>
            {symbol === s && <motion.div {...transition} className="symbol-info"><p>{s.info}</p>
              {connected && <div className="symbol-links">
                <strong>Related code</strong>
                {connected.map(([name,target,reason])=><Link className="reference" key={name+target}
                  to={codeURL(name,target)} onClick={()=>setTab('code')}>
                  <span>{reason}<small>{name} · L{target}</small></span><ArrowUpRight/>
                </Link>)}
              </div>}
              <details open><summary>Source reference</summary><Link className="accent-link" to={codeURL(file.name,s.start)} onClick={()=>setTab('code')}>View source · L{s.start}–{s.end}<ArrowUpRight/></Link></details>
            </motion.div>}
          </div>)}
          <h3>Related files</h3>
          {file.related.map(name => <button key={name} onClick={()=>choose(name)}><FileIcon name={name}/>{name}<ChevronRight/></button>)}
          <Link className="accent-link mt-6" to={'/assistant?file='+file.name}><Sparkles/>Ask about this sample file</Link>
        </motion.div>
      </section>
    </div>
  </div>
}
