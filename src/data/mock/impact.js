import { Braces, FileCode2, TestTube2, Layers } from 'lucide-react'
import { connection, node } from './graphs'
import { getFile } from './files'

export const impactSamples = [
  {file:'AuthService.java', name:'authenticate', risk:'High',
    callers:[['AuthController.java','login',6]], affected:['api.js','Login.jsx'],tests:['AuthServiceTest.java','Login.test.jsx'],
    advice:'Check valid and invalid credentials, missing accounts and the 401 response. Verify that only successful logins open the dashboard.'},
  {file:'api.js', name:'authenticateUser', risk:'High',
    callers:[['Login.jsx','handleLogin',13]], affected:['session.js','Dashboard.jsx'],tests:['Login.test.jsx'],
    advice:'Check what the form sends. Test the error message and confirm that signing in opens the dashboard.'},
  {file:'api.js', name:'getUser', risk:'Medium',
    callers:[['Dashboard.jsx','Dashboard',9],['Profile.jsx','Profile',7]], affected:['session.js'], tests:['Login.test.jsx'],
    advice:'Check the dashboard and profile after sign-in. Test what people see while data loads or when details are missing.'},
  {file:'Login.jsx',name:'handleLogin',risk:'Medium',
    callers:[['Login.jsx','Login',25]],affected:['session.js','Dashboard.jsx'],tests:['Login.test.jsx'],
    advice:'Submit the form with valid and invalid details. Check when the dashboard opens and when an error appears.'},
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
    items.push(node('direct'+i,fn+'()',roles[1],FileCode2,colors[1],378,sample.callers.length===1 ? 97 : i*194,'Uses the selected function in '+file+'. Check how it handles a change.',file,line))
    links.push(connection('selected','direct'+i,'used by',
      fn+' uses '+sample.name+'. If its inputs or results change, check this caller first.',
      sample.name+'()', [[sample.file,symbol.start],[file,line]]))
  })
  sample.affected.forEach((file,i)=>{
    const [caller,fn,line] = sample.callers[i % sample.callers.length]
    items.push(node('indirect'+i,file,roles[2],Layers,colors[2],756,i*194,'This file may be affected. '+getFile(file).summary,file,1))
    links.push(connection('direct'+(i%sample.callers.length),'indirect'+i,'may affect',
      'Changes to '+fn+' could affect '+file+'. This is a suggestion to review the file. The sample does not confirm a direct call.',
      fn+'()', [[caller,line]], true))
  })
  // Test suggestions belong to the selected change. They do not call one another.
  sample.tests.forEach((file,i)=>{
    const direct = file==='AuthServiceTest.java' && sample.name==='authenticate'
    items.push(node('test'+i,file,roles[3],TestTube2,colors[3],i*378,388,getFile(file).summary,file,1))
    const review = connection('selected','test'+i,direct ? 'tested by' : 'review test',
      direct ? 'This test calls authenticate with an unknown account and checks for an empty result.'
        : 'The sample suggests checking this test after changing '+sample.name+'. It may cover only part of the sign-in process.',
      sample.name+'()', [[sample.file,symbol.start],[file,direct ? 4 : 1]], !direct)
    links.push({...review,offset:i>0})
  })
  return {items:items.map(item=>({...item,impact:true})),links}
}
