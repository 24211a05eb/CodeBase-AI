import { buildMark } from './mark'

// Orthographic 3D renderer. Each glass face has an affine projection, so the
// fine circuit etching can be drawn once and reused without WebGL or a GPU.
const TAU = Math.PI * 2
const clamp = x => Math.max(0, Math.min(1, x))
const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x))
const half = 126
const thickness = 51

function randomSequence() {
  let seed = 179
  return () => (seed = seed * 16807 % 2147483647) / 2147483647
}

function stroke(ctx, points, color, width = 1) {
  ctx.beginPath()
  points.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y))
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
}

function glow(ctx, x, y, radius, color, squeeze = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(1, squeeze)
  const light = ctx.createRadialGradient(0,0,0,0,0,radius)
  light.addColorStop(0, color)
  light.addColorStop(1, 'transparent')
  ctx.fillStyle = light
  ctx.fillRect(-radius,-radius,radius*2,radius*2)
  ctx.restore()
}

function wash(ctx, w, h, stops, x1, y1, x2, y2) {
  const g = ctx.createLinearGradient(x1,y1,x2,y2)
  for (const [at, color] of stops) g.addColorStop(at, color)
  ctx.fillStyle = g
  ctx.fillRect(0,0,w,h)
}

// Glass, iridescent edges, internal conductors and small machined details.
function makeFace(top, right, seed) {
  const rand = randomSequence()
  const w = 2*half, h = top ? w : thickness
  const face = document.createElement('canvas')
  face.width = w*4
  face.height = h*4
  const c = face.getContext('2d')
  c.scale(4,4)
  if (top) {
    wash(c,w,h,[
      [0,'#f2fbff'],[.035,'#6987ea'],[.14,'#2b50ae'],[.38,'#102158'],
      [.55,'#101d55'],[.84,'#324ecb'],[.97,'#7298ff'],[1,'#e5fcff']
    ],0,0,w,h*.53)
    wash(c,w,h,[[0,'#96dfffcc'],[.045,'#306bff55'],[.4,'#010b2daa'],[1,'#285af088']],0,0,0,h)
    glow(c,w*.92,h*.94,175,'#41bdffda')
    glow(c,w*.55,h*.13,122,'#080f37')
    for (let i=0; i<24; i++) {
      const a = 3+i*1.15
      c.strokeStyle = i%5 ? '#bfeaff20' : '#c6eeff65'
      c.lineWidth = .32
      c.strokeRect(a,a,w-a*2,h-a*2)
    }
    for (let i=0; i<180; i++) {
      const x = 24+rand()*202, y = 24+rand()*202
      c.fillStyle = '#b8dfff6b'
      c.fillRect(x,y,.3+rand()*.65,.7)
    }
    // Fine, disconnected routing tracks running out to the four edges.
    for (let k=0;k<4;k++) {
      for (let j=0;j<37;j++) {
        const u = 31+5.1*j, v = 10+rand()*38
        const end = v+rand()*20, dx = j<19 ? 9 : -9
        stroke(c,[[u,rand()*8],[u,v],[u+dx,v+9],[u+dx,end+9]],'#95cfff41',.38)
        c.fillStyle = '#c0ecffa0'
        c.fillRect(u+dx-.55,end+8.5,1.1,1.1)
      }
      c.translate(w,0)
      c.rotate(Math.PI/2)
    }
    // Recessed top window, cut through to the light below.
    for (let i=0; i<4; i++) {
      const a = 40+i*10
      c.fillStyle = '#07163e29'
      c.fillRect(a,a,w-a*2,h-a*2)
      c.strokeStyle = '#7dccff50'
      c.strokeRect(a,a,w-a*2,h-a*2)
    }
    glow(c,w/2,h/2,105,'#2c61f1a0')
    wash(c,w,h,[[0,'#bcdfff70'],[.28,'#65aaff00'],[.62,'#6e97ff0e'],[.63,'#d0eaff35'],[1,'#efffff00']],0,h,w,0)
  } else {
    wash(c,w,h,right ? [
      [0,'#e8feff'],[.014,'#4778ff'],[.035,'#102266'],[.16,'#081139'],
      [.47,'#030b26'],[.8,'#16245c'],[.98,'#6688fb'],[1,'#cefaff']
    ] : [
      [0,'#e1faff'],[.015,'#4d98ff'],[.09,'#234adc'],[.24,'#0e227b'],
      [.45,'#0b1855'],[.8,'#173692'],[.97,'#498fff'],[1,'#b6ffff']
    ],0,0,w,0)
    wash(c,w,h,[[0,'#e3ffffbc'],[.045,'#6b9aff96'],[.17,'#004cff44'],[.6,'#00042166'],
      [.8,'#3666ff47'],[.94,'#5ea0ffba'],[.96,'#121e77'],[1,'#b8f6ff']],0,0,0,h)
    for (let i=0;i<240;i++) {
      const x = rand()*w
      const n = rand()*28
      c.fillStyle = i%6 ? '#a5d7ff30' : '#c8eeff99'
      c.fillRect(x,h-3-n,.14+rand()*.32,n)
      if (i%3 === 0) c.fillRect(x,rand()*h,1,1)
    }
    for (let j=0;j<8;j++) {
      const x = 9 + j*30
      c.strokeStyle = '#92d1ff55'
      c.lineWidth = .4
      c.strokeRect(x,7,26,h-16)
      for (let i=0;i<9;i++) {
        c.fillStyle = rand()>.73 ? '#cefbffee' : '#6caaff55'
        c.fillRect(x+3+i*2.5,11+seed*2,.9,1.3)
      }
    }
    for (const y of [1,3,5,h-2,h-5,h-8]) {
      stroke(c,[[0,y],[w,y]],y===1 ? '#efffffdd' : '#a6cfff77',.58)
    }
    wash(c,w,h,[[0,'#75bbff00'],[.29,'#cedaff21'],[.3,'#496bff00'],[.7,'#d1f6ff00'],[1,'#97aeff4d']],0,0,w,-40)
  }
  c.strokeStyle = '#c4f5ff'
  c.lineWidth = 1.7
  c.strokeRect(0,0,w,h)
  c.strokeStyle = '#7997ff'
  c.lineWidth = 1
  c.strokeRect(1.5,1.5,w-3,h-3)
  c.strokeStyle = '#e2ffffbb'
  c.lineWidth = .5
  c.strokeRect(2.5,2.5,w-5,h-5)
  return face
}

