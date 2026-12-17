import { useEffect, useState, useCallback, useRef } from 'react'
import { animate, useMotionValue } from 'motion/react'

import { useWorkspace } from './workspace'

// The graph and the lesson share one clock. Pausing retains the fraction
// completed, while selecting a different step starts that step from zero.
export function usePlayback(length, seconds, start = 0) {
  const {motionEnabled} = useWorkspace()
  const timerStart = useRef(null)
  const [index,setIndex] = useState(start)
  const [playing,setPlaying] = useState(false)
  const [restart,setRestart] = useState(0)
  const progress = useMotionValue(0)
  const last = length - 1
  const pause = useCallback(()=>{
    if (timerStart.current!=null) {
      const elapsed = (performance.now()-timerStart.current)/(seconds*1000)
      progress.set(Math.min(1,progress.get()+elapsed))
    }
    setPlaying(false)
  },[progress,seconds])

  useEffect(()=>{
    if (!playing || index === last) return
    function advance() {
      progress.set(0)
      setIndex(index+1)
      if (index+1===last) setPlaying(false)
    }
    const remaining = seconds * (1-progress.get())
    if (!motionEnabled) {
      // Keep Play and Pause useful without running a frame loop.
      timerStart.current = performance.now()
      const timer = setTimeout(advance,remaining*1000)
      return ()=>{
        clearTimeout(timer)
        timerStart.current = null
      }
    }
    const controls = animate(progress.get(), 1, {
      onUpdate:value=>progress.set(value), duration:remaining, ease:'linear', onComplete:advance,
    })
    return ()=>controls.stop()
  },[index,playing,progress,last,restart,seconds,motionEnabled])

  function jump(i, play=false) {
    if (i < 0 || i > last) return
    progress.set(0)
    if (play) setRestart(n=>n+1)
    setIndex(i)
    setPlaying(play && i !== last)
  }

  function toggle() {
    if (index === last) jump(0,true)
    else if (playing) pause()
    else setPlaying(true)
  }
  return {index, playing, progress, jump, toggle, last, pause}
}
