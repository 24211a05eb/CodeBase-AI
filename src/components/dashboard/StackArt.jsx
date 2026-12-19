import { Link } from 'react-router-dom'
import { Atom, Braces, Coffee } from 'lucide-react'
import { codeURL } from '../../data/mock/files'

const stops = [
  ['Login.jsx',13,Atom],
  ['api.js',4,Braces],
  ['AuthService.java',6,Coffee],
]

export default function StackArt() {
  return <nav className="ridge" aria-label="Sample login source files">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M14 65 Q29 66 46 41 T81 54" pathLength="100"/>
      <path className="pulse" d="M14 65 Q29 66 46 41 T81 54" pathLength="100"/>
    </svg>
    {stops.map(([file,line,Icon])=>
      <Link key={file} to={codeURL(file,line)} title={'Open '+file+' at line '+line}>
        <span><Icon/>{file}</span>
      </Link>)}
  </nav>
}
