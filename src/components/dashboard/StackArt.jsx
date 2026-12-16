import { motion, useReducedMotion } from 'motion/react'
import { useWorkspace } from '../../hooks/workspace'

// A small isometric illustration. Paths share a 2:1 grid with the circuit traces.
export default function StackArt() {
  const reduced = useReducedMotion()
  const { prefs } = useWorkspace()
  const paths = [
    'M287 141 183 89 120 121 49 85', 'M289 167 222 201 135 158 72 190 12 160',
    'M309 136 202 82 202 56 142 26', 'M243 127 180 158 115 126 66 150',
    'M299 140 411 84 452 104 541 60', 'M346 154 430 196 472 175 550 214',
    'M338 151 420 110 468 134 558 89', 'M319 164 366 188 366 212 411 235',
    'M302 141 246 169 246 188 166 228', 'M335 119 430 71 430 44 495 11',
    'M331 131 461 66 504 87 572 53', 'M303 120 358 93 358 51 409 26',
    'M268 140 191 102 154 121 72 80 12 110','M339 158 393 131 471 170 526 143',
  ]
  return <svg className="stack-art" viewBox="0 0 560 246" fill="none" aria-hidden="true">
    <defs>
      <pattern id="grid" width="56" height="28" patternUnits="userSpaceOnUse">
        <path d="M0 0 56 28M0 28 56 0" stroke="#6257ba" strokeWidth=".6" opacity=".31"/>
        <circle cx="28" cy="14" r="1.1" fill="#938de2" opacity=".48"/>
      </pattern>
      <radialGradient id="fade"><stop offset="20%" stopColor="white"/><stop offset="100%" stopColor="white" stopOpacity="0"/></radialGradient>
      <mask id="artMask"><ellipse cx="303" cy="125" rx="290" ry="147" fill="url(#fade)"/></mask>
      <linearGradient id="surface" x1="0" y1="1" x2="1" y2="0">
        <stop stopColor="var(--active)"/><stop offset=".48" stopColor="var(--plate-center, #5736ac)"/><stop offset="1" stopColor="var(--raised)"/>
      </linearGradient>
      <linearGradient id="side">
        <stop stopColor="#7C3AED"/><stop offset=".08" stopColor="var(--plate-side, #352061)"/><stop offset=".46" stopColor="var(--plate-left, #6335b0)"/>
        <stop offset=".5" stopColor="#A78BFA"/><stop offset=".54" stopColor="var(--plate-right, #482886)"/><stop offset=".94" stopColor="var(--plate-side, #201a49)"/><stop offset="1" stopColor="#06B6D4"/>
      </linearGradient>
      <linearGradient id="edge"><stop stopColor="#7C3AED"/><stop offset=".5" stopColor="#C4B5FD"/><stop offset="1" stopColor="#06B6D4"/></linearGradient>
      <filter id="soft" x="-55%" y="-80%" width="210%" height="260%"><feGaussianBlur stdDeviation="7"/></filter>
      <path id="plate" d="M-90 -5 -10 -45 Q0 -50 10 -45 L90 -5 Q100 0 90 5 L10 45 Q0 50 -10 45 L-90 5 Q-100 0 -90 -5Z"/>
      <g id="layer" strokeLinejoin="round">
        <path d="M-95 0V12 Q-95 15 -90 17 L-10 57 Q0 62 10 57 L90 17 Q95 15 95 12 V0Z" fill="url(#side)" stroke="url(#edge)" strokeWidth="1.2"/>
        <use href="#plate" fill="url(#surface)" stroke="url(#edge)" strokeWidth="1.6"/>
        <use href="#plate" transform="scale(.91)" stroke="#A78BFA" opacity=".4"/>
        <path d="M57 25 65 21 M70 18.5 78 14.5" stroke="#67e8f9" strokeWidth="2" strokeLinecap="round"/>
      </g>
      <g id="chip" stroke="#A78BFA" strokeWidth=".9" strokeLinejoin="round">
        <path d="M0 -8 14 -1 0 6 -14 -1Z" fill="#7C3AED"/><path d="M0 6 14 -1V9L0 16 -14 9V-1L0 6V16" fill="var(--plate-right, #27204A)"/>
      </g>
    </defs>
    <g mask="url(#artMask)">
      <path fill="url(#grid)" d="M0 0H560V246H0Z"/>
      {paths.map((d,i) => <path key={d} d={d} stroke={i%3 === 0 ? '#06B6D4' : '#A78BFA'} strokeWidth="1.3" opacity=".8"/>)}
      <ellipse cx="304" cy="138" rx="191" ry="101" fill="url(#fade)" opacity=".045"/>
    </g>
    {[[183,89],[135,158],[430,196],[452,104],[202,56],[366,212],[191,102],[358,51],[472,175],[461,66],[115,126],[246,188],[504,87]].map(([x,y],i) =>
      <g key={x+','+y} transform={`translate(${x} ${y})`}>
        <circle r="6" fill="#06B6D4" opacity=".45" filter="url(#soft)"/><circle r={i%2 ? 2 : 2.7} fill="var(--trace-dot, #67e8f9)"/>
      </g>)}
    <use href="#chip" transform="translate(163 136) scale(.82)"/>
    <use href="#chip" transform="translate(423 66) scale(.8)"/>
    <use href="#chip" transform="translate(449 147) scale(.54)"/>
    <g transform="translate(308 158)">
      <use href="#plate" transform="translate(0 9) scale(1.16)" fill="var(--panel)" stroke="#7C3AED" opacity=".75"/>
      <use href="#plate" fill="#7C3AED" opacity=".32" filter="url(#soft)"/>
      <use href="#layer" y="-10" opacity=".84"/>
      <use href="#plate" y="-20" stroke="#06B6D4" strokeWidth="6" filter="url(#soft)"/>
      <use href="#layer" y="-43"/>
      <motion.g animate={reduced || !prefs.motion ? {y:0} : {y:[0,-4,0]}} transition={{duration:5, repeat:Infinity, ease:'easeInOut'}}>
        <use href="#plate" y="-51" stroke="#A78BFA" strokeWidth="5" filter="url(#soft)"/>
        <use href="#layer" y="-78"/>
        <path d="M-24 -10 -43 0 -24 10 M24 -10 43 0 24 10 M12 -18 -12 18" transform="translate(0 -78)" stroke="var(--plate-code, #E2E8F0)" strokeWidth="6.6" strokeLinecap="round" strokeLinejoin="round"/>
      </motion.g>
    </g>
  </svg>
}