function drawFace(c, texture, a, b, d, shine, top) {
  c.save()
  const w = half*2, h = top ? w : thickness
  c.transform((b[0]-a[0])/w,(b[1]-a[1])/w,(d[0]-a[0])/h,(d[1]-a[1])/h,a[0],a[1])
  c.drawImage(texture,0,0,w,h)
  c.beginPath()
  c.rect(0,0,w,h)
  c.clip()
  c.globalCompositeOperation = 'lighter'
  const x = shine*w
  wash(c,w,h,[[0,'#518dff00'],[.43,'#1464ff4a'],[.5,'#badfff5c'],[.51,'#6686ff19'],[1,'#518dff00']],x-74,0,x+74,top ? 82 : 25)
  c.restore()
}

// Etched pictograms share the perspective of the selected surface.
function layerSymbol(c, i, [x,y], [u,v], [a,b], intensity) {
  c.save()
  c.transform((u-x)/252,(v-y)/252,(a-x)/252,(b-y)/252,x,y)
  c.translate(126,126)
  c.rotate(-Math.PI/2)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.globalAlpha *= intensity
  c.strokeStyle = '#e6fbff'
  c.lineWidth = 7
  c.beginPath()
  if (i===0) {
    c.roundRect(-50,-42,100,84,7)
    c.moveTo(-48,-19)
    c.lineTo(48,-19)
    c.moveTo(-30,5)
    c.lineTo(20,5)
    c.moveTo(-30,20)
    c.lineTo(-5,20)
  } else if (i===1) {
    c.moveTo(-46,-20)
    c.lineTo(46,-20)
    c.moveTo(24,-42)
    c.lineTo(46,-20)
    c.lineTo(24,2)
    c.moveTo(46,20)
    c.lineTo(-46,20)
    c.moveTo(-24,42)
    c.lineTo(-46,20)
    c.lineTo(-24,-2)
  } else {
    c.roundRect(-38,-7,76,55,8)
    c.moveTo(-23,-7)
    c.arc(0,-25,23,Math.PI,Math.PI*2)
    c.lineTo(23,-7)
    c.moveTo(0,14)
    c.lineTo(0,28)
  }
  c.stroke()
  c.restore()
}

function flare(c,[x,y],r) {
  glow(c,x,y,r*1.8,'#1959ff99')
  glow(c,x,y,r*.45,'#7bffffdd')
  glow(c,x,y,r*1.65,'#cceeffdd',.038)
  glow(c,x,y,3,'#ffffff')
}

