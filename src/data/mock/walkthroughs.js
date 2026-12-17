import { filePath, getFile } from './files'

// Only this adapter needs the sample files. The player consumes plain step objects.
function prepare(steps) {
  return steps.map(({sourceRef, ...step}, i) => {
    const [fileName, start, end, highlight] = sourceRef
    const codeSnippet = getFile(fileName).code.split('\n').slice(start - 1, end).join('\n')
    return {
      stepNumber:i + 1, ...step, fileName, filePath:filePath(fileName),
      codeSnippet, lineRange:{start, end}, highlight,
    }
  })
}

function loginSteps(failed) {
  return prepare([
    {
      title:'You click Log in',
      simple:'The button submits the form. React hands the click to a function called handleLogin, just like ringing a bell to get someone’s attention.',
      technical:'The submit button triggers the form’s onSubmit event. React passes the event to handleLogin. Required fields must pass browser validation first.',
      sourceRef:['Login.jsx',25,31,25], functionName:'Login()',
      source:'visitor', destination:'form', animationType:'event', label:'Submit',
    },
    {
      title:'The form collects your details',
      simple:'The page stays open while the form reads your email and password. It puts them together in one bundle for the next function.',
      technical:'handleLogin(event) prevents the default page reload, reads FormData from event.currentTarget and awaits authenticateUser with an email and password object.',
      sourceRef:['Login.jsx',10,16,12], functionName:'handleLogin(event)',
      source:'form', destination:'client', animationType:'call', label:'Form data',
    },
    {
      title:'The browser sends a request',
      simple:'An API is like a waiter. It takes your order to the kitchen and brings the result back. Here, the browser asks the server to check your login.',
      technical:'authenticateUser(credentials) serialises the form values as JSON. The sample calls fetch with POST /api/login and waits for the server to respond.',
      sourceRef:['api.js',3,9,4], functionName:'authenticateUser(credentials)',
      source:'client', destination:'server', animationType:'request', label:'POST /api/login',
    },
    {
      title:'The server receives the form',
      simple:'The controller is the server’s front desk. It takes the request and hands the details to the part that checks your account.',
      technical:'AuthController.login(Credentials input) delegates to service.authenticate(input). The method uses the returned optional profile to choose an HTTP response.',
      sourceRef:['AuthController.java',4,10,6], functionName:'AuthController.login(input)',
      source:'server', destination:'service', animationType:'call', label:'Credentials',
    },
    {
      title:'The service checks the account',
      simple:'AuthService asks UserRepository to find your account by email. It then checks whether the password matches. The repository is the part that looks up saved information.',
      technical:'users.findByEmail returns an Optional<User>. The verifier checks the supplied password against the stored hash when a user exists. A match maps to a Profile. A missing account or mismatch yields an empty result.',
      sourceRef:['AuthService.java',5,10,6], functionName:'AuthService.authenticate(input)',
      related:['UserRepository.java',3,'findByEmail(email)'],
      source:'service', destination:'repository', animationType:'lookup', label:'Find by email',
    },
    {
      title:failed ? 'The server rejects the login' : 'The server sends back a profile',
      simple:failed ? 'The details did not match. The server sends back 401, a number that tells the browser the sign-in failed.' : 'The details match. The server returns a public profile and the number 200, which means the request succeeded.',
      technical:'The controller returns Response.ok(user.get()) or Response.unauthorized(). The API client combines response.ok with the parsed JSON body for handleLogin.',
      sourceRef:['AuthController.java',5,10,failed ? 9 : 8], functionName:'AuthController.login(input)',
      related:['api.js',9,'authenticateUser(credentials)'],
      source:'server', destination:'client', animationType:failed ? 'error' : 'response', label:failed ? '401 Unauthorized' : '200 OK',
    },
    {
      title:failed ? 'The form shows an error' : 'The dashboard opens',
      simple:failed ? 'You stay on the sign-in page. A message asks you to check your email or password so you can try again.' : 'The browser remembers the signed-in user and opens the dashboard. If sign-in fails, the form shows a message instead.',
      technical:failed ? 'When result.ok is false, handleLogin returns early after setError. The form displays the message in an alert. Neither saveUser nor navigate runs.' : 'handleLogin passes result.user to saveUser, which stores the profile in memory. navigate changes the route to /dashboard. This sample does not persist the session across a reload.',
      sourceRef:['Login.jsx',17,22,failed ? 18 : 21], functionName:'handleLogin(event)',
      related:failed ? ['Login.jsx',29,'Error message'] : ['session.js',3,'saveUser(profile)'],
      source:'client', destination:failed ? 'error' : 'dashboard', animationType:failed ? 'error' : 'update', label:failed ? 'Show message' : 'Open dashboard',
    },
  ])
}

const profile = prepare([
  {
    title:'The dashboard asks for a profile',
    simple:'The dashboard starts with the user it remembers. When it appears on screen, it asks for a fresh copy of the user’s details.',
    technical:'Dashboard initialises state with currentUser(). Its useEffect calls getUser() and passes the resolved value to setUser. Profile.jsx uses the same client independently.',
    functionName:'Dashboard()', sourceRef:['Dashboard.jsx',5,11,9], related:['Profile.jsx',7,'Profile()'],
    source:'dashboard', destination:'client', animationType:'call', label:'getUser()',
  },
  {
    title:'The shared client requests the data',
    simple:'Both pages use the same helper. Think of it as a shared address book that knows where to ask for the current user.',
    technical:'getUser() uses fetch with the default GET method. It returns the parsed JSON from /api/user. The sample contains no server implementation for this endpoint.',
    functionName:'getUser()', sourceRef:['api.js',12,15,13],
    source:'client', destination:'api', animationType:'request', label:'GET /api/user',
  },
  {
    title:'The page displays the result',
    simple:'When the details arrive, the dashboard can greet the user by name. The separate Profile page uses the same helper to show an email address.',
    technical:'getUser().then(setUser) updates React state. Dashboard renders user.name when the user is available. Profile reads user?.email. Neither component calls the other.',
    functionName:'Dashboard()', sourceRef:['Dashboard.jsx',8,14,13], related:['Profile.jsx',9,'Profile()'],
    source:'client', destination:'dashboard', animationType:'update', label:'User details',
  },
])

export const walkthroughs = {login:loginSteps(false), failure:loginSteps(true), profile}
