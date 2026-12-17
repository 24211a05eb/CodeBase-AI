import { files } from './files'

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
const simpleAnswers = [
  'The login check lives in AuthService.java. Think of it as the person checking tickets at a door.\n\nAuthController takes the request. AuthService looks up the email and checks the password. If both match, the app gets a profile it can display.',
  'The form collects your email and password. An API is like a waiter who carries your request to the kitchen and brings the answer back.\n\nHere, the server checks your details. If they match, the dashboard opens. Otherwise, the form shows an error.',
  'Dashboard and Profile both ask for your saved details when they open. They share a helper called getUser, so neither page needs to know where to find the data.\n\nDashboard uses your name for the greeting. Profile shows your email.',
  'Clicking Log in hands the form to handleLogin. A handler is simply a function that runs when something happens.\n\nIt sends the email and password for checking without reloading the page. If they match, you see the dashboard. Otherwise you stay on the form and see an error.',
  'Dashboard.jsx and Profile.jsx both use getUser to read your details. It is like two pages sharing one address book.\n\nLogin.jsx uses the same file, api.js, for a different job. It calls authenticateUser to sign you in.',
]

export function responseFor(question, context) {
  const text = question.toLowerCase()
  const found = files.find(file=>file.name === context || text.includes(file.name.toLowerCase()))
  if (found && text.includes(found.name.toLowerCase())) {
    const s = found.symbols.at(-1)
    const profile = ['Profile.jsx','Dashboard.jsx'].includes(found.name)
    const walkthrough = profile ? 'profile' : found.folder==='tests' ? null : 'login'
    return {body:found.summary+' '+s.info, simple:found.summary, walkthrough,
      refs:[[found.name,s.start,s.end],...found.related.map(n=>[n,1,1])]}
  }
  // Only match supported topics. A word like “button” or “flow” on its own
  // should never present the login lesson as an answer about a different feature.
  const login = /login|log[ -]in|sign[ -]?in|authenticat|authservice|authcontroller|credential|password|\b401\b/.test(text)
  const user = /user (api|service)|getuser|\/api\/user|profile|dashboard/.test(text)
  let index = -1
  if (login) {
    index = /button|click|submit/.test(text) ? 3 : /login|log[ -]in|sign[ -]?in/.test(text) ? 1 : 0
  } else if (user) {
    index = /depend|user service/.test(text) ? 4 : 2
  } else if (/^(?:what is (?:an |the )?|explain (?:an |the )?)?api[?.! ]*$/.test(text)) {
    index = 1
  }
  if (index < 0) return {body:'This demo has prepared answers about authentication, login events and the user API. Choose a suggested question to explore one of those paths.',refs:[]}
  const [body,refs] = answers[index]
  const walkthrough = [2,4].includes(index) ? 'profile' : /fail|wrong|401|invalid|incorrect|error/.test(text) ? 'failure' : 'login'
  return {body,refs,simple:simpleAnswers[index],walkthrough}
}
