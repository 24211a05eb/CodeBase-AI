import { FileCode2, Braces } from 'lucide-react'
import { connection, node } from './graphs'
import { getFile } from './files'

const file = (name,x,y) => node(name,name,'File',FileCode2,'blue',x,y,getFile(name).summary,name,1)
function fn(name,source,x,y) {
  const {start,info} = getFile(source).symbols.find(s=>s.name===name)
  return node(name,name+'()','Function',Braces,'purple',x,y,info,source,start)
}
export const dependencies = [
  file('Login.jsx',0,0), fn('handleLogin','Login.jsx',356,0), file('session.js',712,0),
  file('Dashboard.jsx',0,178), file('api.js',356,178), fn('authenticateUser','api.js',712,178),
  file('Profile.jsx',0,356), fn('getUser','api.js',356,356), file('AuthController.java',712,356),
  file('UserRepository.java',0,534), file('AuthService.java',356,534), fn('authenticate','AuthService.java',712,534),
]
export const dependencyLinks = [
  connection('Login.jsx','handleLogin','defines','The login page defines the function that handles a submitted form.','handleLogin(event)', [['Login.jsx',10],['Login.jsx',25]]),
  connection('handleLogin','session.js','uses','After sign-in, the handler saves the profile for the current session.','saveUser()', [['Login.jsx',20],['session.js',3]]),
  connection('handleLogin','api.js','uses','The handler uses the API client to check the submitted details.','authenticateUser()', [['Login.jsx',13],['api.js',3]]),
  connection('Dashboard.jsx','api.js','imports','The dashboard imports a helper to load the signed-in user.','getUser()', [['Dashboard.jsx',2],['Dashboard.jsx',9],['api.js',12]]),
  connection('Profile.jsx','api.js','imports','The profile page imports a helper to load the user’s email address.','getUser()', [['Profile.jsx',2],['Profile.jsx',7],['api.js',12]]),
  connection('api.js','authenticateUser','exports','The API client makes its sign-in helper available to other files.','authenticateUser()', [['api.js',3]]),
  connection('api.js','getUser','exports','The API client makes its profile helper available to other files.','getUser()', [['api.js',12]]),
  connection('authenticateUser','AuthController.java','sends request','The client sends the login details to the server’s login endpoint.','POST /api/login', [['api.js',4],['AuthController.java',5]]),
  connection('AuthController.java','authenticate','calls','The controller calls the service to check the email and password.','service.authenticate(input)', [['AuthController.java',6],['AuthService.java',5]]),
  connection('authenticate','AuthService.java','part of','The sign-in method is defined inside the AuthService class.','authenticate()', [['AuthService.java',5],['AuthService.java',1]]),
  connection('AuthService.java','UserRepository.java','uses','The service asks the repository for the account matching this email.','findByEmail()', [['AuthService.java',6],['UserRepository.java',3]]),
  connection('Login.jsx','api.js','imports','The login page imports the sign-in helper from the API client.','authenticateUser()', [['Login.jsx',3],['api.js',3]]),
  connection('handleLogin','authenticateUser','calls','The handler sends the form values to the sign-in helper and waits for the result.','authenticateUser()', [['Login.jsx',13],['api.js',3]]),
]
