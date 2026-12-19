import { useEffect, useRef } from 'react'
import { createCrystal } from './crystal'

export default function Scene({ progress, moving }) {
  const canvas = useRef(null)
  const clock = useRef(0)
  useEffect(() => {
    const surface = canvas.current
    const render = createCrystal(surface)
    let frame, last, visible = false
    let x = 0, y = 0, targetX = 0, targetY = 0
    let lastStep = -1
    function draw(now) {
      if (!visible || document.hidden) return
      // Static frames still track the selected chapter when motion is off.
      const step = moving ? progress.current : Math.round(progress.current)
      if (moving || step !== lastStep) {
        const dt = Math.min(.06, (now - (last ?? now))/1000)
        last = now
        clock.current += moving ? dt : 0
        x += (targetX-x)*(1-Math.exp(-dt*5))
        y += (targetY-y)*(1-Math.exp(-dt*5))
        render(clock.current,step,x,y)
        lastStep = step
      }
      if (moving) frame = requestAnimationFrame(draw)
    }
    function restart() {
      cancelAnimationFrame(frame)
      lastStep = -1
      frame = requestAnimationFrame(draw)
    }
    function point(event) {
      if (event.pointerType !== 'mouse') return
      targetX = (event.clientX/window.innerWidth-.5)*2
      targetY = (event.clientY/window.innerHeight-.5)*2
    }
    const observer = new IntersectionObserver(([entry])=>{
      visible = entry.isIntersecting
      restart()
    })
    observer.observe(surface)
    const resize = new ResizeObserver(restart)
    resize.observe(surface)
    if (moving) window.addEventListener('pointermove',point)
    else window.addEventListener('scroll',restart,{passive:true})
    document.addEventListener('visibilitychange',restart)
    return () => {
      observer.disconnect()
      resize.disconnect()
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange',restart)
      window.removeEventListener('pointermove',point)
      window.removeEventListener('scroll',restart)
    }
  },[moving,progress])
  return <canvas ref={canvas} className="crystal" aria-hidden="true"/>
}
