import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, CircleCheck, CircleAlert, Inbox, LoaderCircle, Search, X } from 'lucide-react'
import { useWorkspace } from '../../hooks/workspace'

export const transition = {
  initial: { opacity: 0, y: 7 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 4 },
}

export function Button({ icon: Icon, kind = 'secondary', children, className = '', loading, ...props }) {
  return <motion.button type="button" whileHover={{ y:-1 }} whileTap={{ scale: 0.97 }} {...props}
    disabled={props.disabled || loading} className={`button ${kind} ${className}`}>
    {loading ? <LoaderCircle className="spin"/> : Icon && <Icon/>}{children}
  </motion.button>
}

export function IconButton({ label, icon: Icon, className = '', ...props }) {
  return <button type="button" aria-label={label} title={label} {...props}
    className={'icon-button ' + className}><Icon/></button>
}

export function Tooltip({ text, children }) {
  return <span className="tip-wrap">{children}<span role="tooltip">{text}</span></span>
}

export function Tile({ icon: Icon, color = 'mint', className = '' }) {
  return <span className={'tile ' + color + ' ' + className}><Icon/></span>
}

export function Badge({ color = 'mint', icon: Icon, children }) {
  return <span className={'badge ' + color}>{Icon && <Icon/>}{children}</span>
}

export function Card({ title, action, className = '', children, ...props }) {
  return <section className={'card ' + className} {...props}>
    {title && <header className="card-header"><h2>{title}</h2>{action}</header>}{children}
  </section>
}

export function PageTitle({ title, description, children }) {
  return <div className="page-title">
    <div><h1>{title}</h1>{description && <p>{description}</p>}</div>
    {children && <div className="flex items-center flex-wrap gap-3">{children}</div>}
  </div>
}

export function SearchBar({ value, onChange, placeholder = 'Search…', ...props }) {
  return <div className="search field"><Search/>
    <input aria-label={placeholder} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} {...props}/>
    {value && <IconButton label="Clear search" icon={X} onClick={() => onChange('')}/>}
  </div>
}

export function Select({ label, value, options, onChange, ...props }) {
  return <div className="select">
    <select aria-label={label} value={value} onChange={e => onChange(e.target.value)} {...props}>
      {options.map(o => typeof o === 'string' ? <option key={o}>{o}</option>
        : <option key={o.value} value={o.value}>{o.label}</option>)}
    </select><ChevronDown/>
  </div>
}

export function RepoSelect() {
  const { repo, repos, setRepoId } = useWorkspace()
  return <Select label="Repository" value={repo.id} options={repos.map(r => ({ value:r.id, label:r.name }))} onChange={setRepoId}/>
}

export function Tabs({ options, value, onChange, label }) {
  return <div className="tabs" role="group" aria-label={label}>
    {options.map(({ id, label: title, icon: Icon, iconOnly }) =>
      <motion.button whileTap={{scale:0.97}} type="button" key={id} title={title} aria-label={title} aria-pressed={id === value} onClick={() => onChange(id)}>
        {Icon && <Icon/>}{!iconOnly && title}
      </motion.button>)}
  </div>
}

export function Modal({ title, close, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    const previous = document.activeElement
    dialog.showModal()
    dialog.querySelector('input')?.focus()
    document.body.classList.add('modal-open')
    return () => {
      dialog.close()
      document.body.classList.remove('modal-open')
      if (previous?.isConnected) previous.focus({preventScroll:true})
    }
  }, [])
  return <dialog ref={ref} aria-label={title} onCancel={close} onClick={e => e.target === ref.current && close()}>
    <motion.div {...transition} className="dialog-body">
      <header className="card-header"><h2>{title}</h2><IconButton label="Close dialog" icon={X} onClick={close}/></header>
      {children}
    </motion.div>
  </dialog>
}

export function Confirm({ title, children, close, confirm, action = 'Remove' }) {
  return <Modal title={title} close={close}>
    <div className="p-6"><p>{children}</p><div className="flex justify-end gap-2 mt-6">
      <Button onClick={close}>Cancel</Button><Button kind="danger" onClick={confirm}>{action}</Button>
    </div></div>
  </Modal>
}

export function Dropdown({ label, trigger, children, className = '' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef()
  useEffect(() => {
    if (!open) return
    const handle = e => {
      if (e.key === 'Escape') {
        setOpen(false)
        ref.current.querySelector('.trigger').focus()
      } else if (e.type !== 'keydown' && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('keydown', handle)
    document.addEventListener('pointerdown', handle)
    document.addEventListener('focusin', handle)
    return () => {
      document.removeEventListener('keydown', handle)
      document.removeEventListener('pointerdown', handle)
      document.removeEventListener('focusin', handle)
    }
  }, [open])
  return <div className={'dropdown ' + className} ref={ref}>
    <button className="trigger" aria-label={label} title={label} aria-expanded={open} onClick={() => setOpen(!open)}>{trigger}</button>
    <AnimatePresence>{open && <motion.div {...transition} className="popover" onClick={e => e.target.closest('a,button') && setOpen(false)}>
      {children}
    </motion.div>}</AnimatePresence>
  </div>
}

export function Empty({ icon: Icon = Inbox, title = 'No results', children }) {
  return <div className="empty"><Tile icon={Icon}/><h3>{title}</h3>{children}</div>
}

export function Skeleton() {
  return <div className="page" role="status" aria-label="Loading">
    <div className="skeleton w-1/3 h-9"/><div className="skeleton h-28"/><div className="skeleton h-80"/>
  </div>
}

export function Toast() {
  const { toast, setToast } = useWorkspace()
  return <AnimatePresence>{toast && <motion.div key={toast.id} {...transition} role="status" className="toast">
    {toast.error ? <CircleAlert className="red"/> : <CircleCheck className="mint"/>}
    {toast.message}<IconButton icon={X} label="Dismiss" onClick={() => setToast(null)}/>
  </motion.div>}</AnimatePresence>
}
