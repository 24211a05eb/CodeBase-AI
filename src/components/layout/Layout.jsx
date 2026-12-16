import Spotlight from './Spotlight'
import { Fragment, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Bell, ChevronDown, ChevronsUpDown, FileCode2, FolderGit2, Menu, Moon,
  PanelLeft, Search, Settings, Sun, UserRound, X, ArrowUpRight } from 'lucide-react'
import { navigation } from './navigation'
import { useStored, useWorkspace } from '../../hooks/workspace'
import { Dropdown, Empty, IconButton, Modal, SearchBar, Toast, Tooltip } from '../common/UI'
import { activity } from '../../data/mock/repositories'
import { files } from '../../data/mock/files'

function Avatar() {
  const { prefs } = useWorkspace()
  return <span className="avatar">{prefs.name.trim().split(/\s+/).slice(0,2).map(n => n[0]).join('').toUpperCase()}</span>
}

function Sidebar({ small, close, panel }) {
  const { prefs } = useWorkspace()
  return <aside className="sidebar" aria-label="Sidebar" ref={panel} id="site-sidebar">
    <Link to="/" className="brand" aria-label="CodeBase AI home" onClick={close}>
      <img src="/logo.svg" alt=""/><span>CodeBase <b>AI</b></span>
    </Link>
    <IconButton icon={X} label="Close menu" className="close-menu" onClick={close}/>
    <nav>{navigation.slice(0,-1).map(({ title, short, path, icon: Icon, group }) => {
      const item = <NavLink to={path} aria-label={title} title={title} onClick={close} className="nav-item">
        {({ isActive }) => <>
          {isActive && <motion.span className="nav-active" layoutId="nav-active" transition={{duration:0.24}}/>}
          <Icon/><span className="nav-text">{short || title}</span>
        </>}
      </NavLink>
      return <Fragment key={path}>
        {group && <div className="group-name"><span>{group}</span></div>}
        <div className={path === '/settings' ? 'settings-nav' : ''}>
          {small ? <Tooltip text={title}>{item}</Tooltip> : item}
        </div>
      </Fragment>
    })}</nav>
    <Link to="/settings" className="profile" onClick={close} aria-label="Edit profile">
      <Avatar/><div><strong>{prefs.name}</strong><small>Developer</small></div><ChevronsUpDown/>
    </Link>
  </aside>
}

function Navbar({ title, toggle, open, search, menu, expanded, small }) {
  const { prefs, update, read, setRead, setRepoId } = useWorkspace()
  const dark = prefs.theme === 'dark'
  return <header className="topbar">
    <IconButton icon={PanelLeft} className="sidebar-toggle" aria-expanded={!small} aria-controls="site-sidebar" label="Toggle sidebar" onClick={toggle}/>
    <IconButton icon={Menu} className="menu" ref={menu} aria-expanded={expanded} aria-controls="site-sidebar" label="Open menu" onClick={open}/>
    <span className="divider"/><span className="breadcrumb"><Link to="/">Workspace</Link> / </span><span className="crumb">{title}</span>
    <button className="global-search" onClick={search} aria-label="Global search"><Search/><span>Search anything...</span><kbd>Ctrl K</kbd></button>
    <span className="divider end"/>
    <IconButton icon={dark ? Sun : Moon} label={'Use ' + (dark ? 'light' : 'dark') + ' theme'} onClick={() => update({theme:dark ? 'light' : 'dark'})}/>
    <Dropdown label="Notifications" className="notifications" trigger={<><Bell/>{!read && prefs.notifications && <i/>}</>}>
      <div className="flex justify-between p-3 items-center"><strong>Notifications</strong>
        {!read && prefs.notifications && <button className="accent-link" onClick={() => setRead(true)}>Mark all read</button>}
      </div>
      {prefs.notifications ? activity.slice(0,3).map(a => <Link key={a.title} to={a.to} onClick={() => {setRead(true); if (a.repo) setRepoId(a.repo)}}>
        <a.icon className={a.color}/><div>{a.title}<small>{a.detail} · {a.time}</small></div>
      </Link>) : <p className="p-3">Notifications are off.</p>}
    </Dropdown>
    <Dropdown label="Profile menu" trigger={<><Avatar/><ChevronDown size={15}/></>}>
      <div className="p-3 truncate"><strong>{prefs.name}</strong><small>{prefs.email}</small></div>
      <Link to="/settings"><UserRound/>My profile</Link>
      <Link to="/settings#preferences"><Settings/>Preferences</Link>
    </Dropdown>
  </header>
}

