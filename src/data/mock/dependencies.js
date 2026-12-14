import { FileCode2, Braces } from 'lucide-react'
import { node } from './graphs'
import { getFile } from './files'

const file = (name,x,y) => node(name,name,'File',FileCode2,'blue',x,y,getFile(name).summary,name,1)
function fn(name,source,x,y) {
  const {start,info} = getFile(source).symbols.find(s=>s.name===name)
  return node(name,name+'()','Function',Braces,'purple',x,y,info,source,start)
}
export const dependencies = [
  file('Login.jsx',0,0), fn('handleLogin','Login.jsx',305,0), file('session.js',610,0),
  file('Dashboard.jsx',0,160), file('api.js',305,160), fn('authenticateUser','api.js',610,160),
  file('Profile.jsx',0,320), fn('getUser','api.js',305,320), file('AuthController.java',610,320),
  file('UserRepository.java',0,480), file('AuthService.java',305,480), fn('authenticate','AuthService.java',610,480),
]
export const dependencyLinks = [
  ['Login.jsx','handleLogin'],['handleLogin','session.js'],['handleLogin','api.js'],
  ['Dashboard.jsx','api.js'],['Profile.jsx','api.js'],['api.js','authenticateUser'],['api.js','getUser'],
  ['authenticateUser','AuthController.java'],['AuthController.java','authenticate'],['authenticate','AuthService.java'],
  ['AuthService.java','UserRepository.java'],['Login.jsx','api.js'],['handleLogin','authenticateUser'],
]
