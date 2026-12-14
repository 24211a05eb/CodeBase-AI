import { getFile } from './files'

export const questions = [
  'Where is authentication implemented?',
  'Explain the login flow.',
  'Which components call the user API?',
  'What happens when the login button is clicked?',
  'Which files depend on the user service?',
]

const answers = [
  ['Authentication is split between the API client and two Java classes. AuthController.login accepts the request. AuthService.authenticate looks up the account by email, verifies the credentials and returns a public profile. An empty result becomes a 401 response.', [['AuthService.java',5,10],['AuthController.java',5,10],['api.js',3,10]]],
  ['The login form calls handleLogin, which passes the email and password to authenticateUser. The API client posts to /api/login. AuthController delegates to AuthService, which queries UserRepository. A matching user opens the dashboard. Otherwise, the form displays an error.',[['api.js',3,10],['Login.jsx',10,22],['AuthController.java',5,10],['AuthService.java',5,10],['UserRepository.java',2,3]]],
  ['Dashboard and Profile both call getUser from an effect when they mount. The shared client in api.js makes the GET request to /api/user. The login form uses the separate login endpoint.',[['Dashboard.jsx',5,14],['Profile.jsx',4,10],['api.js',12,15]]],
  ['Clicking Log in submits the form. The handleLogin function prevents a page reload, reads the two fields and awaits authenticateUser. A failed result sets an inline error. A successful result saves the user and navigates to /dashboard.',[['Login.jsx',10,22],['Login.jsx',25,31],['api.js',3,10]]],
  ['The client-side user service is in api.js. Dashboard.jsx and Profile.jsx depend on getUser for profile data. Login.jsx imports authenticateUser from the same module. Check all three consumers when changing response fields.',[['api.js',12,15],['Dashboard.jsx',5,10],['Profile.jsx',4,9],['Login.jsx',10,17]]],
]
export function responseFor(question, context) {
  const text = question.toLowerCase()
  const found = getFile(context)
  if (context && text.includes(context.toLowerCase())) {
    const s = found.symbols.at(-1)
    return {body:found.summary+' '+s.info, refs:[[found.name,s.start,s.end],...found.related.map(n=>[n,1,1])]}
  }
  const index = /depend|user service/.test(text) ? 4 : /button|click|submit/.test(text) ? 3 :
    /profile|user api|components|getuser/.test(text) ? 2 : /flow|login|sign.in/.test(text) ? 1 :
    /auth|credentials|password/.test(text) ? 0 : -1
  if (index < 0) return {body:'This demo has prepared answers about authentication, login events and the user API. Choose a suggested question to explore one of those paths.',refs:[]}
  const [body,refs] = answers[index]
  return {body,refs}
}
