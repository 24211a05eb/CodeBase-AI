import { LayoutDashboard, FolderGit2, SquareCode, Network, Workflow, ArrowLeftRight,
  Share2, ScanSearch, Sparkles, Settings, Import } from 'lucide-react'

export const navigation = [
  { path: '/dashboard', title: 'Dashboard', icon: LayoutDashboard, group: 'Workspace' },
  { path: '/repositories', title: 'Repositories', icon: FolderGit2 },
  { path: '/code-explorer', title: 'Code Explorer', icon: SquareCode },
  { path: '/architecture', title: 'Architecture Explorer', icon: Network, group: 'Intelligence' },
  { path: '/function-flow', title: 'Function Flow', icon: Workflow },
  { path: '/mapping', title: 'Frontend–Backend Mapping', short: 'Frontend–Backend', icon: ArrowLeftRight },
  { path: '/dependencies', title: 'Dependency Graph', icon: Share2 },
  { path: '/impact', title: 'Change Impact Analysis', short: 'Change Impact', icon: ScanSearch },
  { path: '/assistant', title: 'AI Assistant', icon: Sparkles },
  { path: '/settings', title: 'Settings', icon: Settings },
  { path: '/import', title: 'Import Repository', icon: Import },
]
