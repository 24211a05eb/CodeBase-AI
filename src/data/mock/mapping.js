import { Monitor, MousePointerClick, ArrowRightLeft, Server, ShieldCheck, FileSearch, Database, CircleCheck, CircleAlert, LayoutDashboard } from 'lucide-react'
import { connection, node } from './graphs'

export const lanes = [
  {id:'client-lane',x:-22,title:'Frontend',color:'frontend'},
  {id:'api-lane',x:334,title:'API',color:'cyan'},
  {id:'server-lane',x:690,title:'Backend',color:'backend'},
]

export function loginMapping(failed) {
  const status = failed ? '401 Unauthorized' : '200 OK'
  const body = failed ? '{ "message": "Invalid credentials" }' : '{ "user": { "name": "Sam" } }'
  return [
    node('form','Login.jsx','Component',Monitor,'frontend',0,0,'Submitting the login form tells React to run handleLogin.','Login.jsx',25,{'UI event':'Click Log in → onSubmit',Handler:'handleLogin(event)'}),
    node('handler','handleLogin()','Event handler',MousePointerClick,'frontend',0,162,'The handler collects the email and password, then calls the shared API client.','Login.jsx',10,{Calls:'authenticateUser()',Input:'email, password'}),
    node('post','POST /api/login','HTTP request',ArrowRightLeft,'cyan',356,162,'The client prepares the example JSON request. No network request is made.','api.js',3,{
      Method:'POST',Endpoint:'/api/login','Content-Type':'application/json',Body:'{ "email": "sam@example.com", "password": "••••••" }'}),
    node('controller','AuthController.java','Controller',Server,'backend',712,0,'The controller asks the service to check the email and password.','AuthController.java',5,{Method:'login(Credentials input)',Calls:'service.authenticate(input)'}),
    node('service','AuthService.java','Service',ShieldCheck,'backend',712,162,'The service requests the stored account to compare the submitted credentials.','AuthService.java',5,{Method:'authenticate()',Calls:'users.findByEmail()'}),
    node('repository','UserRepository.java','Repository',FileSearch,'backend',712,324,'The repository looks for an account in the users table.','UserRepository.java',3,{Method:'findByEmail(email)',Returns:'Optional<User>'}),
    node('database','Database','SQL lookup',Database,'database',712,486,'The database returns the matching row. The service ' + (failed ? 'rejects the incorrect password.' : 'verifies the password and builds a public profile.'),'users.sql',1,{Table:'users',Operation:'SELECT by email',Verification:failed?'Failed':'Passed'}),
    node('response','API Response',status,failed?CircleAlert:CircleCheck,failed?'red':'success',356,486,'The controller sends the browser a status code and the login result.','AuthController.java',failed?9:8,{Status:status,Response:body,Handler:'handleLogin()'}),
    failed ? node('error','Error UI','Sign-in failed',CircleAlert,'red',0,486,'The login form stays open and displays an inline error. The user can try again.','Login.jsx',18,{Status:status,Handler:'setError()',Message:'Invalid email or password'})
      : node('dashboard','Dashboard.jsx','Signed in',LayoutDashboard,'success',0,486,'The client saves the public profile and opens the dashboard.','Login.jsx',21,{Status:status,Handler:'saveUser() → navigate()',Result:'/dashboard → Welcome, Sam'}),
  ]
}

export function mappingLinks(failed) {
  return [
    connection('form','handler','triggers','Submitting the form runs the login handler.','onSubmit → handleLogin()', [['Login.jsx',25],['Login.jsx',10]]),
    connection('handler','post','sends','The handler calls the API client, which sends the email and password as JSON.','authenticateUser()', [['Login.jsx',13],['api.js',4]]),
    connection('post','controller','routes to','The sample login endpoint passes the request to the controller.','POST /api/login → login()', [['api.js',4],['AuthController.java',4]]),
    connection('controller','service','calls','The controller asks the service to check the login details.','service.authenticate(input)', [['AuthController.java',6],['AuthService.java',5]]),
    connection('service','repository','calls','The service asks the repository for an account with a matching email.','users.findByEmail()', [['AuthService.java',6],['UserRepository.java',3]]),
    connection('repository','database','queries','The repository looks up a single user by email in the database.','findByEmail()', [['UserRepository.java',3],['users.sql',3]]),
    connection('database','response','returns','The lookup result goes back to the service. After the password check, the controller builds the HTTP reply.',
      failed ? '401 Unauthorized' : '200 OK', [['users.sql',1],['AuthService.java',7],['AuthController.java',failed ? 9 : 8]]),
    failed
      ? connection('response','error','shows error','The form displays an error and stays open for another attempt.','setError()', [['AuthController.java',9],['Login.jsx',18]])
      : connection('response','dashboard','opens','After a successful reply the login page saves the user and opens the dashboard.','saveUser() → navigate()', [['AuthController.java',8],['Login.jsx',20],['Login.jsx',21]]),
  ]
}
