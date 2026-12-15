import { Monitor, MousePointerClick, ArrowRightLeft, Server, ShieldCheck, FileSearch, Database, CircleCheck, CircleAlert, LayoutDashboard } from 'lucide-react'
import { node } from './graphs'

export const lanes = [
  {id:'client-lane',x:-22,title:'Frontend',color:'frontend'},
  {id:'api-lane',x:282,title:'API',color:'cyan'},
  {id:'server-lane',x:586,title:'Backend',color:'backend'},
]

export function loginMapping(failed) {
  const status = failed ? '401 Unauthorized' : '200 OK'
  const body = failed ? '{ "message": "Invalid credentials" }' : '{ "user": { "name": "Sam" } }'
  return [
    node('form','Login.jsx','Component',Monitor,'frontend',0,0,'The user submits the login form. React dispatches the submit event to the form handler.','Login.jsx',25,{'UI event':'Click Log in → onSubmit',Handler:'handleLogin(event)'}),
    node('handler','handleLogin()','Event handler',MousePointerClick,'frontend',0,154,'The handler collects the email and password, then calls the shared API client.','Login.jsx',10,{Calls:'authenticateUser()',Input:'email, password'}),
    node('post','POST /api/login','HTTP request',ArrowRightLeft,'cyan',304,154,'The client prepares the example JSON request. No network request is made.','api.js',3,{
      Method:'POST',Endpoint:'/api/login','Content-Type':'application/json',Body:'{ "email": "sam@example.com", "password": "••••••" }'}),
    node('controller','AuthController.java','Controller',Server,'backend',608,0,'The controller receives the credentials and delegates verification to the service.','AuthController.java',5,{Method:'login(Credentials input)',Calls:'service.authenticate(input)'}),
    node('service','AuthService.java','Service',ShieldCheck,'backend',608,144,'The service requests the stored account to compare the submitted credentials.','AuthService.java',5,{Method:'authenticate()',Calls:'users.findByEmail()'}),
    node('repository','UserRepository.java','Repository',FileSearch,'backend',608,288,'The repository resolves the account lookup to a query against the users table.','UserRepository.java',3,{Method:'findByEmail(email)',Returns:'Optional<User>'}),
    node('database','Database','SQL lookup',Database,'database',608,432,'The database returns the matching row. The service ' + (failed ? 'rejects the incorrect password.' : 'verifies the password and builds a public profile.'),'users.sql',1,{Table:'users',Operation:'SELECT by email',Verification:failed?'Failed':'Passed'}),
    node('response','API Response',status,failed?CircleAlert:CircleCheck,failed?'red':'success',304,432,'The controller maps the service result to an HTTP response for the client.','AuthController.java',failed?9:8,{Status:status,Response:body,Handler:'handleLogin()'}),
    failed ? node('error','Error UI','Sign-in failed',CircleAlert,'red',0,432,'The login form stays open and displays an inline error. The user can try again.','Login.jsx',18,{Status:status,Handler:'setError()',Message:'Invalid email or password'})
      : node('dashboard','Dashboard.jsx','Signed in',LayoutDashboard,'success',0,432,'The client saves the public profile and opens the dashboard.','Login.jsx',21,{Status:status,Handler:'saveUser() → navigate()',Result:'/dashboard → Welcome, Sam'}),
  ]
}
