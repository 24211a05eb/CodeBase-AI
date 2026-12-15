import { Highlight, Prism, themes } from 'prism-react-renderer'
import { Check, Copy } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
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

export function CodeBlock({code, language='jsx', selection, line, onLine, start=1}) {
  const {prefs} = useWorkspace()
  const ref = useRef()
  useEffect(() => {
    const line = ref.current?.querySelector('[data-active=true], .highlight')
    if (line) ref.current.scrollTop = Math.max(0,line.offsetTop - 65)
  }, [selection,code,line])
  return <Highlight code={code} language={language} theme={prefs.theme === 'dark' ? themes.nightOwl : themes.github}>
    {({tokens,getLineProps,getTokenProps}) => <pre ref={ref} className="source" tabIndex={0}>
      {tokens.map((tokens,i) => {
        const number = start + i
        const selected = selection && number >= selection.start && number <= selection.end
        return <div key={i} {...getLineProps({line:tokens})} data-active={number===line} className={selected ? 'highlight' : ''} onClick={() => onLine?.(number)}>
          {prefs.lines && <span className="line-number">{number}</span>}
          {tokens.map((token,j) => <span key={j} {...getTokenProps({token})}/>)}
        </div>
      })}
    </pre>}
  </Highlight>
}
