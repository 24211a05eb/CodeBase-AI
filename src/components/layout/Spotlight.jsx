import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'
import { useWorkspace } from '../../hooks/workspace'
import '../../styles/aurora.css'

const targets = '.stat,.repo-card,.dashboard-grid .card,.quick a,.feature-link,.graph-details,.explanation,.risk,.settings-page .card,.import-box,.chat-intro button'

export default function Spotlight() {
  const ref = useRef()
  const { prefs } = useWorkspace()
  const reduced = useReducedMotion()
  useEffect(() => {
    if (reduced || !prefs.motion || prefs.theme !== 'dark') return
    const light = ref.current
    const mouse = matchMedia('(hover:hover) and (pointer:fine)')
    let x, y, frame, panel
    function paint() {
      frame = null
      const next = document.elementFromPoint(x,y)?.closest(targets)
      const bounds = next?.getBoundingClientRect()
      if (panel !== next) panel?.removeAttribute('data-lit')
      panel = next
      light.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
      light.style.opacity = 1
      if (panel) {
        panel.style.setProperty('--mx', x - bounds.left + 'px')
        panel.style.setProperty('--my', y - bounds.top + 'px')
        panel.setAttribute('data-lit','')
      }
    }
    function hide() {
      cancelAnimationFrame(frame)
      frame = null
      panel?.removeAttribute('data-lit')
      light.style.opacity = 0
    }
    function move(e) {
      if (!mouse.matches || e.pointerType !== 'mouse') return hide()
      x = e.clientX
      y = e.clientY
      frame ??= requestAnimationFrame(paint)
    }
    window.addEventListener('pointermove',move,{passive:true})
    document.documentElement.addEventListener('pointerleave',hide)
    window.addEventListener('blur',hide)
    window.addEventListener('scroll',hide,true)
    return () => {
      hide()
      window.removeEventListener('pointermove',move)
      document.documentElement.removeEventListener('pointerleave',hide)
      window.removeEventListener('blur',hide)
      window.removeEventListener('scroll',hide,true)
    }
  },[reduced,prefs.motion,prefs.theme])
  return <div className="ambient" aria-hidden="true"><div ref={ref}/></div>
}
