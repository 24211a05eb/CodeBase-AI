import { metrics } from '../../data/mock/repositories'
import { useWorkspace } from '../../hooks/workspace'
import { Tile, Tooltip } from '../common/UI'

const definitions = {
  total:'Projects saved in this browser, including demos.',
  files:'Sample source files across these projects.',
  functions:'Named blocks of code that perform a task.',
  dependencies:'Links between files or functions that use each other.',
}

function Sparkline({ points, id }) {
  const y = i => 43 - points[i]
  const path = points.reduce((d,v,i) => i ? d + ` C${i*10-5} ${y(i-1)},${i*10-5} ${y(i)},${i*10} ${y(i)}` : 'M0 ' + y(0), '')
  return <svg className="sparkline" viewBox="0 0 110 44" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
      <stop stopColor="currentColor" stopOpacity=".31"/><stop offset="1" stopColor="currentColor" stopOpacity="0"/>
    </linearGradient></defs>
    <path d={path+' V44 H0 Z'} fill={`url(#${id})`}/>
    <path d={path}
      stroke="currentColor" fill="none" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" strokeWidth="2"/>
    <circle cx="110" cy={y(points.length-1)} r="3" fill="currentColor" stroke="var(--panel)" strokeWidth="1.3"/>
  </svg>
}

export default function Stats() {
  const { repos } = useWorkspace()
  return <section aria-label="Workspace totals">
    <div className="stats">
      {metrics.map(({title,key,icon,color,points}) => {
        const count = key==='total' ? repos.length : repos.reduce((sum,repo)=>sum+repo[key],0)
        return <article key={key} className={'card stat '+color}>
          <div><Tile icon={icon} color={color}/><Tooltip text={definitions[key]}>
            <span tabIndex={0} aria-label={title+'. '+definitions[key]}>{title}</span>
          </Tooltip></div>
          <div><strong>{count.toLocaleString('en-US')}</strong><Sparkline id={key} points={points}/></div>
        </article>
      })}
    </div>
    <p className="chart-note">Totals include all sample projects. The small charts show example trends.</p>
  </section>
}
