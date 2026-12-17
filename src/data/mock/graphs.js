import { Monitor, Waypoints, Server, KeyRound, Database, Cloud, MousePointerClick, Braces, ShieldCheck, FileCode2 } from 'lucide-react'

export function node(id, title, type, icon, color, x, y, info, file, line, fields) {
  return { id, title, type, icon, color, x, y, info, file, line, fields }
}
// References point to the bundled sample source. Omit them when only the diagram documents a link.
export function connection(source, target, label, explanation, method, refs = [], inferred = false) {
  return {id:source+'-'+target, source, target, label, explanation, method, refs, inferred}
}

export const architecture = [
  node('web','Frontend','React · Vite',Monitor,'frontend',0,0,'Shows the login form and dashboard. Both use the same helper to contact the server.','Login.jsx',6,{'Entry point':'Login.jsx','State':'React hooks'}),
  node('api','API Layer','HTTP · JSON',Waypoints,'cyan',356,0,'Sends requests to the server and reads its replies as JSON, a format for sharing data.','api.js',3,{'Routes':'/api/login, /api/user','Format':'JSON'}),
  node('services','Backend Services','Java · Services',Server,'backend',356,225,'Handles account requests and asks the sign-in service to check login details.','AuthController.java',5,{'Service':'User profiles'}),
  node('auth','Authentication','Identity · Sessions',KeyRound,'backend',712,0,'Checks the email and password. If they match, it returns a public profile.','AuthService.java',5,{'Method':'authenticate()'}),
  node('db','Database','SQL · Users',Database,'database',712,225,'Stores user accounts and supports profile lookup by email address.','users.sql',1,{'Table':'users'}),
  node('external','External Services','Email · Events',Cloud,'purple',0,225,'The diagram includes an email service. The sample code does not show how messages are sent.',null,null,{'Integration':'Email delivery'}),
]
export const architectureEdges = [
  connection('web','api','uses','The login page uses the shared API client to send the form details.','authenticateUser()', [['Login.jsx',13],['api.js',3]]),
  connection('api','services','sends','The API client sends the email and password to the login controller.','POST /api/login', [['api.js',4],['AuthController.java',5]]),
  connection('api','auth','uses','The login request reaches the sign-in service through the controller.','login() → authenticate()', [['AuthController.java',6],['AuthService.java',5]]),
  connection('services','external','notifies','The architecture suggests that account events can trigger emails. The sample has no email implementation.', null, [], true),
  connection('services','db','reads','The backend looks up accounts through the user repository.','findByEmail()', [['AuthService.java',6],['UserRepository.java',3],['users.sql',1]]),
  connection('auth','db','looks up','The sign-in service looks for the account with this email address.','findByEmail()', [['AuthService.java',6],['users.sql',3]]),
]

export const functions = [
  node('component','Login Component','React component',Monitor,'frontend',0,0,'Submitting the form runs handleLogin.','Login.jsx',25,{'Event':'onSubmit'}),
  node('handle','handleLogin()','Event handler',MousePointerClick,'frontend',356,0,'Reads the submitted values and waits for the authentication result.','Login.jsx',10,{'Input':'Form event','Calls':'authenticateUser()'}),
  node('request','authenticateUser()','API client',Braces,'cyan',712,0,'Sends the form data to the login endpoint in this example.','api.js',3,{'Request':'POST /api/login'}),
  node('controller','AuthController','Controller method',FileCode2,'backend',712,205,'Passes the login details to AuthService for checking.','AuthController.java',5,{'Method':'login(input)'}),
  node('service','AuthService','Service method',ShieldCheck,'backend',356,205,'Looks up the user and checks the supplied credentials.','AuthService.java',5,{'Method':'authenticate(input)'}),
  node('db','Database','Repository query',Database,'database',0,205,'The database looks up the account by email. The service checks the result.','users.sql',1,{'Query':'findByEmail(email)'}),
]

export const functionLinks = [
  connection('component','handle','triggers','Submitting the form runs its login handler.','onSubmit → handleLogin()', [['Login.jsx',25],['Login.jsx',10]]),
  connection('handle','request','calls','The handler passes the email and password to the API client.','authenticateUser()', [['Login.jsx',13],['api.js',3]]),
  connection('request','controller','sends request','The API client sends a login request to the controller.','POST /api/login', [['api.js',4],['AuthController.java',5]]),
  connection('controller','service','calls','The controller asks the service to check the login details.','service.authenticate(input)', [['AuthController.java',6],['AuthService.java',5]]),
  connection('service','db','reads','The service uses the user repository to find the account by email.','users.findByEmail()', [['AuthService.java',6],['UserRepository.java',3],['users.sql',1]]),
]
