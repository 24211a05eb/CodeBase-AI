import { useEffect, useState } from 'react'
import { animate, useMotionValue } from 'motion/react'

// The graph and the lesson share one clock. Pausing retains the fraction
// completed, while selecting a different step starts that step from zero.
export function usePlayback(length, seconds, start = 0) {
  const [index,setIndex] = useState(start)
  const [playing,setPlaying] = useState(false)
  const [restart,setRestart] = useState(0)
  const progress = useMotionValue(0)
  const last = length - 1

  useEffect(()=>{
    if (!playing || index === last) return
    const controls = animate(progress.get(), 1, {
      onUpdate:value=>progress.set(value),
      duration:seconds * (1-progress.get()), ease:'linear',
      onComplete:()=>{
        progress.set(0)
        setIndex(index+1)
        if (index+1===last) setPlaying(false)
      },
    })
    return ()=>controls.stop()
  },[index,playing,progress,last,restart,seconds])

  function jump(i, play=false) {
    if (i < 0 || i > last) return
    progress.set(0)
    if (play) setRestart(n=>n+1)
    setIndex(i)
    setPlaying(play && i !== last)
  }

  function toggle() {
    if (index === last) jump(0,true)
    else setPlaying(v=>!v)
  }
  return {index, playing, progress, jump, toggle, last, pause:()=>setPlaying(false)}
}
