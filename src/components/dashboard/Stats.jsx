import { useEffect, useRef } from 'react'
import { animate, motion, useInView, useReducedMotion } from 'motion/react'
import { metrics } from '../../data/mock/repositories'
import { useWorkspace } from '../../hooks/workspace'
import { Tile } from '../common/UI'

function Counter({ value, enabled }) {
  const ref = useRef()
  const visible = useInView(ref, {once:true})
  useEffect(() => {
    if (!visible) return
    if (!enabled) {
      ref.current.textContent = value.toLocaleString('en-US')
      return
    }
    const controls = animate(0, value, { duration:0.75, ease:'easeOut',
      onUpdate: v => { if (ref.current) ref.current.textContent = Math.round(v).toLocaleString('en-US') } })
    return () => controls.stop()
  }, [visible, value, enabled])
  return <strong ref={ref}>{value.toLocaleString('en-US')}</strong>
}

function Sparkline({ points, id, enabled }) {
  const y = i => 43 - points[i]
  const path = points.reduce((d,v,i) => i ? d + ` C${i*10-5} ${y(i-1)},${i*10-5} ${y(i)},${i*10} ${y(i)}` : 'M0 ' + y(0), '')
  return <svg className="sparkline" viewBox="0 0 110 44" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
      <stop stopColor="currentColor" stopOpacity=".31"/><stop offset="1" stopColor="currentColor" stopOpacity="0"/>
    </linearGradient></defs>
    <path d={path+' V44 H0 Z'} fill={`url(#${id})`}/>
    <motion.path d={path} initial={{pathLength:enabled ? 0 : 1}} animate={{pathLength:1}} transition={{duration:.85}}
      stroke="currentColor" fill="none" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" strokeWidth="2"/>
    <circle cx="110" cy={y(points.length-1)} r="3" fill="currentColor" stroke="var(--panel)" strokeWidth="1.3"/>
  </svg>
}

export default function Stats() {
  const { repos, prefs } = useWorkspace()
  const enabled = !useReducedMotion() && prefs.motion
  return <motion.div className="stats" initial="off" animate="on" variants={{on:{transition:{staggerChildren:enabled ? .065 : 0}}}}>
    {metrics.map(({title,key,icon,color,points}) =>
      <motion.article key={key} className={'card stat ' + color}
        variants={{off:{opacity:0,y:10},on:{opacity:1,y:0}}} whileHover={enabled ? {y:-2} : undefined}>
        <div><Tile icon={icon} color={color}/><span>{title}</span></div>
        <div><Counter enabled={enabled} value={key === 'total' ? repos.length : repos.reduce((t,r) => t + r[key],0)}/>
          <Sparkline id={key} points={points} enabled={enabled}/></div>
      </motion.article>)}
  </motion.div>
}
