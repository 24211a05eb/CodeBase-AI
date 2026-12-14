import { useEffect, useState } from 'react'
import { Moon, Sun, Check, UserRound } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useWorkspace } from '../hooks/workspace'
import { Button, Card, PageTitle, Tabs, Tile } from '../components/common/UI'
import '../styles/settings.css'

const options = [
  ['compact','Compact layout','Reduce spacing around cards and page controls.'],
  ['motion','Interface animations','Use transitions and animated previews when allowed by your device.'],
  ['lines','Line numbers','Show line numbers in the explorer and assistant snippets.'],
  ['notifications','Activity notifications','Show sample activity in the notification menu.'],
]
export default function Settings() {
  const {prefs,update,notify} = useWorkspace()
  const [name,setName] = useState(prefs.name)
  const [email,setEmail] = useState(prefs.email)
  const {hash} = useLocation()
  useEffect(()=>{ if(hash) document.getElementById('preferences')?.scrollIntoView() },[hash])
  function save(e) {
    e.preventDefault()
    if(!name.trim()) return notify('Enter a display name.',true)
    update({name:name.trim(),email:email.trim()})
    notify('Profile saved in this browser')
  }
  return <div className="page settings-page">
    <PageTitle title="Settings" description="Manage your local profile and workspace preferences."/>
    <Card title="Your profile" action={<Tile icon={UserRound}/>}>
      <form onSubmit={save}>
        <label>Display name<input className="field" required maxLength={50} value={name} onChange={e=>setName(e.target.value)}/></label>
        <label>Email address<input className="field" type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
        <Button className="justify-self-start" icon={Check} type="submit" kind="primary">Save changes</Button>
      </form>
    </Card>
    <Card title="Appearance & preferences" id="preferences">
      <div className="setting">
        <div><h3>Theme</h3><p>Choose your workspace colours.</p></div>
        <Tabs label="Theme" value={prefs.theme} onChange={theme=>update({theme})} options={[{id:'dark',label:'Dark',icon:Moon},{id:'light',label:'Light',icon:Sun}]}/>
      </div>
      {options.map(([key,label,description])=><div key={key} className="setting">
        <div><h3>{label}</h3><p>{description}</p></div>
        <button role="switch" aria-checked={prefs[key]} aria-label={label} onClick={()=>update({[key]:!prefs[key]})}><i/></button>
      </div>)}
    </Card>
    <Card title="About CodeBase AI">
      <div className="setting"><div><h3>CodeBase AI · v1.0.0</h3>
        <p>Frontend demonstration using sample repositories, source snippets, diagrams and prepared answers. Profile, preferences, demo projects and conversations are stored in this browser.</p>
      </div></div>
    </Card>
  </div>
}
