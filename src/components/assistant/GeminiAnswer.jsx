import { PlayCircle, Sparkles } from 'lucide-react'
import { Tile } from '../common/UI'
import { CopyCode } from '../common/CodeBlock'

export function ExampleCode({code}) {
  return <div className="snippet">
    <div>Illustrative code<CopyCode code={code}/></div>
    <pre className="example-code"><code>{code}</code></pre>
  </div>
}

export default function GeminiAnswer({answer, mode, busy, generate, showVisual}) {
  const active = answer.responses[mode] ? mode : answer.lastMode
  const {body} = answer.responses[active]
  return <div className="answer">
    <Tile icon={Sparkles}/>
    <div className="min-w-0 flex-1">
      <strong>Gemini · {{simple:'Simple',developer:'Developer',visual:'Visual overview'}[active]}</strong>
      {body.split(/```[^\n`]*\n([\s\S]*?)```/g).map((part,index)=>index%2
        ? <ExampleCode key={index} code={part.trimEnd()}/>
        : part.trim() && <p key={index}>{part.trim()}</p>)}
      <div className="answer-actions">
        {active!==mode && <button className="watch-explanation" disabled={busy} onClick={generate}>
          <Sparkles/>{mode==='simple' ? 'Explain simply' : 'Get developer explanation'}
        </button>}
        <button className="watch-explanation" disabled={busy} onClick={showVisual}>
          <PlayCircle/>{answer.responses.visual ? 'View walkthrough' : 'Visual Explain'}
        </button>
      </div>
    </div>
  </div>
}
