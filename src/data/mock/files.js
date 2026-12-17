const components = 'frontend/src/components'
const services = 'frontend/src/services'
const server = 'backend/src'
const sample = (folder, name, summary, symbols, related, code) => ({
  folder, name, summary, related, code:code.trim(),
  symbols:symbols.map(([name, start, end, info]) => ({name, start, end, info})),
})

export const files = [
  sample(components, 'Login.jsx', 'Shows the sign-in form and opens the dashboard after a successful login.', [
    ['Login', 6, 33, 'This component shows login errors and saves the user after sign-in.'],
    ['handleLogin', 10, 22, 'Reads the form without reloading the page. It waits for authenticateUser, then opens the dashboard or shows an error.'],
  ], ['api.js', 'Dashboard.jsx', 'Login.test.jsx'], `
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authenticateUser } from '../services/api'
import { saveUser } from '../services/session'

export default function Login() {
  const navigate = useNavigate()
  const [error, setError] = useState('')

  async function handleLogin(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const result = await authenticateUser({
      email: form.get('email'),
      password: form.get('password'),
    })
    if (!result.ok) {
      return setError('Invalid email or password')
    }
    saveUser(result.user)
    navigate('/dashboard')
  }

  return (
    <form onSubmit={handleLogin}>
      <h1>Sign in</h1>
      <input name="email" type="email" required />
      <input name="password" type="password" required />
      {error && <p role="alert">{error}</p>}
      <button type="submit">Log in</button>
    </form>
  )
}
`),
  sample(components,'Dashboard.jsx','Displays the current user and loads their profile after sign-in.', [
    ['Dashboard', 5, 14, 'Starts with the saved user and calls getUser when the dashboard opens.'],
  ], ['session.js', 'api.js'], `
import { useEffect, useState } from 'react'
import { getUser } from '../services/api'
import { currentUser } from '../services/session'

export default function Dashboard() {
  const [user, setUser] = useState(currentUser())

  useEffect(() => {
    getUser().then(setUser)
  }, [])

  if (!user) return <p>Loading profile…</p>
  return <h1>Welcome, {user.name}</h1>
}
`),
  sample(components,'Profile.jsx','Displays the details returned by the user API.',[
    ['Profile', 4, 10, 'Calls getUser when the page opens and shows the email address.'],
  ],['api.js','Dashboard.jsx'],`
import { useEffect, useState } from 'react'
import { getUser } from '../services/api'

export default function Profile() {
  const [user, setUser] = useState(null)
  useEffect(() => {
    getUser().then(setUser)
  }, [])
  return <p>{user?.email}</p>
}
`),
  sample(services, 'api.js','Contains the request helpers shared by the login form, dashboard and profile page.', [
    ['authenticateUser', 3, 10, 'Sends credentials to the login endpoint and returns a success flag with the response body.'],
    ['getUser', 12, 15, 'Reads the signed-in user profile from the user endpoint.'],
  ], ['Login.jsx','AuthController.java', 'Profile.jsx'], `
const baseURL = '/api'

export async function authenticateUser(credentials) {
  const response = await fetch(baseURL + '/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })
  return { ok: response.ok, ...await response.json() }
}

export async function getUser() {
  const response = await fetch(baseURL + '/user')
  return response.json()
}
`),
  sample(services,'session.js','Provides access to the current user for the lifetime of the page.',[
    ['saveUser', 3, 5, 'Updates the in-memory user object.'],
    ['currentUser', 7, 9, 'Returns the user saved by the login form.'],
  ],['Login.jsx','Dashboard.jsx'],`
let user = null

export function saveUser(profile) {
  user = profile
}

export function currentUser() {
  return user
}
`),
  sample(server + '/controllers','AuthController.java','Converts login requests into service calls and returns an HTTP result.',[
    ['AuthController', 1, 11, 'Connects the login route to the authentication service.'],
    ['login', 5, 10, 'Maps an authenticated user to a 200 response and an empty result to 401.'],
  ], ['AuthService.java', 'api.js'], `
class AuthController {
    private final AuthService service;

    // POST /api/login
    Response login(Credentials input) {
        var user = service.authenticate(input);
        return user.isPresent()
            ? Response.ok(user.get())
            : Response.unauthorized();
    }
}
`),
  sample(server + '/services','AuthService.java','Looks up the account and checks the password before returning a public profile.',[
    ['AuthService', 1, 11, 'Owns the rules for authenticating a user.'],
    ['authenticate', 5, 10, 'Finds the account by email. Returns a public profile if the password matches, or an empty result if it fails.'],
  ],['AuthController.java','UserRepository.java','AuthServiceTest.java'],`
class AuthService {
    private final UserRepository users;
    private final CredentialVerifier verifier;

    Optional<Profile> authenticate(Credentials input) {
        return users.findByEmail(input.email())
            .filter(user -> verifier.matches(
                input.password(), user.passwordHash()))
            .map(Profile::from);
    }
}
`),
  sample(server + '/repositories','UserRepository.java','Defines how the app looks up a user by email in the sample database.',[
    ['findByEmail', 2, 3, 'Returns the matching user or an empty result when no account is found.'],
  ],['AuthService.java','users.sql'],`
interface UserRepository {
    // Read a single matching account
    Optional<User> findByEmail(String email);
}
`),
  sample('database','users.sql','Shows the sample user lookup performed by the repository.',[
    ['User lookup',1,4,'Selects one account using the indexed email field.'],
  ],['UserRepository.java'],`
SELECT id, name, email, password_hash
FROM users
WHERE email = :email
LIMIT 1;
`),
  sample('tests','Login.test.jsx','Covers the response shown after an unsuccessful login.',[
    ['Login error',1,6,'Verifies that a rejected sign-in leaves the form visible and shows feedback.'],
  ],['Login.jsx','api.js'],`
test('shows a message for a failed login', async () => {
  mockLogin({ ok: false })
  render(<Login />)
  await submitLoginForm()
  expect(screen.getByRole('alert')).toBeVisible()
})
`),
  sample('tests','AuthServiceTest.java','Documents the expected behaviour when an account is unavailable.',[
    ['missingUser',2,6,'Checks that the service returns an empty result for unknown accounts.'],
  ],['AuthService.java'],`
class AuthServiceTest {
    @Test
    void missingUser() {
        var result = service.authenticate(unknownAccount);
        assertTrue(result.isEmpty());
    }
}
`),
]
// Curated cross-references to declarations or call sites in the sample.
export const symbolLinks = {
  'Login.jsx':{
    Login:[['Login.test.jsx',3,'Rendered by test']],
    handleLogin:[['api.js',3,'Calls authenticateUser'],['session.js',3,'Calls saveUser']],
  },
  'Dashboard.jsx':{Dashboard:[['session.js',7,'Reads currentUser'],['api.js',12,'Calls getUser']]},
  'Profile.jsx':{Profile:[['api.js',12,'Calls getUser']]},
  'api.js':{
    authenticateUser:[['Login.jsx',13,'Called by handleLogin'],['AuthController.java',5,'POST /api/login']],
    getUser:[['Dashboard.jsx',9,'Called by Dashboard'],['Profile.jsx',7,'Called by Profile']],
  },
  'session.js':{saveUser:[['Login.jsx',20,'Saved after login']], currentUser:[['Dashboard.jsx',6,'Read by Dashboard']]},
  'AuthController.java':{login:[['AuthService.java',5,'Calls authenticate'],['api.js',4,'Request from client']]},
  'AuthService.java':{authenticate:[['AuthController.java',6,'Called by login'],['UserRepository.java',3,'Calls findByEmail']]},
  'UserRepository.java':{findByEmail:[['AuthService.java',6,'Called by authenticate'],['users.sql',1,'Sample lookup']]},
}

export const getFile = name => files.find(f => f.name === name) || files[0]
export const filePath = name => getFile(name).folder + '/' + name
export const codeURL = (name, line) => '/code-explorer?file=' + name + (line ? '&line=' + line : '')
