import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Atom, ChevronRight, Coffee, Database, FileCode2, Folder, FolderOpen } from 'lucide-react'
import { files } from '../../data/mock/files'
import { SearchBar, Empty } from '../common/UI'

export function FileIcon({name}) {
  const [Icon,color] = ({jsx:[Atom,'cyan'],java:[Coffee,'orange'],js:[FileCode2,'orange'],sql:[Database,'purple']})[name.split('.').pop()]
  return <Icon className={color}/>
}

function Branch({ name, items, selected, choose, force }) {
  const [expanded,setExpanded] = useState(name.startsWith('frontend') || items.some(f=>f.name === selected))
  useEffect(() => {
    if (files.some(f=>f.folder === name && f.name === selected)) setExpanded(true)
  },[name, selected])
  const open = force || expanded
  const Icon = open ? FolderOpen : Folder
  return <div>
    <button className="branch" aria-expanded={open} aria-disabled={force} title={name} onClick={()=>!force && setExpanded(!expanded)}>
      <ChevronRight className={open ? 'rotate-90':''}/><Icon/><span>{name.split('/').map((part,i)=>
        <span key={i}>{i>0 && <>/<wbr/></>}{part}</span>)}</span><small>{items.length}</small>
    </button>
    <AnimatePresence initial={false}>
      {open && <motion.div className="tree-nested" initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}>
        {items.map(f => <button key={f.name} onClick={()=>choose(f.name)} aria-current={f.name === selected} title={f.folder+'/'+f.name}>
          <FileIcon name={f.name}/><span className="truncate">{f.name}</span>
        </button>)}
      </motion.div>}
    </AnimatePresence>
  </div>
}

export default function FileTree({ selected, choose }) {
  const [search,setSearch] = useState('')
  const matches = files.filter(f => (f.folder + '/' + f.name).toLowerCase().includes(search.toLowerCase()))
  const folders = [...new Set(matches.map(f=>f.folder))]
  return <div className="tree">
    <SearchBar value={search} onChange={setSearch} placeholder="Search files…"/>
    {folders.map(path => <Branch key={path} name={path} items={matches.filter(f=>f.folder === path)}
      selected={selected} choose={choose} force={Boolean(search)}/>)}
    {!matches.length && <Empty title="No files found"/>}
  </div>
}
