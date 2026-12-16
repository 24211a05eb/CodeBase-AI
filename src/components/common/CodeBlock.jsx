import { Highlight, Prism } from 'prism-react-renderer'
import { Check, Copy } from 'lucide-react'
import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { useWorkspace } from '../../hooks/workspace'
import { IconButton } from './UI'
import '../../styles/code.css'

Prism.languages.java = Prism.languages.extend('clike', {
  keyword:/\b(?:class|interface|public|private|final|void|return|var|static|new|int|boolean|import|extends|implements)\b/,
  'class-name':/\b[A-Z][a-zA-Z]+\b/,
})

export function CopyCode({ code }) {
  const [copied,setCopied] = useState(false)
  const { notify } = useWorkspace()
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current),[])
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false),1800)
      notify('Code copied')
    } catch { notify('Clipboard access is unavailable. Select the code to copy it.',true) }
  }
  return <IconButton icon={copied ? Check : Copy} label={copied ? 'Copied' : 'Copy code'} onClick={copy}/>
}

// Shared syntax palette for the source viewer and assistant excerpts.
const syntax = {
  plain: { color:'var(--text)' },
  styles: [
    {types:['comment','prolog','doctype'],style:{color:'var(--ink)',fontStyle:'italic'}},
    {types:['keyword','tag','boolean','builtin','atrule'],style:{color:'var(--selected)',fontWeight:550}},
    {types:['class-name','function','attr-name','property'],style:{color:'var(--blue)'}},
    {types:['string','attr-value','regex','template-string'],style:{color:'var(--link)'}},
    {types:['constant','number','symbol'],style:{color:'var(--orange)'}},
    {types:['punctuation','operator'],style:{color:'var(--ink)'}},
  ],
}

export function CodeBlock({code, language='jsx', selection, line, onLine, start=1, wrap=false}) {
  const {prefs} = useWorkspace()
  const ref = useRef()
  useLayoutEffect(() => {
    const viewer = ref.current
    if (!line || !viewer) return
    const target = viewer.querySelector('[data-active=true]')
    if (!target) return
    // On mobile the viewer can be hidden while a symbol is selected in Insights.
    function reveal() {
      if (!viewer.clientHeight) return
      const top = target.offsetTop
      if (top < viewer.scrollTop || top + target.offsetHeight > viewer.scrollTop + viewer.clientHeight) {
        viewer.scrollTop = Math.max(0,top - viewer.clientHeight / 3)
      }
    }
    reveal()
    const observer = new ResizeObserver(reveal)
    observer.observe(viewer)
    return () => observer.disconnect()
  },[line,code,wrap,prefs.lines])

  function navigate(event, count) {
    if (!onLine || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const next = {ArrowUp:line-1, ArrowDown:line+1, Home:1, End:count}[event.key]
    if (next == null) return
    event.preventDefault()
    onLine(Math.max(1,Math.min(count,next)))
  }

  return <Highlight code={code} language={language} theme={syntax}>
    {({tokens,getLineProps,getTokenProps}) => <pre ref={ref} className={wrap ? 'source wrap' : 'source'} tabIndex={0}
      role="region" aria-label={onLine ? 'Source code. Use the up and down arrow keys to select a line.' : 'Code sample'}
      onKeyDown={e=>navigate(e,tokens.length)}>
      {tokens.map((tokens,i) => {
        const number = start + i
        const selected = selection && number >= selection.start && number <= selection.end
        return <div key={i} {...getLineProps({line:tokens})} data-active={number===line} className={selected ? 'highlight' : ''} onClick={() => { if (window.getSelection()?.isCollapsed) onLine?.(number) }}>
          {prefs.lines && <span className="line-number" aria-hidden="true">{number}</span>}
          <span className="line-text">{tokens.map((token,j) => <span key={j} {...getTokenProps({token})}/>)}</span>
        </div>
      })}
    </pre>}
  </Highlight>
}
