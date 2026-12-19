// Cross sections of the three extruded characters in the opening shot.
// Clockwise winding in screen space. Z extends towards the viewer.
const chevron = [[-81,-102],[-81,-43],[-141,0],[-81,43],[-81,102],[-215,17],[-215,-17]]
const sections = [
  chevron,
  [[17,-151],[65,-151],[-17,151],[-65,151]],
  chevron.map(([x,y])=>[-x,-y]),
]
const depth = 54
const path = points=>{
  const outline = new Path2D()
  for (const [x,y] of points) outline.lineTo(x,y)
  outline.closePath()
  return outline
}
function gradient(c,x,y,x2,y2,colors) {
  const g = c.createLinearGradient(x,y,x2,y2)
  for (const [i,color] of colors.entries()) g.addColorStop(i/(colors.length-1),color)
  return g
}

function metal(points,rand) {
  const face = document.createElement('canvas')
  face.width=912
  face.height=640
  const c = face.getContext('2d')
  c.setTransform(2,0,0,2,456,320)
  const cut = path(points)
  c.clip(cut)
  c.fillStyle=gradient(c,-100,-160,40,145,['#6294ff','#e0f5ff','#c1d6ff','#7599f2','#ecffff','#7facef','#306fff'])
  c.fill(cut)
  // Frosted microtiles in the metal. More of the substrate shows at the base.
  for(let x=-220;x<220;x+=5) for(let y=-155;y<155;y+=5) {
    c.fillStyle = rand()>.37 ? '#ffffff' : '#073689'
    c.globalAlpha = rand()**2*(.25+(y+150)/940)
    c.fillRect(x,y,4.65,4.65)
  }
  c.globalAlpha = 1
  c.lineJoin='round'
  c.lineWidth=9
  c.strokeStyle=gradient(c,-63,-18,-17,100,['#ffffff','#2972ef','#baf7ff','#e0eeff'])
  c.stroke(cut)
  c.lineWidth=2.5
  c.strokeStyle='#fff'
  c.stroke(cut)
  return face
}

export function buildMark(rand) {
  const faces = sections.map(points=>metal(points,rand))
  const motes = []
  const test = faces[0].getContext('2d')
  for(const points of sections) {
    const outline = path(points)
    for(let x=-215;x<=215;x+=4) for(let y=-152;y<=152;y+=4) {
      if(test.isPointInPath(outline,456+x*2,320+y*2))
        motes.push([x,y,rand()*depth,rand()*2-1,rand()*2-1,rand()])
    }
  }
  return function drawMark(c,t,p,mx,my,glow,flare) {
    const a = -.38 + .16*Math.sin(t*.44) + mx*.245 + p*2.6
    const b = .22 + .08*Math.sin(t*.6) + my*.18 + p*.72
    const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b)
    const scale = 1.04+p*.5
    c.save()
    c.translate(0,Math.sin(t*.87)*7)
    c.rotate(-.115+.035*Math.sin(t*.55)+p*.35)
    c.scale(scale,scale)
    function project(x,y,z) {
      return [ca*x+sa*z,cb*y+sb*(sa*x-ca*z)]
    }
    glow(c,0,10,305,'#1c55ff95')
    c.save()
    c.globalAlpha = Math.max(0,1-p*3.1)
    for(const [index,points] of sections.entries()) {
      for(let j=0;j<points.length;j++) {
        const [x,y]=points[j], [u,v]=points[(j+1)%points.length]
        const normal=(v-y)*sa*cb+(u-x)*sb
        if(normal>=0) continue
        const A=project(x,y,-depth/2),B=project(u,v,-depth/2)
        const D=project(x,y,depth/2),E=project(u,v,depth/2)
        const side=path([A,B,E,D])
        const across = Math.abs(v-y)>Math.abs(u-x)
        c.fillStyle=gradient(c,...A,...B,across ?
          ['#b6eaff','#2056de','#092073','#254abc','#9edaff'] :
          ['#d9ffff','#669eff','#1e47b2','#0c1e54','#5e8cff'])
        c.fill(side)
        c.lineWidth=1.3
        c.strokeStyle='#a6eaff'
        c.stroke(side)
        c.save()
        c.clip(side)
        const steps = Math.hypot(u-x,v-y)/2
        for(let k=0;k<steps;k++) {
          const f=k/steps
          c.fillStyle=k%3?'#d9faff50':'#020e3844'
          c.fill(path([[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f],
            [D[0]+(E[0]-D[0])*f,D[1]+(E[1]-D[1])*f],
            [D[0]+(E[0]-D[0])*(f+1/steps),D[1]+(E[1]-D[1])*(f+1/steps)]]))
        }
        c.restore()
      }
      c.save()
      c.transform(ca,sb*sa,0,cb,sa*depth/2,-sb*ca*depth/2)
      c.drawImage(faces[index],-228,-160,456,320)
      c.restore()
    }
    c.globalCompositeOperation='lighter'
    for(const [x,y] of [[-215,-17],[65,-151],[70,43],[-65,151],[215,-17]])
      flare(c,project(x,y,depth/2),19)
    c.restore()
    c.globalCompositeOperation='lighter'
    const fade = c.globalAlpha
    const spread=p*p*400
    for (const [x,y,z,dx,dy,k] of motes) {
      const drift = k>.9 ? (k-.9)*860 : 0
      const [u,v]=project(x+dx*(spread+drift),y+dy*(spread+drift)+Math.sin(k*30+t+dx)*drift*.2,z-26)
      const r = k*2.2+.6
      c.globalAlpha = fade*Math.min(1,(.26+Math.abs(dx))*(.5+p*3))
      c.fillStyle = k>.72 ? '#eaffff' : '#598dff'
      c.fillRect(u,v,r,r)
    }
    c.restore()
  }
}
