const baseURL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, '')
const apiModes = { simple:'BEGINNER', developer:'DEVELOPER', visual:'VISUAL' }

function visualSteps(steps) {
  if (!Array.isArray(steps) || !steps.length) throw new Error('The walkthrough is missing. Please retry.')
  return steps.map((step, index) => {
    if (step?.stepNumber !== index+1 || ![step.title, step.simpleExplanation, step.technicalExplanation,
      step.animationType].every(value => typeof value === 'string' && value.trim())) {
      throw new Error('The walkthrough is incomplete. Please retry.')
    }
    return {
      stepNumber:step.stepNumber, title:step.title,
      simple:step.simpleExplanation, technical:step.technicalExplanation,
      codeSnippet:typeof step.codeSnippet === 'string' ? step.codeSnippet : null,
      animationType:step.animationType,
      source:'concept', destination:'result',
      sourceLabel:step.sourceLabel || 'Start', destinationLabel:step.destinationLabel || 'Result',
      label:'Step '+step.stepNumber,
    }
  })
}

export async function askGemini(question, mode, signal) {
  const timeout = AbortSignal.timeout(45000)
  let response, data
  try {
    response = await fetch(baseURL+'/api/ai/chat', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({question, mode:apiModes[mode]}),
      signal:AbortSignal.any([signal,timeout]),
    })
    data = await response.json()
  } catch {
    if (timeout.aborted) throw new Error('The request timed out. Please try again.')
    throw new Error('Cannot reach the chat API. Check that Spring Boot is running at '+baseURL+' and allows this Vite address.')
  }
  if (!response.ok) {
    throw new Error(typeof data?.message === 'string' ? data.message : 'The chat API could not answer. Please retry.')
  }
  if (data?.mode !== apiModes[mode] || typeof data.answer !== 'string' || !data.answer.trim()) {
    throw new Error('The chat API returned an incomplete answer. Please retry.')
  }
  return { body:data.answer, steps:mode==='visual' ? visualSteps(data.steps) : undefined }
}