export function createCrystal(canvas) {
  const ctx = canvas.getContext('2d')
  const textures = [0,1,2].map(i=>[makeFace(true,false,i),makeFace(false,false,i),makeFace(false,true,i)])
  const rand = randomSequence()
  const drawMark = buildMark(rand)
  const dust = Array.from({length:430},()=>[rand()*TAU,138+rand()*242,rand()*500-250,rand()**3])
  let size = 0
  return function render(time, progress, pointerX, pointerY) {
    const scale = Math.min(window.devicePixelRatio || 1, 2)
    const target = Math.min(1600, Math.round(canvas.clientWidth*scale))
    if (!target) return
    if (target!==size) {
      size = target
      canvas.width = canvas.height = size
    }
    const c = ctx
    c.setTransform(size/680,0,0,size/680,size/2,size/2)
    c.clearRect(-340,-340,680,680)
    const open = smooth((progress-.45)/.55)
    const turn = progress*1.03
    const yaw = .66 + .12*Math.sin(time*.36) + turn + pointerX*.16
    const pitch = .46 + .05*Math.cos(time*.46) + pointerY*.105 - .06*open
    const roll = -.14 + .032*Math.sin(time*.48) + open*.14
    const height = 5*Math.sin(time*.93)
    const cosP = Math.cos(pitch), sinP = Math.sin(pitch)
    const cosR = Math.cos(roll), sinR = Math.sin(roll)
    // Object space has positive Y down and positive Z towards the viewer.
    function project(x,y,z) {
      const py = y*cosP+z*sinP
      return [x*cosR-py*sinR, py*cosR+x*sinR+height, z*cosP-y*sinP]
    }
    function particles(front) {
      c.save()
      c.globalCompositeOperation = 'lighter'
      for (const [ang,r,h,k] of dust) {
        const a = ang+time*.024+turn*.66
        const [x,y,z] = project(Math.cos(a)*r, h + 8*Math.sin(a+time*.44), Math.sin(a)*r)
        if ((z>0)!==front) continue
        c.globalAlpha = clamp((333-Math.hypot(x,y))/105)*(.18+.8*k)*(.73+.27*Math.sin(time*1.2+ang*40))
        c.fillStyle = '#b3d5ff'
        const s = .6+1.55*k
        if (k>.85) glow(c,x,y,5,'#448cff')
        c.fillRect(x-s*.5,y-s*.5,s,s)
      }
      c.restore()
    }

    particles(false)
    if (progress < .75) {
      c.save()
      c.globalAlpha = 1-smooth((progress-.38)/.37)
      drawMark(c,time,progress,pointerX,pointerY,glow,flare)
      c.restore()
    }
    if (progress <= .2) {
      particles(true)
      return
    }
    c.save()
    const entrance = smooth((progress-.2)/.64)
    const zoom = .2+entrance*(.78+.045*Math.cos(progress*TAU))
    c.scale(zoom,zoom)
    c.globalAlpha = entrance
    glow(c,0,0,308,'#1046e19c')
    for (let i=2;i>=0;i--) {
      const active = Math.max(0,1-Math.abs(progress-i-1))
      const angle = yaw + (i-1)*open*.28
      const sy = Math.sin(angle), cy = Math.cos(angle)
      const center = (i-1)*(84+open*78) + open*(2-progress)*39 + 3*(i-1)*Math.sin(time*.93)
      const s = 1-.34*open+.65*active
      function ring(y, radius = half) {
        const pts = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z]) =>
          project((x*cy-z*sy)*radius*s,center+y,(z*cy+x*sy)*radius*s))
        // Start with the back corner, then right, front, left.
        const back = pts.reduce((best,p,j) => p[2]<pts[best][2] ? j : best,0)
        return [...pts.slice(back),...pts.slice(0,back)]
      }
      const upper = ring(-thickness/2), lower = ring(thickness/2)
      const [back,right,front,left] = upper
      const shine = .64 + .44*Math.sin(angle*2+time*.42+i)
      c.save()
      c.globalAlpha *= 1-.71*(open-active)
      drawFace(c,textures[i][0],back,right,left,shine,true)
      drawFace(c,textures[i][1],left,front,lower[3],1-shine)
      drawFace(c,textures[i][2],front,right,lower[2],shine)
      c.globalCompositeOperation = 'lighter'
      for (const edge of [upper,lower]) {
        stroke(c,[edge[3],edge[2],edge[1]],'#1965ff44',6)
        stroke(c,[edge[3],edge[2],edge[1]],'#9acaffaa',1)
      }
      if (i>0 || active) {
        const power = .22+active*.20
        c.save()
        c.globalAlpha *= power
        const mid = project(0,center-thickness/2,0)
        const [x,y] = mid
        glow(c,x,y,142,'#1d4bffeb')
        glow(c,x,y,116,'#286bffff',.6)
        glow(c,x,y,84,'#55d8ff',.45)
        glow(c,x,y,166,'#88cfff',.08)
        if (!active) glow(c,x,y,67,'#ffffff',.18)
        c.restore()
      }
      if (active) layerSymbol(c,i,back,right,left,active)
      flare(c,front,i===0 ? 23 : 13)
      flare(c,i===1 ? left : right,15+4*Math.sin(time))
      c.restore()
    }
    c.restore()
    particles(true)
  }
}
