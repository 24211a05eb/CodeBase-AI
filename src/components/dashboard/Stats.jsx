import { Link } from 'react-router-dom'
import { metrics } from '../../data/mock/repositories'
import { useWorkspace } from '../../hooks/workspace'

const destinations = {total:'/repositories',files:'/code-explorer',functions:'/function-flow',dependencies:'/dependencies'}

export default function Stats() {
  const { repos } = useWorkspace()
  return <section className="portfolio-stats" aria-label="Totals across sample projects">
    {metrics.map(({title,key,icon:Icon}) => {
      const count = key==='total' ? repos.length : repos.reduce((sum,repo)=>sum+repo[key],0)
      return <Link key={key} to={destinations[key]} title={title+' across all sample projects'}>
        <Icon/><span>{title}</span><strong>{count.toLocaleString('en-US')}</strong>
      </Link>
    })}
  </section>
}