function GlobalSearch({ close }) {
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const { repos, setRepoId } = useWorkspace()
  const navigate = useNavigate()
  const options = [
    ...navigation.map(n => ({...n, type:'Page'})),
    ...repos.map(r => ({title:r.name, path:'/repositories/' + r.id, repo:r.id, icon:FolderGit2, type:'Repository'})),
    ...files.map(f => ({title:f.name, path:'/code-explorer?file=' + f.name, icon:FileCode2, type:f.folder})),
  ].filter(n => (n.type + ' ' + n.title).toLowerCase().includes(query.trim().toLowerCase()))
  function go(item) {
    if (!item) return
    if (item.repo) setRepoId(item.repo)
    navigate(item.path)
    close()
  }
  function keys(e) {
    if (e.key === 'Enter') go(options[index])
    if (!options.length || !['ArrowUp','ArrowDown'].includes(e.key)) return
    e.preventDefault()
    const next = (index + (e.key === 'ArrowUp' ? -1 : 1) + options.length) % options.length
    setIndex(next)
    document.getElementById('option-' + next)?.scrollIntoView({block:'nearest'})
  }
  return <Modal title="Search workspace" close={close}>
    <div className="p-4"><SearchBar value={query} onKeyDown={keys} autoFocus placeholder="Find pages, repositories, or files…" onChange={v => {setIndex(0); setQuery(v)}}/></div>
    <div className="results" key={query}>
      {options.map((item,i) => <button key={item.path} id={'option-'+i} className={index === i ? 'focused' : ''} onClick={() => go(item)}>
        <item.icon/><span className="truncate">{item.title}</span><small>{item.type}</small><ArrowUpRight/>
      </button>)}
      {!options.length && <Empty title="No matches"><p>Try a file name or a page title.</p></Empty>}
    </div>
  </Modal>
}

export default function Layout({ children }) {
  const { pathname } = useLocation()
  const [small, setSmall] = useStored('collapsed', false)
  const [drawer, setDrawer] = useState(false)
  const menu = useRef()
  const panel = useRef()
  const [search, setSearch] = useState(false)
  const title = navigation.find(n => n.path === pathname)?.title || (pathname.startsWith('/repositories/') ? 'Repository Details' : 'Dashboard')
  useEffect(() => {
    document.title = title + ' · CodeBase AI'
    window.scrollTo(0,0)
    setDrawer(false)
  }, [pathname, title])
  useEffect(() => {
    if (!drawer) return
    panel.current.querySelector('.close-menu')?.focus()
    const desktop = matchMedia('(min-width:961px)')
    const reset = () => setDrawer(false)
    desktop.addEventListener('change',reset)
    return () => {
      desktop.removeEventListener('change',reset)
      menu.current?.focus({preventScroll:true})
    }
  },[drawer])
  useEffect(() => {
    function key(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
        e.preventDefault()
        setDrawer(false)
        setSearch(true)
      }
      if (e.key === 'Escape') setDrawer(false)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  return <div className={'shell' + (small ? ' collapsed' : '') + (drawer ? ' drawer-open' : '')}>
    <Spotlight/>
    {drawer && <button className="scrim" tabIndex={-1} aria-label="Dismiss menu" onClick={() => setDrawer(false)}/>}
    <Sidebar panel={panel} small={small && !drawer} close={() => setDrawer(false)}/>
    <div className="content" inert={drawer}>
      <Navbar menu={menu} expanded={drawer} small={small} title={title} toggle={() => setSmall(!small)} open={() => setDrawer(true)} search={() => setSearch(true)}/>
      <main>{children}</main>
    </div>
    <AnimatePresence>{search && <GlobalSearch close={() => setSearch(false)}/>}</AnimatePresence>
    <Toast/>
  </div>
}
