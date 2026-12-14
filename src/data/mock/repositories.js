import { GitFork, Layers3, ShoppingBag, Server, Blocks, Globe2, MessagesSquare, Smartphone, Database,
  FolderGit2, FileCode2, Braces, Share2, CircleCheck, Network, Sparkles, ScanSearch, Workflow, Package, Cloud, Terminal, ChartColumn } from 'lucide-react'

export const projectIcons = [ShoppingBag, Layers3, Server, Blocks, Globe2, MessagesSquare, Smartphone, Database, Package, Cloud, Terminal, ChartColumn]
export const languageColors = { TypeScript:'#549aff', JavaScript:'#f7d856', Java:'#f18a4c', Python:'#58b7d1', Go:'#46d4be', Kotlin:'#ae8cfa', CSS:'#b294ff', HTML:'#fd755e', SQL:'#a3b7c7' }
export const repositories = [
  ['ecommerce-platform', 'TypeScript,Java,CSS', 1248, 3216, 347, '2 min ago', 'purple', 'Online storefront with a React client, product catalog and a Java checkout service.'],
  ['task-manager', 'JavaScript,CSS', 856, 1957, 228, '1 hour ago', 'blue', 'Collaborative boards, project assignments and task timelines.'],
  ['auth-service', 'Java,SQL', 432, 1158, 146, '3 hours ago', 'orange', 'Shared sign-in, session management and account services.'],
  ['analytics-dashboard', 'Python,TypeScript', 684, 2185, 246, 'Yesterday', 'mint', 'Reporting dashboards and event aggregation for product metrics.'],
  ['portfolio-web', 'JavaScript,HTML,CSS', 164, 337, 74, '2 days ago', 'cyan', 'A personal site and technical writing archive.'],
  ['team-messenger', 'TypeScript,CSS', 971, 2418, 273, '3 days ago', 'purple', 'Channels, conversations and live presence for project teams.'],
  ['fitness-mobile', 'Kotlin,Java', 1264, 2896, 307, '3 days ago', 'blue', 'Activity tracking and workout scheduling for Android.'],
  ['data-pipeline', 'Python,SQL', 883, 2299, 247, '4 days ago', 'orange', 'Scheduled data processing and reporting modules.'],
  ['design-system', 'TypeScript,CSS', 1650, 3968, 234, '5 days ago', 'mint', 'Reusable, accessible components for internal web projects.'],
  ['cloud-gateway', 'Go', 1498, 3192, 368, '6 days ago', 'cyan', 'An API gateway with shared client routing.'],
  ['developer-cli', 'Go,JavaScript', 392, 801, 117, '1 week ago', 'blue', 'Command-line developer tooling for local projects.'],
  ['finance-tracker', 'JavaScript,Python', 2438, 4977, 497, '1 week ago', 'purple', 'Budgeting charts, expense categories and transaction history.'],
].map(([name, lang, files, functions, dependencies, time, color, description], i) =>
  ({ id:name, name, languages:lang.split(','), files, functions, dependencies, time, color, description, icon:i,
    status:i === 4 || i === 9 ? 'Needs update' : 'Analysed' }))

export const activity = [
  { title:'Repository analysed', detail:'ecommerce-platform', time:'2 min ago', icon:CircleCheck, color:'mint', to:'/repositories/ecommerce-platform' },
  { title:'Architecture explored', detail:'task-manager', time:'18 min ago', icon:Network, color:'blue', to:'/architecture', repo:'task-manager' },
  { title:'AI question asked', detail:'How does authentication work?', time:'42 min ago', icon:Sparkles, color:'purple', to:'/assistant?sample=0' },
  { title:'Impact analysis completed', detail:'AuthService.java', time:'1 hour ago', icon:ScanSearch, color:'orange', to:'/impact?sample=auth', repo:'auth-service' },
  { title:'Function flow explored', detail:'handleLogin()', time:'3 hours ago', icon:Workflow, color:'cyan', to:'/function-flow' },
  { title:'Repository imported', detail:'analytics-dashboard', time:'Yesterday', icon:GitFork, color:'mint', to:'/repositories/analytics-dashboard' },
]

export const metrics = [
  { title:'Total Repositories', key:'total', color:'mint', icon:FolderGit2, points:[8,11,10,18,17,18,25,24,27,34,33,39] },
  { title:'Files Analysed', key:'files', color:'blue', icon:FileCode2, points:[7,10,18,16,20,17,24,32,28,33,31,40] },
  { title:'Functions Identified', key:'functions', color:'purple', icon:Braces, points:[9,12,10,19,17,24,26,23,31,28,36,40] },
  { title:'Dependencies Mapped', key:'dependencies', color:'orange', icon:Share2, points:[6,12,10,19,17,23,21,28,25,32,30,39] },
]
