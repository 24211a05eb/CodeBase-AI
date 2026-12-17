import { useEffect, useRef } from 'react'
import { useWorkspace } from '../../hooks/workspace'
import '../../styles/aurora.css'

const targets = '.stat,.repo-card,.dashboard-grid .card,.quick a,.feature-link,.graph-details,.explanation,.risk,.settings-page .card,.import-box,.chat-intro button'

export default function Spotlight() {
  const ref = useRef()
  const { motionEnabled } = useWorkspace()
  useEffect(() => {
    if (!motionEnabled) return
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
      panel = null
      light.style.opacity = 0
    }
    function onScroll() {
      // A pending pointer frame already checks the element at the new position.
      if (frame == null) hide()
    }
    function move(e) {
      if (!mouse.matches || e.pointerType !== 'mouse') return hide()
      if (e.buttons || e.target.closest?.('.react-flow')) return hide()
      x = e.clientX
      y = e.clientY
      frame ??= requestAnimationFrame(paint)
    }
    function syncPointer() {
      hide()
      if (mouse.matches) window.addEventListener('pointermove',move,{passive:true})
      else window.removeEventListener('pointermove',move)
    }
    syncPointer()
    mouse.addEventListener('change',syncPointer)
    window.addEventListener('pointercancel',hide)
    document.documentElement.addEventListener('pointerleave',hide)
    window.addEventListener('blur',hide)
    window.addEventListener('scroll',onScroll,true)
    return () => {
      hide()
      mouse.removeEventListener('change',syncPointer)
      window.removeEventListener('pointercancel',hide)
      window.removeEventListener('pointermove',move)
      document.documentElement.removeEventListener('pointerleave',hide)
      window.removeEventListener('blur',hide)
      window.removeEventListener('scroll',onScroll,true)
    }
  },[motionEnabled])
  return <div className="ambient" aria-hidden="true"><div ref={ref}/></div>
}
