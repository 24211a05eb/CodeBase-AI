import { Monitor, Waypoints, Server, KeyRound, Database, Cloud, MousePointerClick, Braces, ShieldCheck, FileCode2 } from 'lucide-react'

export function node(id, title, type, icon, color, x, y, info, file, line, fields) {
  return { id, title, type, icon, color, x, y, info, file, line, fields }
}
export const sequence = nodes => nodes.slice(1).map((n,i) => [nodes[i].id,n.id])

export const architecture = [
  node('web','Frontend','React · Vite',Monitor,'frontend',0,0,'Renders the login form and user dashboard. It communicates with the API using the shared request client.','Login.jsx',6,{'Entry point':'Login.jsx','State':'React hooks'}),
  node('api','API Layer','HTTP · JSON',Waypoints,'cyan',312,0,'Routes requests to the matching controller and serialises results for the client.','api.js',3,{'Routes':'/api/login, /api/user','Format':'JSON'}),
  node('services','Backend Services','Java · Services',Server,'backend',312,225,'Applies business rules to account and profile requests before accessing stored data.','AuthController.java',5,{'Service':'User profiles'}),
  node('auth','Authentication','Identity · Sessions',KeyRound,'backend',624,0,'Checks submitted credentials and returns a public user profile after successful login.','AuthService.java',5,{'Method':'authenticate()'}),
  node('db','Database','SQL · Users',Database,'database',624,225,'Stores user accounts and supports profile lookup by email address.','users.sql',1,{'Table':'users'}),
  node('external','External Services','Email · Events',Cloud,'purple',0,225,'Receives account event notifications from the service layer in this sample architecture.',null,null,{'Integration':'Email delivery'}),
]
export const architectureEdges = [['web','api'],['api','services'],['api','auth'],['services','external'],['services','db'],['auth','db']]

export const functions = [
  node('component','Login Component','React component',Monitor,'frontend',0,0,'The login form binds its submit event to handleLogin.','Login.jsx',25,{'Event':'onSubmit'}),
  node('handle','handleLogin()','Event handler',MousePointerClick,'frontend',312,0,'Reads the submitted values and waits for the authentication result.','Login.jsx',10,{'Input':'Form event','Calls':'authenticateUser()'}),
  node('request','authenticateUser()','API client',Braces,'cyan',624,0,'Sends the form data to the login endpoint in this example.','api.js',3,{'Request':'POST /api/login'}),
  node('controller','AuthController','Controller method',FileCode2,'backend',624,205,'Accepts a credentials object and delegates verification to AuthService.','AuthController.java',5,{'Method':'login(input)'}),
  node('service','AuthService','Service method',ShieldCheck,'backend',312,205,'Looks up the user and checks the supplied credentials.','AuthService.java',5,{'Method':'authenticate(input)'}),
  node('db','Database','Repository query',Database,'database',0,205,'The repository retrieves a matching account. The result returns to the service for verification.','users.sql',1,{'Query':'findByEmail(email)'}),
]
