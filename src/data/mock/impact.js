import { Braces, FileCode2, TestTube2, Layers } from 'lucide-react'
import { node } from './graphs'
import { getFile } from './files'

export const impactSamples = [
  {file:'AuthService.java', name:'authenticate', risk:'High',
    callers:[['AuthController.java','login',6]], affected:['api.js','Login.jsx'],tests:['AuthServiceTest.java','Login.test.jsx'],
    advice:'Check valid and invalid credentials, missing accounts and the 401 response. Verify that only successful logins open the dashboard.'},
  {file:'api.js', name:'authenticateUser', risk:'High',
    callers:[['Login.jsx','handleLogin',13]], affected:['session.js','Dashboard.jsx'],tests:['Login.test.jsx'],
    advice:'Verify the request payload, error message and navigation after a successful sign-in.'},
  {file:'api.js', name:'getUser', risk:'Medium',
    callers:[['Dashboard.jsx','Dashboard',9],['Profile.jsx','Profile',7]], affected:['session.js'], tests:['Login.test.jsx'],
    advice:'Exercise both profile views after login. Add coverage for the loading state and missing profile details.'},
  {file:'Login.jsx',name:'handleLogin',risk:'Medium',
    callers:[['Login.jsx','Login',25]],affected:['session.js','Dashboard.jsx'],tests:['Login.test.jsx'],
    advice:'Test form submission, error feedback and the resulting dashboard navigation.'},
  {file:'UserRepository.java', name:'findByEmail', risk:'High',
    callers:[['AuthService.java','authenticate',6]],affected:['AuthController.java','Login.jsx'],tests:['AuthServiceTest.java'],
    advice:'Test existing and missing accounts, email matching and the service response when a lookup returns no results.'},
]
export const roles = ['Selected function','Direct caller','Indirect impact','Related test']
export const colors = ['mint','orange','blue','purple']

export function impactGraph(sample) {
  const symbol = getFile(sample.file).symbols.find(s=>s.name===sample.name)
  const items = [node('selected',sample.name+'()',roles[0],Braces,colors[0],0,100,symbol.info,sample.file,symbol.start)]
  const links = []
  sample.callers.forEach(([file,fn,line],i)=>{
    items.push(node('direct'+i,fn+'()',roles[1],FileCode2,colors[1],298,i*155,'Calls the selected function from '+file+'. Review how it handles changed results.',file,line))
    links.push(['selected','direct'+i])
  })
  sample.affected.forEach((file,i)=>{
    items.push(node('indirect'+i,file,roles[2],Layers,colors[2],596,i*155,'Inferred from sample links. Review this file for possible effects. '+getFile(file).summary,file,1))
    links.push(['direct'+(i%sample.callers.length),'indirect'+i])
  })
  sample.tests.forEach((file,i)=>{
    items.push(node('test'+i,file,roles[3],TestTube2,colors[3],298+i*298,314,getFile(file).summary,file,1))
    links.push([i ? 'test0':'selected','test'+i])
  })
  return {items,links}
}
