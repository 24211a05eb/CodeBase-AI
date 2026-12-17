import { Link } from 'react-router-dom'
import { FileCode2 } from 'lucide-react'
import { CodeBlock, CopyCode } from '../common/CodeBlock'
import { codeURL } from '../../data/mock/files'

export default function Snippet({file, code, start, end, highlight, path}) {
  return <div className="snippet">
    <div><Link to={codeURL(file,highlight || start)} title={path}>
      <FileCode2/><span>{file} · L{start}{end !== start && '–'+end}</span>
    </Link><CopyCode code={code}/></div>
    <CodeBlock code={code} language={file.split('.').pop()} start={start} line={highlight} wrap/>
  </div>
}
