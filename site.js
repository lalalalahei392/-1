(()=>{
'use strict'
const root=document.getElementById('iris-film-orbit')
const el=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s))
const stage=el('.io-run'),canvas=el('.io-glass'),g=canvas.getContext('2d'),field=el('.io-field'),dial=el('.io-dial')
const cover=el('.io-cover'),orbit=el('.io-orbit'),about=el('.io-about'),box=el('.io-modal')
const skills=el('.io-skills'),historyPage=el('.io-history'),contact=el('.io-contact')
const options={diameter:100,aperture:31,accent:'#ff503c',ink:'#f0f0e9',speed:1.55,depth:100,period:90,entryRPM:96}
const mix=(a,b,t)=>a+(b-a)*t
let follow=0
const PI=Math.PI,TAU=2*PI
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)}
const step=(a,b,t)=>smooth((t-a)/(b-a))
const out=t=>1-Math.pow(1-clamp(t),4)
const pulse=(t,a,b,c)=>step(a,b,t)*(1-step(b,c,t))
const point=(r,a)=>[r*Math.cos(a),r*Math.sin(a)]
function dimensions(w,h){
  const portrait=w<460||(w<590&&h>540)
  const rad=Math.min(w*(portrait ? .347 : .253),h*(portrait ? .24 : .378))*options.diameter/100
  return {x:w*(portrait ? .5 : .702),y:h*(portrait ? .4 : .494),r:rad}
}
function lens(g,r,t,ink,accent,spread=0,track=0){
  const s=r/180
  const closing=pulse(t,.18,.38,.62)
  const settle=pulse(t,.46,.606,.85)
  const aperture=mix(options.aperture/100*(1-.85*closing+.22*settle),.693,spread)
  const spin=-.83*(1-out((t-.085)/.66))-.22*closing+.051*settle+spread*.96+track*.08
  const thickness=Math.max(.76,Math.min(1.18,s))
  const sw=thickness/s
  const pen=(color,alpha,width=1)=>{g.strokeStyle=color;g.lineWidth=sw*width;g.globalAlpha=alpha}
  function strokeRing(radius,alpha=1,width=1,color=ink,a=0,b=TAU){
    pen(color,alpha,width);g.beginPath();g.arc(0,0,radius,a,b);g.stroke()
  }
  function ray(a,r1,r2,v,w=1,c=ink){
    pen(c,v,w);g.beginPath();g.moveTo(...point(r1,a));g.lineTo(...point(r2,a));g.stroke()
  }
  g.save();g.scale(s,s)
  g.lineJoin='round'
  g.save()
  g.rotate(.89*(1-step(.14,.65,t))+.06*settle+track*.11+spread*.49)
  strokeRing(164,.28,.9)
  for(let i=0;i<4;i++){
    const a=i*PI*.5
    strokeRing(177,.82,1.1,ink,a+.11,a+1.16)
    strokeRing(177,.31,1,ink,a+1.20,a+1.365)
    ray(a,166,182,.92,1.55)
  }
  g.restore()
  g.save();g.rotate(-.65*(1-step(.26,.75,t))+.185*closing-track*.33-spread*.8)
  for(let i=0;i<96;i++){
    const a=i*TAU/96,major=i%8===0,mid=i%4===0
    ray(a,major?145:mid?149:154,159,major?.95:mid?.74:.43,major?1.55:1)
  }
  g.restore()
  strokeRing(138,.84,1.1)
  strokeRing(128.5,.34,.92)
  const bladeCount=8,d=TAU/bladeCount,open=aperture*180,outer=127.7
  const ext=Math.acos(open*Math.cos(d*.5)/outer)-d*.5
  g.save();g.rotate(-.225+spin)
  for(let i=0;i<bladeCount;i++){
    g.save();g.rotate(i*d)
    const A=point(open,0),B=point(outer,-ext)
    const control=[A[0]*.5+B[0]*.5+5.3,A[1]*.5+B[1]*.5+1.4]
    const skin=g.createLinearGradient(A[0],A[1],B[0],B[1])
    skin.addColorStop(0,ink);skin.addColorStop(.58,ink);skin.addColorStop(1,ink+'9a')
    pen(skin,1,1.32)
    g.beginPath();g.moveTo(...A);g.quadraticCurveTo(...control,...B);g.stroke()
    for(let n=1;n<=3;n++){
      const k=n*.040
      pen(ink,[0,.42,.23,.12][n],.82)
      g.beginPath();g.moveTo(...point(open+.2,k*.52))
      g.quadraticCurveTo(control[0]+n*3.8,control[1]+n*.92,...point(outer,-ext+k))
      g.stroke()
    }
    pen(ink,.97,1.3)
    g.beginPath();g.moveTo(...A);g.lineTo(...point(open,d));g.stroke()
    g.restore()
  }
  g.restore()
  g.save()
  g.rotate(-PI*.5+(1-step(.12,.76,t))*1.63-.105*settle)
  g.globalAlpha=1;g.fillStyle=accent
  g.beginPath();g.moveTo(159,0);g.lineTo(176,-6);g.lineTo(176,6);g.closePath();g.fill()
  strokeRing(138,.95,2.2,accent,-.20,.2)
  g.restore()
  g.globalAlpha=1;g.fillStyle=accent
  const core=(3.05*sw+4*closing)*(1-spread)
  g.beginPath();g.arc(0,0,core,0,TAU);g.fill()
  g.restore()
}
function mask(g,x1,x2,h,k=.61){
  g.beginPath()
  g.moveTo(x1+h*k,-h);g.lineTo(x2+h*k,-h)
  g.lineTo(x2-h*k,h);g.lineTo(x1-h*k,h)
  g.closePath();g.clip()
}
function slash(g,x,y,size,w,alpha,ink,slope=.61){
  if(alpha<.002||size<=0)return
  g.save();g.translate(x,y);g.globalAlpha=alpha;g.fillStyle=ink
  g.beginPath();g.moveTo(-slope*size,size);g.lineTo(slope*size,-size);g.lineTo(slope*size+w,-size);g.lineTo(-slope*size+w,size);g.closePath();g.fill()
  g.restore()
}
function drawScene(g,w,h,t){
  const {x,y,r}=dimensions(w,h)
  const ink=options.ink,red=options.accent
  g.save()
  g.translate(x,y)
  const strike=pulse(t,.006,.13,.35),hit=pulse(t,.304,.388,.53),fade=step(.018,.11,t)
  const kick=1+.061*hit-.036*pulse(t,.406,.49,.615)
  const lead=pulse(t,.008,.073,.22)
  if(t<.57){
    const pos=(1-step(.01,.31,t))*r*.8
    slash(g,-pos*.62,r*(.46-1.6*step(0,.4,t)),r*lead*.86,r*.026,lead,ink)
    slash(g,.25*pos-r*.14,r*(.74-1.39*step(.01,.315,t)),r*strike*1.04,r*.155*(1-step(.1,.35,t)),strike,red)
    slash(g,r*.235,-r*.25,r*.49*strike,1.5,strike,red)
    slash(g,-r*.42-pos,-r*.05,r*.21*strike,r*.032,strike,ink)
    slash(g,r*.89-.32*r*hit,-.36*r,r*.55*hit,3,hit,red)
    slash(g,-r*.79+.14*r*hit,.41*r,r*.31*hit,r*.074,hit,red)
  }
  g.save();g.scale(kick,kick)
  if(t>=.539){
    lens(g,r,t,ink,red,0,follow)
  }else{
    const bands=[[-1.62,-.70,-1,.07],[-.70,-.195,1,.105],[-.195,.046,-1,.028],[.046,.46,1,.09],[.46,1.65,-1,.125]]
    for(let i=0;i<bands.length;i++){
      const [a,b,side,delay]=bands[i],u=clamp((t-delay)/(.468-delay))
      if(u<=0)continue
      const delta=Math.pow(1-u,3),shift=side*r*delta
      const jolt=(i===1||i===3?1:-1)*r*.034*pulse(t,.326,.388,.46)
      g.save()
      mask(g,a*r,b*r,r*1.6)
      g.translate(shift*.79+jolt,-shift*1.42)
      g.rotate(.28*delta*side)
      if(t<.419&&u<.89){
        g.save()
        g.translate(side*r*(.047+.18*delta),-side*r*(.065+.29*delta))
        lens(g,r,t,red,red)
        g.restore()
      }
      lens(g,r,t,u<.3?red:ink,red)
      g.restore()
    }
    if(t<.116){
      g.fillStyle='#090a0a';g.globalAlpha=1-fade;g.fillRect(-w*.5,-y,w,h);g.globalAlpha=1
    }
  }
  g.restore()
  const break1=pulse(t,.262,.306,.333),break2=pulse(t,.392,.406,.457)
  if(break1>.01||break2>.01){
    for(const [l,q,f,sg] of [[-.44,-.38,break1,1],[.51,.535,break1,-1],[-.15,-.121,break2,-1],[.195,.26,break2,1]]){
      if(f<.01)continue
      g.save()
      g.beginPath();g.rect(-w*.5,l*r,w,(q-l)*r);g.clip()
      g.fillStyle='#090a0a';g.fillRect(-w*.5,l*r,w,(q-l)*r)
      g.translate(sg*r*.21*f,0);lens(g,r,t,sg<0?ink:red,red)
      g.restore()
    }
  }
  g.restore()
}
const projects=[
  ["三桥航拍","城市航拍","00:20","3840 × 2160","60 fps"],
  ["ViVO产品实拍","产品短片","00:20","1080 × 1920","60 fps"],
  ["ViVO产品实拍","产品短片","00:13","1080 × 1920","60 fps"],
  ["无锡融创活动","活动纪实","00:46","1024 × 576","30 fps"],
  ["崇正书院","园林短片","00:30","3840 × 2160","60 fps"],
  ["南京高淳水慢城","文旅短片","00:37","1080 × 1920","30 fps"],
  ["AI 平面动效产品 （使用GPT6.3Astra制作）","三维产品动画","00:30","1080 × 1920","60 fps"],
  ["融创滑雪场介绍平面动效视频 （使用Claude Opus5.5制作）","教学动画","02:25","544 × 960","28 fps"],
  ["南京大通新石器无人车工厂宣传片","企业纪实","02:56","1024 × 576","30 fps"],
  ["AI 平面动效产品 （使用GPT6.3Astra制作）","数据动画","00:37","1080 × 1920","60 fps"],
  ["AI 剧情类产品短片","公益剧情短片","00:30","480 × 854","24 fps"],
  ["AI创意文旅宣传片","城市短片","00:20","1920 × 1080","30 fps"]
]
const headings=projects.map(([title,kind,,size])=>{
  const credit=title.match(/^(.+?)\s*（使用(.+?)制作）$/)
  const name=credit?credit[1]:title
  const label=credit?'使用 '+credit[2]+' 制作':kind
  const parts=name.split(/(?=平面动效视频|新石器无人车|工厂宣传片|产品短片|文旅宣传片)/)
  const [width,height]=size.split(' × ').map(Number)
  return {name,label,parts,ratio:width/height}
})
const N=projects.length,pad=n=>String(n).padStart(2,'0'),wrap=i=>(i%N+N)%N
const coverFor=(i,small=false)=>'media/'+(small?'thumb-':'cover-')+pad(i+1)+'.jpg'
// One tangent plane per film. The last value is the index in the writing sheet.
const placements=[
  [4.65,-.83,0],[29.24,-21.75,7],[50.72,15.56,1],
  [88.97,-5.56,4],[119.4,12.81,6],[150.70,-16.37,11],
  [181.28,1.01,2],[210.5,-26.26,8],[242.05,15.19,3],
  [276.07,-9.46,9],[311.23,12.95,10],[334.55,-18.38,5]
].map(([lon,lat,id])=>[lon,lat,1/headings[id].ratio,id])
const rad=PI/180,projectOf=i=>placements[i][3]
const kScale=(w,h)=>Math.min(h/790,Math.max(w/1440,Math.min(w/860,.625)))
// Only the first transition is scrubbed. Keep the angle continuous across the
// change from a live gesture to settling, and from settling to idle rotation.
const workDistance=height=>Math.max(310,Math.min(515,height*.72))
const workRate=p=>TAU*mix(1/options.period,options.entryRPM/60,(1-step(.14,1,p))**1.42)
const workAdvance=(a,b,seconds)=>seconds*workRate((a+b)*.5)
function workStep(path,p,seconds){
  // Analytic critically damped follower. Limit travel on a single large wheel
  // impulse, but keep a finger close to the surface during a slow swipe.
  const held=path.input==='touch',omega=held?29:15
  const bound=2*(held?2.05:1.02)/omega
  const delta=Math.max(-bound,Math.min(bound,p-path.target))
  const decay=Math.exp(-omega*seconds)
  const u=(path.v+omega*delta)*seconds
  const next=clamp(p-delta+(delta+u)*decay)
  path.v=(path.v-omega*u)*decay
  if((next-path.target)*(p-path.target)<=0||Math.abs(next-path.target)<.00018){
    path.v=0
    return path.target
  }
  return next
}
function workScene(p){
  const fly=step(.03,.78,p)
  return {
    fly,open:step(.01,.49,p),lensOpacity:1-step(.16,.62,p),
    lensScale:(1+.14*pulse(p,.01,.29,.68))*(1+.19*fly),
    copy:1-step(.004,.46,p),pictures:step(.055,.34,p),
    word:step(.385,.849,p),controls:step(.69,.961,p)
  }
}
// Project both local tangent vectors, including the varying distance across a print.
function spacePlanes(w,h,p,yaw,pitch,glows=[]){
  const k=kScale(w,h),D=1+1.64256*100/options.depth
  const F=807.61*k*Math.sqrt((D*D-1)/(2.64256**2-1))
  const rise=1-(1-step(.055,.88,p))**1.68,start=dimensions(w,h)
  const cx=mix(start.x,w*.5+1.39*k,rise),cy=mix(start.y,h*.5-3.85*k,rise)
  const co=Math.cos(pitch),si=Math.sin(pitch),small=1-step(400,772,w)
  return placements.map(([lon,lat,aspect],i)=>{
    const az=lon*rad+yaw,el=lat*rad
    const s=Math.sin(az),c=Math.cos(az),b=Math.sin(el),a=Math.cos(el)
    const x=s*a,y=b*co+c*a*si,z=c*a*co-b*si,l=1/(D-z)
    const glow=glows[i]||0
    const show=step(.105+(i%4)*.017,.427+(i%4)*.022,p)
    const scale=(.31+.69*rise)*(1+.19*glow)
    const width=(aspect>1 ? .187 : .256)*F*l*(1+.16*small),height=width*aspect
    const px=cx+x*l*F*(.19+.81*rise),py=cy+y*l*F*(.19+.81*rise)
    const M=-s*co*scale,Q=(-c*b*co-a*si)*scale
    const A=c*scale+x*l*M,B=-s*si*scale+y*l*M
    const C=-s*b*scale+x*l*Q,Dy=(a*co-c*b*si)*scale+y*l*Q
    const opacity=show*mix(.198+.773*step(.095,.49,z),1,glow)
    return {i,px,py,width,height,A,B,C,Dy,M,Q,F,z,opacity,scale}
  })
}
const head=el('.io-head')
const center=el('.io-center'),caption=el('.io-pick span'),pick=el('.io-pick')
const frames=[]
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const button=(cls,desc)=>{
  const b=document.createElement('button')
  b.type='button';b.className=cls;b.setAttribute('aria-label',desc);return b
}
let w=0,h=0,dpr=1,requested=0,previous=0,visible=true,seen=false
let chapter=0,goal=0,flight=null,selected=-1,returnTo=null
let turn=0,aim=0,hover=-1,shown=-1,grip=null,ignore=0,skew=0,glide=0
let spinSign=-1,driftStart=0,idleUntil=0
function slowStart(delay=0){
  driftStart=0
  idleUntil=performance.now()+delay
  renderSoon()
}
const restrictTilt=v=>Math.max(-.44,Math.min(.78,v))
let startTime=0,cue=reduce.matches?1:0,zone=0,strokeTrail=[],currentPoint=null
const hero=el('.io-type'),hint=el('.io-type p'),centerWord=el('.io-center h2'),homeWord=el('.io-type h1'),bioWord=el('.io-about h2')
const views=[cover,orbit,about,skills,historyPage,contact],cards=el('.io-cards')
const lastView=views.length-1
const jobs=all('.io-history button.io-row'),crafts=all('.io-crafts button')
let job=-1,craft=0,copyTimer=0
const closeTo=(x,y,a)=>Math.abs(y-x)<.00045?y:mix(x,y,a)
const getBox=()=>stage.getBoundingClientRect()
const glassArt=document.createElement('canvas')
const brush=document.createElement('canvas')
const fine=glassArt.getContext('2d'),buff=brush.getContext('2d')
const animations=new WeakMap()
const drone=el('.io-drone'),dc=drone.getContext('2d')
let droneAimX=0,droneAimY=0,droneX=0,droneY=0,lastFlightFrame=-100,strokeScale=1
function drawDrone(now){
  const quiet=reduce.matches
  if(!quiet&&now-lastFlightFrame<30&&!flight)return
  const dt=clamp((now-lastFlightFrame)/190)
  lastFlightFrame=now
  droneX=quiet?0:mix(droneX,droneAimX,dt)
  droneY=quiet?0:mix(droneY,droneAimY,dt)
  const t=quiet?0:now*.001,ctx=dc
  const w=drone.width,h=drone.height,s=w/492
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h)
  ctx.translate(w*.5,h*.52+5*s*Math.sin(t*.98))
  ctx.scale(s,s);ctx.rotate(-.092+.022*Math.sin(t*.62)-droneX*.026)
  ctx.lineCap='round';ctx.lineJoin='round'
  const yaw=-.54+.1*Math.sin(t*.42)+droneX*.25
  const pitch=.406+.065*Math.cos(t*.55)-droneY*.14
  const c=Math.cos(yaw),a=Math.sin(yaw),d=Math.cos(pitch),b=Math.sin(pitch)
  const ink=options.ink,red=options.accent,black='#090a0a',alloy='#181a19',gray='#a1a49e',hair='#5d605e'
  function project([x,y,z]){
    const u=x*c+z*a,v=z*c-x*a,depth=v*d+y*b,k=1340/(1340-depth)
    return [u*k,(v*b-y*d)*k,depth]
  }
  function trace(pts,stroke=ink,width=.92,fill=null,opacity=1){
    ctx.globalAlpha=opacity;ctx.beginPath()
    for(let i=0;i<pts.length;i++){
      const [x,y]=project(pts[i])
      if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y)
    }
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width*strokeScale;ctx.stroke()}
    ctx.globalAlpha=1
  }
  function ring(x,y,z,r,pen=ink,width=.8,fill=null,start=0,end=TAU,front=false){
    const n=r>24?84:28,pts=[]
    for(let i=0;i<=n;i++){
      const m=start+(end-start)*i/n,X=x+r*Math.cos(m),Y=r*Math.sin(m)
      pts.push(front?[X,y+Y,z]:[X,y,z+Y])
    }
    trace(pts,pen,width,fill)
  }
  function shell(sections,edge=gray,fill=alloy){
    const n=sections[0].length,faces=[]
    const add=(f,shade)=>faces.push({f,shade,depth:f.reduce((z,p)=>z+project(p)[2],0)/f.length})
    add(sections[0],black)
    for(let j=1;j<sections.length;j++){
      const u=sections[j-1],v=sections[j]
      for(let i=0;i<n;i++){
        const k=(i+1)%n
        add([u[i],u[k],v[k],v[i]],i===0?fill:black)
      }
    }
    add(sections.at(-1),black)
    for(const f of faces.sort((l,r)=>l.depth-r.depth))trace(f.f,edge,.93,f.shade)
  }
  const hull=(x,y,z,u,v)=>[[x-u+3,y+v,z],[x+u-3,y+v,z],[x+u,y+v-3,z],[x+u,y-v+3,z],[x+u-3,y-v,z],[x-u+3,y-v,z],[x-u,y-v+3,z],[x-u,y+v-3,z]]
  function beam(p,q,r,u,v){
    const [x,y,z]=p,[X,Y,Z]=q
    const m=Math.atan2(Z-z,X-x)+Math.PI*.5
    const ends=(x,y,z,w,h)=>[[w,h],[-w,h],[-w,-h],[w,-h]].map(([i,j])=>[x+i*Math.cos(m),y+j,z+i*Math.sin(m)])
    shell([ends(x,y,z,r,u),ends(X,Y,Z,v,u*.76)],gray)
    trace([[x,y+u,z],[X,Y+u*.76,Z]],ink,.7,null,.6)
  }
  function drum(x,z,y,height,r,r2,stroke=gray){
    const u=-yaw
    const wall=[]
    for(let i=0;i<=23;i++){
      const f=u+i*PI/23
      wall.push([x+r*Math.cos(f),y,z+r*Math.sin(f)])
      wall.unshift([x+r2*Math.cos(f),y+height,z+r2*Math.sin(f)])
    }
    trace(wall,stroke,.85,black)
    ring(x,y+height,z,r2,stroke,.82,alloy)
  }
  function prop(x,y,z,dir){
    const r=74,phi=t*1.18*dir+(x<0?1.12:.2)+(z>0?.7:0)
    ring(x,y,z,r,'#626662',.65)
    for(let i=0;i<2;i++){
      const m=phi+i*PI
      const blade=(X,Z,Y=0)=>[x+X*Math.cos(m)-Z*Math.sin(m),y+Y,z+X*Math.sin(m)+Z*Math.cos(m)]
      ring(x,y,z,r+.2,ink,.95,null,m-.74,m+.072)
      ring(x,y,z,r-3,hair,.6,null,m-.62,m-.22)
      trace([[3,1],[18,-4],[42,-4],[66,-1],[73,1],[71,4],[51,5],[29,6],[8,4],[3,3]].map(([X,Z])=>blade(X,Z*dir,Z*.24)),ink,.85,alloy)
      trace([blade(11,1),blade(64,1)],gray,.56)
      trace([blade(65,-1),blade(64,4)],ink,1.9)
    }
    drum(x,z,y-.4,3.4,4.5,3.6,ink)
  }
  function rotor(side,front){
    const x=side*(front?118:108),z=front?92:-98,y=front?3:17
    const origin=[side*24,front?3:-3,front?36:-28]
    beam(origin,[x,y,z],10,7,7)
    if(front){
      beam([x,y-2,z],[x-2*side,-41,z+9],6,5,3)
      trace([[x-3*side,-42,z+14],[x-3*side,-42,z+4]],ink,2.7)
      trace([[x+4*side,-5,z+2],[x+4*side,-20,z+6]],hair,.8)
    }
    drum(x,z,y-8,10,9,13)
    drum(x,z,y+2,9,13,12,ink)
    for(let i=0;i<9;i++){
      const m=-yaw+PI*(i+.5)/9
      trace([[x+12.8*Math.cos(m),y+4,z+12.8*Math.sin(m)],[x+12*Math.cos(m),y+9,z+12*Math.sin(m)]],hair,.8)
    }
    drum(x,z,y+11,6,11,8,gray)
    ring(x,y-3,z,11.5,front?red:ink,2,null,-yaw+.23,-yaw+PI-.28)
    prop(x,y+19,z,(front?1:-1)*side)
  }
  function camera(){
    beam([-20,-12,50],[-19,-28,67],3,4,4)
    beam([20,-12,50],[19,-28,67],3,4,4)
    shell([hull(0,-28,54,14,12),hull(0,-28,75,16,14),hull(0,-28,78,14,12)],ink)
    for(const z of [79,82,85,87])ring(0,-28,z,11,ink,.75,black,0,TAU,true)
    ring(0,-28,88,8,gray,.85,alloy,0,TAU,true)
    ring(0,-28,89,5,ink,.7,black,0,TAU,true)
    ring(0,-28,90,1.55,red,.8,red,0,TAU,true)
  }
  function body(){
    shell([hull(0,5,-71,18,10),hull(0,6,-56,27,14),hull(0,4,-23,29,19),hull(0,3,35,33,17),hull(0,1,57,25,12)],ink)
    trace([[-20,20,-54],[-16,24,-28],[-14,22,21],[14,22,21],[16,24,-28],[20,20,-54]],gray,.75,'#202220')
    trace([[-10,22,-29],[10,22,-29],[10,23,-21],[-10,23,-21]],ink,.7,black)
    for(let i=-2;i<=2;i++)trace([[i*3,24,-12],[i*3,23,2]],hair,.8)
    for(let i=0;i<7;i++)trace([[30,10,-22+i*4],[31,0,-25+i*4]],gray,.85)
    trace([[30,-5,-21],[32,-6,14],[31,2,20]],hair,.9)
    trace([[-23,13,57],[-12,15,51],[12,15,51],[23,13,57]],gray,.75)
    trace([[-21,8,58],[21,8,58],[18,-6,58],[-18,-6,58]],gray,.75,alloy)
    for(const x of [-13,13]){
      ring(x,1,59,5.3,ink,.9,black,0,TAU,true)
      ring(x,1,59.5,3,hair,.9,null,0,TAU,true)
    }
    trace([[-3,3,59],[3,3,59]],red,1.8)
    camera()
  }
  ctx.setLineDash([2,6])
  ring(0,-75,0,134,'#454945',.8)
  ctx.setLineDash([])
  for(let m=0;m<4;m++){
    const x=134*Math.cos(m*PI/2),z=134*Math.sin(m*PI/2)
    trace([[x-4,-75,z],[x+4,-75,z]],gray,.65)
    trace([[x,-75,z-5],[x,-75,z+5]],gray,.65)
  }
  rotor(-1,false);rotor(1,false)
  rotor(-1,true)
  body()
  rotor(1,true)
}
function rise(node){
  if(reduce.matches||!node.animate)return
  animations.get(node)?.cancel()
  animations.set(node,node.animate([{opacity:0,transform:'translateY(14px)',filter:'blur(7px)'},{opacity:1,transform:'translateY(0px)',filter:'blur(0px)'}],{duration:420,easing:'cubic-bezier(.21,.74,.24,1)'}))
}
function setPanel(group,index,animate=true){
  const isCraft=group===crafts
  if(isCraft)craft=index
  else job=index
  group.forEach((b,i)=>{
    const open=index===i,panel=b.nextElementSibling
    b.setAttribute('aria-expanded',String(open))
    if(isCraft)b.setAttribute('aria-disabled',String(open))
    panel.hidden=!open
    if(open&&animate)rise(panel)
  })
  if(isCraft){
    const digit=el('.io-digit span')
    digit.textContent=pad(index+1)
    if(animate)rise(digit)
  }
  if(animate)save()
}
crafts.forEach((b,i)=>b.addEventListener('click',()=>{if(craft!==i)setPanel(crafts,i)}))
jobs.forEach((b,i)=>b.addEventListener('click',()=>setPanel(jobs,job===i?-1:i)))
setPanel(crafts,0,false)
el('.io-copy').addEventListener('click',async()=>{
  const addr=el('.io-address a span'),status=el('.io-copy span')
  let copied=false
  try{
    await navigator.clipboard.writeText(addr.textContent)
    copied=true
  }catch{
    const range=document.createRange(),selection=window.getSelection()
    range.selectNodeContents(addr)
    selection.removeAllRanges()
    selection.addRange(range)
    try{copied=document.execCommand('copy')}catch{}
    if(copied)selection.removeAllRanges()
  }
  status.textContent=copied?'已复制':'已选中，请复制'
  clearTimeout(copyTimer)
  copyTimer=setTimeout(()=>{status.textContent='复制邮箱'},2300)
})
function liquify(node,v){
  const u=clamp(v),p=node.parentElement
  p.style.filter=u>.99?'none':'contrast(18) grayscale(1) contrast(.92) brightness(.98)'
  p.style.background=u>.99?'transparent':'var(--night)'
  p.style.color='var(--paper)'
  node.style.opacity=u>.99?'1':String(step(0,.28,u))
  node.style.filter=u>.99?'none':'blur('+((1-u)**1.7*Math.min(w*.022,19))+'px)'
  node.style.transform=u>.99?'none':'scale('+(.9+.1*u)+','+(.46+.54*u)+')'
}
function blueprint(){
  const {x,y,r}=dimensions(w,h)
  const a=fine
  a.clearRect(0,0,w,h)
  a.save();a.translate(x,y);a.scale(r/180,r/180)
  a.beginPath();a.arc(0,0,180,0,TAU);a.clip()
  a.fillStyle='#181a19';a.fillRect(-182,-182,364,364)
  const ring=(radius,col,thick=1,s=0,e=TAU)=>{a.beginPath();a.arc(0,0,radius,s,e);a.strokeStyle=col;a.lineWidth=thick;a.stroke()}
  const line=(x,y,u,v,col,thick=1)=>{a.beginPath();a.moveTo(x,y);a.lineTo(u,v);a.strokeStyle=col;a.lineWidth=thick;a.stroke()}
  for(let i=-9;i<=9;i++){
    line(i*20,-180,i*20,180,'#b8c3be25',.65)
    line(-180,i*20,180,i*20,'#b8c3be25',.65)
  }
  for(let i=0;i<6;i++)ring(161+i*3,options.ink,.5)
  for(let i=0;i<240;i++){
    let t=i*TAU/240
    line(...point(i%10?141:132,t),...point(158,t),i%10?'#d3d5c78a':options.ink,i%10?.75:1.4)
  }
  ring(126,options.ink);ring(121,options.ink,.45)
  for(let i=0;i<8;i++){
    const q=i*TAU/8
    a.save();a.rotate(q)
    for(let z=0;z<7;z++){
      a.strokeStyle=z===0?options.ink:'#d2ddd97a';a.lineWidth=z===0?1.25:.55
      a.beginPath();a.moveTo(70,0);a.quadraticCurveTo(90+z*4,-41,80+z*6,-Math.sqrt(120**2-(80+z*6)**2));a.stroke()
    }
    ring(114,options.accent,2.4,-.25,.09)
    line(70,0,...point(70,PI*.25),options.ink,1.25)
    a.fillStyle=options.ink;a.font='10px Menlo,monospace';a.textAlign='center'
    a.translate(0,-145);a.fillStyle='#181a19';a.fillRect(-11,-9,22,18);a.fillStyle=options.ink
    a.fillText(['1.4','2','2.8','4','5.6','8','11','16'][i],0,4)
    a.restore()
  }
  ring(58,options.ink,.82);ring(49,options.ink,.45)
  line(-65,0,65,0,options.accent,.9);line(0,-65,0,65,options.accent,.9)
  ring(26,options.accent,1.2);ring(4,options.ink)
  a.restore()
}
function reveal(now){
  strokeTrail=strokeTrail.filter(p=>now-p.when<640)
  if((!strokeTrail.length&&!currentPoint)||cue<.7)return
  const r=dimensions(w,h).r
  buff.clearRect(0,0,w,h)
  buff.fillStyle='#fff'
  for(const p of currentPoint?[...strokeTrail,{...currentPoint,when:now}]:strokeTrail){
    const f=(now-p.when)/640,R=r*(.407+.044*Math.cos(p.x*.029))*(1-step(.20,1,f))
    buff.beginPath()
    for(let j=0;j<45;j++){
      const a=j*TAU/45,rr=R*(1+.049*Math.sin(a*5+now*.004)+.039*Math.cos(a*8+now*.006))
      buff.lineTo(p.x+rr*Math.cos(a),p.y+rr*Math.sin(a))
    }
    buff.closePath();buff.fill()
  }
  buff.globalCompositeOperation='source-in';buff.drawImage(glassArt,0,0,w,h);buff.globalCompositeOperation='source-over'
  g.save();g.globalAlpha=step(.7,.97,cue);g.drawImage(brush,0,0,w,h);g.restore()
}
function layout(p,u){
  if(shown!==hover){
    shown=hover;pick.hidden=shown<0
    if(shown>=0)caption.textContent=headings[projectOf(shown)].name
  }
  const glows=frames.map((b,i)=>b.glow=closeTo(b.glow,i===hover?1:0,reduce.matches?1:.235))
  for(const plane of spacePlanes(w,h,p,turn,skew,glows)){
    const {i,px,py,width,height,A,B,C,Dy,M,Q,F,z,opacity}=plane
    const b=frames[i],k=width/b.flatWidth
    const matrix=[A*k,B*k,0,-M*k/F,C*k,Dy*k,0,-Q*k/F,0,0,1,0,0,0,0,1]
    b.style.transform='translate3d('+(px-.5*b.flatWidth)+'px,'+(py-.5*b.flatHeight)+'px,0) matrix3d('+matrix.join(',')+')'
    b.style.opacity=String(opacity)
    b.style.pointerEvents=p>.925&&z>.23?'auto':'none'
    b.style.zIndex=String(1000+Math.round(z*750))
  }
  center.style.opacity=String(u)
  liquify(centerWord,u)
  center.style.transform='translate(-50%,-50%) scale('+(.56+.44*u)+')'
}
function draw(now){
  if(!w||!h)return
  g.clearRect(0,0,w,h)
  const p=clamp(chapter),away=step(1,2,chapter)
  const scene=workScene(p)
  const frontOpacity=scene.copy,galleryOpacity=scene.pictures*(1-step(1.02,1.68,chapter)),bioOpacity=step(1.23,1.90,chapter)
  const paperOffset=3-chapter,historyIn=step(3,3.7,chapter),contactIn=step(4.2,5,chapter)
  const visiblePages=[
    frontOpacity,galleryOpacity,bioOpacity*(1-step(2.6,3,chapter)),
    Math.abs(paperOffset)<1?1:0,historyIn*(1-step(4,4.78,chapter)),contactIn
  ]
  stage.toggleAttribute('data-light',paperOffset<.07&&paperOffset>-.93)
  for(let j=0;j<views.length;j++){
    const on=visiblePages[j]
    const hidden=on<.001
    if(views[j].hidden!==hidden)views[j].hidden=hidden
    if(!hidden)views[j].style.opacity=String(on)
  }
  if(chapter<1){
    if(p===0){drawScene(g,w,h,cue);reveal(now)}
    else if(scene.lensOpacity>0){
      const {x,y,r}=dimensions(w,h),{fly,lensScale}=scene
      g.save();g.translate(mix(x,w*.5,fly),mix(y,h*.5,fly))
      g.scale(lensScale,lensScale);g.rotate(-.25*fly)
      lens(g,r,1,options.ink,options.accent,scene.open)
      g.restore()
      g.save();g.globalCompositeOperation='destination-in';g.globalAlpha=scene.lensOpacity;g.fillRect(0,0,w,h);g.restore()
    }
    if(frontOpacity>0){
      const enter=step(.098,.72,cue)
      liquify(homeWord,enter)
      hint.style.opacity=String(step(.37,.79,cue))
      hero.style.transform='translateY('+((1-enter)*17-52*p)+'px)'
      el('.io-cover .io-foot').style.opacity=String(step(.24,.68,cue))
    }
  }
  if(galleryOpacity>0){
    const disappear=step(1,1.77,chapter)
    orbit.style.transform='translateY('+(-40*disappear)+'%) scale('+(1-.14*disappear)+')'
    el('.io-orbit .io-foot').style.opacity=String(scene.controls)
    layout(p,scene.word)
  }
  if(visiblePages[2]>0){
    about.style.transform='translateY('+((1-away)*46-22*step(2,3,chapter))+'%)'
    liquify(bioWord,step(1.34,1.995,chapter))
    drawDrone(now)
  }
  if(visiblePages[3]){
    skills.style.transform='translateY('+(paperOffset*100)+'%)'
    el('.io-abilities').style.transform='translateY('+(-paperOffset*30)+'%)'
  }
  if(visiblePages[4]>0){
    historyPage.style.transform='translateY('+((1-historyIn)*26-step(4,5,chapter)*24)+'%)'
  }
  if(contactIn>0){
    contact.style.transform='translateY('+((1-contactIn)*22)+'%)'
    el('.io-call').style.letterSpacing=(-.033+.026*(1-contactIn))+'em'
  }
}
function renderSoon(){
  if(!requested&&visible&&!document.hidden)requested=requestAnimationFrame(tick)
}
function settleWork(destination){
  flight.input='settle'
  flight.target=destination
  if(goal!==destination){goal=destination;access()}
}
function finishWork(destination){
  chapter=goal=destination
  flight=null
  // The final angular rate is already the idle rate. Do not restart from zero.
  idleUntil=0;driftStart=-1000
  access();save()
}
function advanceWork(now,dt){
  const path=flight
  if(path.input==='wheel'&&now-path.last>155){
    const to=path.target<=.045?0:path.target>=.955?1:path.direction
    settleWork(to)
  }
  const before=chapter
  chapter=workStep(path,chapter,dt/1000)
  if(!reduce.matches&&chapter>.085){
    const arc=spinSign*workAdvance(before,chapter,dt/1000)
    turn+=arc;aim+=arc
  }
  if(path.input!=='touch'&&(path.target===0||path.target===1)&&Math.abs(chapter-path.target)<.007)finishWork(path.target)
}
function tick(now){
  requested=0
  if(!visible||document.hidden)return
  const dt=Math.min(55,Math.max(1,now-(previous||now-16)));previous=now
  if(cue<1){if(!startTime)startTime=now;cue=clamp((now-startTime)/(1000*options.speed))}
  const crossing=!!flight?.work
  if(crossing)advanceWork(now,dt)
  else if(flight){
    const u=clamp((now-flight.start)/flight.span)
    chapter=mix(flight.from,goal,u<.5?2*u*u:1-2*(1-u)*(1-u))
    if(u===1){chapter=goal;flight=null}
  }
  if(!grip?.rotate){
    turn=closeTo(turn,aim,reduce.matches?1:1-Math.exp(-dt/239))
    skew=closeTo(skew,glide,reduce.matches?1:1-Math.exp(-dt/224))
  }
  const moving=goal===1&&chapter===1&&!flight&&selected<0&&!grip&&hover<0&&!reduce.matches
  if(moving&&!crossing&&now>=idleUntil){
    if(!driftStart)driftStart=now
    const advance=spinSign*TAU*dt/(options.period*1000)*step(0,800,now-driftStart)
    turn+=advance;aim+=advance
    if(Math.abs(turn)>TAU*3){const skip=Math.trunc(turn/TAU)*TAU;turn-=skip;aim-=skip}
  }else if(!crossing)driftStart=0
  follow=closeTo(follow,zone,1-Math.exp(-dt/96))
  draw(now)
  if(moving||(goal===2&&!reduce.matches)||flight||cue<1||turn!==aim||skew!==glide||follow!==zone||strokeTrail.length||
      (chapter===1&&frames.some((b,i)=>Math.abs(b.glow-(i===hover?1:0))>.001)))renderSoon()
}
function fit(){
  const rect=getBox();w=rect.width;h=rect.height
  if(w<2||h<2)return
  strokeScale=w<460||(w<590&&h>540)?1.55:Math.max(1,760/w)
  lastFlightFrame=-100
  dpr=Math.min(2.5,Math.max(1.5,devicePixelRatio||1),Math.sqrt(5400000/(w*h)))
  for(const c of [canvas,brush,glassArt]){
    c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)
    c.getContext('2d').setTransform(c.width/w,0,0,c.height/h,0,0)
  }
  const {x,y,r}=dimensions(w,h)
  dial.style.width=dial.style.height=(2.03*r)+'px';dial.style.left=x+'px';dial.style.top=y+'px'
  root.style.setProperty('--punch',options.accent)
  root.style.setProperty('--paper',options.ink)
  stage.style.setProperty('--work-size',153*kScale(w,h)+'px')
  blueprint()
  draw(performance.now())
}
// Fragment identifiers work on a web server and when opened straight from disk.
const pages=['home','work','about','skills','experience','contact']
const initialTitle=document.title
let routing=false
function save(){
  if(routing)return
  const hash=selected>=0?'#work/'+pad(selected+1):goal?'#'+pages[goal]:''
  const label=selected>=0?headings[selected].name:views[goal].getAttribute('aria-label')
  document.title=goal?label+' · 影像作品集':initialTitle
  if(hash===location.hash)return
  const push=selected>=0&&location.hash==='#work'
  const fromWork=selected>=0&&(push||history.state?.fromWork===true)
  try{
    history[push?'pushState':'replaceState']({fromWork},'',location.href.split('#')[0]+hash)
  }catch{
    // Some local file viewers do not grant access to the History API.
  }
}
function readLocation(){
  const [slug,id]=location.hash.slice(1).split('/')
  const next=Math.max(0,pages.indexOf(slug))
  const number=Number(id)
  const target=next===1&&Number.isInteger(number)&&number>=1&&number<=N?number-1:-1
  if(goal===next&&target===selected&&!flight)return
  routing=true
  try{
    if(selected>=0)dismiss(next===1&&target<0)
    if(next!==goal||flight||chapter!==next)navigate(next,true)
    if(target>=0)present(target,true)
  }finally{routing=false}
  save()
}
window.addEventListener('hashchange',readLocation)
function access(){
  head.inert=selected>=0
  canvas.setAttribute('aria-hidden',String(goal!==0||selected>=0))
  views.forEach((v,i)=>{v.inert=goal!==i||selected>=0;v.setAttribute('aria-hidden',String(v.inert))})
  all('.io-head button').forEach(b=>{
    if(Number(b.dataset.page)===goal)b.setAttribute('aria-current','page')
    else b.removeAttribute('aria-current')
  })
  field.dataset.mode=goal===1&&selected<0?'ring':''
}
function clearHover(){currentPoint=null;zone=0;hover=-1;renderSoon()}
function navigate(to,immediate=false,input='settle'){
  const n=Math.max(0,Math.min(lastView,to))
  if(n===goal&&!immediate){
    if(flight?.work&&input==='settle')settleWork(n)
    return
  }
  const workPath=chapter<=1&&n<=1&&goal<=1
  const velocity=flight?.work?flight.v:0
  const leap=Math.abs(n-chapter)>1.2
  seen=true
  for(const view of views)animations.get(view)?.cancel()
  animations.get(canvas)?.cancel()
  goal=n;cue=1;startTime=0
  strokeTrail=[];clearHover()
  if(immediate||reduce.matches||leap){
    chapter=goal;flight=null
    if(!immediate&&leap){
      if(goal===3)rise(el('.io-abilities'))
      else {rise(views[goal]);if(!goal)rise(canvas)}
    }
  }else if(workPath){
    aim=turn;glide=skew
    const now=performance.now()
    previous=now
    flight={work:true,input,v:velocity,target:input==='settle'?n:chapter,last:now,direction:n,stroke:0}
  }else{
    flight={from:chapter,start:performance.now(),span:Math.max(340,785*Math.abs(n-chapter))}
  }
  access();renderSoon()
  if(!immediate&&!flight?.work)save()
}
function replay(own){
  seen=true
  cue=reduce.matches&&!own?1:0;startTime=0
  flight=null;chapter=goal=0;clearHover();strokeTrail=[]
  access();renderSoon()
}
// Keep the poster and video in a single box. Only a play gesture loads the film.
const player=el('.io-video'),theater=el('.io-theater'),detail=el('.io-split')
const failure=el('.io-failure'),play=el('.io-play'),info=el('.io-info')
const poster=el('.io-poster'),photo=el('.io-image'),mediaBox=el('.io-media')
const seek=el('.io-seek'),timer=el('.io-elapsed'),durationText=el('.io-duration')
const mute=el('.io-mute'),volume=el('.io-volume'),sound=el('.io-sound'),transport=el('.io-transport')
const sourceFor=i=>'media/film-'+pad(i+1)+'.mp4'
const formatTime=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60))
const rangeFill=(input,value)=>input.style.setProperty('--fill',(100*clamp(value))+'%')
function syncProgress(){
  const ready=Number.isFinite(player.duration)&&player.duration>0
  const time=ready?player.currentTime:0
  const length=ready?player.duration:1
  seek.disabled=!ready
  seek.max=length
  seek.value=time
  rangeFill(seek,time/length)
  timer.textContent=formatTime(player.ended&&ready?Math.round(length):time)
  if(ready)durationText.textContent=formatTime(Math.round(length))
  seek.setAttribute('aria-valuetext',timer.textContent+' / '+durationText.textContent)
}
function syncSound(){
  const silent=player.muted||player.volume===0
  mute.setAttribute('aria-label',silent?'取消静音':'静音')
  mute.querySelector('.io-wave').setAttribute('d',silent?'M16 9l6 6m0-6-6 6':'M16 8q3 4 0 8m3-11q6 7 0 14')
  volume.value=silent?0:player.volume
  volume.setAttribute('aria-valuetext',Math.round(volume.value*100)+'%')
  rangeFill(volume,volume.value)
}
function syncPlay(){
  const active=!theater.hidden&&!player.paused&&!player.ended&&failure.hidden
  const label=theater.hidden?'播放影片':!failure.hidden?'重试播放':player.ended?'重新播放':active?'暂停播放':'继续播放'
  poster.setAttribute('aria-label',theater.hidden?'点按封面播放影片':label)
  play.querySelector('span').textContent=label
  play.querySelector('path').setAttribute('d',active?'M11.5 10.5h3.2v11h-3.2zm5.8 0h3.2v11h-3.2z':'M13 10.5 22 16l-9 5.5z')
  if(!active)mediaBox.removeAttribute('aria-busy')
}
function endPlayback(focus=false){
  player.pause()
  theater.hidden=info.hidden=failure.hidden=sound.hidden=transport.hidden=true
  photo.hidden=false
  box.removeAttribute('data-playing')
  if(player.hasAttribute('src')){
    player.removeAttribute('src')
    player.removeAttribute('poster')
    player.load()
  }
  syncPlay()
  if(focus)play.focus({preventScroll:true})
}
function unavailable(){
  if(theater.hidden||!player.hasAttribute('src'))return
  photo.hidden=failure.hidden=false
  syncPlay()
}
function playFilm(){
  if(selected<0)return
  const file=sourceFor(selected)
  if(theater.hidden||!failure.hidden){
    failure.hidden=photo.hidden=true
    theater.hidden=info.hidden=sound.hidden=transport.hidden=false
    box.dataset.playing=''
    player.setAttribute('aria-label','播放 '+headings[selected].name)
    player.poster=coverFor(selected)
    player.src=file
    durationText.textContent=projects[selected][2]
    syncProgress()
    syncSound()
  }
  if(player.ended)player.currentTime=0
  const attempt=player.play()
  syncPlay()
  if(attempt)attempt.catch(error=>{
    if(player.getAttribute('src')!==file||error.name==='AbortError')return
    if(error.name==='NotAllowedError'){syncPlay();return}
    unavailable()
  })
}
function togglePlayback(){
  if(theater.hidden||player.paused||player.ended||!failure.hidden)playFilm()
  else player.pause()
}
function leaveDetails(){
  if(history.state?.fromWork&&location.hash.startsWith('#work/')){
    endPlayback()
    history.back()
  }else dismiss()
}
play.addEventListener('click',togglePlayback)
poster.addEventListener('click',togglePlayback)
info.addEventListener('click',()=>endPlayback(true))
seek.addEventListener('input',()=>{
  if(!seek.disabled){player.currentTime=Number(seek.value);syncProgress()}
})
mute.addEventListener('click',()=>{
  if(!player.volume){player.volume=.65;player.muted=false}
  else player.muted=!player.muted
  syncSound()
})
volume.addEventListener('input',()=>{
  player.volume=Number(volume.value)
  player.muted=!player.volume
  syncSound()
})
for(const event of ['timeupdate','durationchange','loadedmetadata','ended'])player.addEventListener(event,syncProgress)
for(const event of ['play','pause','ended'])player.addEventListener(event,syncPlay)
player.addEventListener('waiting',()=>{if(!player.paused)mediaBox.setAttribute('aria-busy','true')})
player.addEventListener('playing',()=>mediaBox.removeAttribute('aria-busy'))
player.addEventListener('volumechange',syncSound)
player.addEventListener('error',()=>{if(player.error)unavailable()})
window.addEventListener('pagehide',()=>player.pause())
function present(i,explicit=true){
  if(flight?.work)finishWork(1)
  if(selected<0)returnTo=root.contains(document.activeElement)?document.activeElement:null
  const keepPlaying=!theater.hidden
  if(keepPlaying)endPlayback()
  selected=wrap(i);aim=turn;glide=skew
  const [,,length,size,rate]=projects[selected]
  const {name,label,parts,ratio}=headings[selected]
  box.hidden=false;access();clearHover()
  box.setAttribute('aria-label',name+' · 作品详情')
  box.toggleAttribute('data-vertical',ratio<1)
  mediaBox.style.setProperty('--film-ratio',ratio)
  el('.io-current').textContent=pad(selected+1)+' / '+pad(N)
  el('.io-kind').textContent=label
  el('#io-name').replaceChildren(...parts.map(part=>{
    const segment=document.createElement('span')
    segment.textContent=part
    return segment
  }))
  const spec=el('.io-spec')
  spec.replaceChildren()
  for(const s of [length,'原片 '+size,rate]){const item=document.createElement('span');item.textContent=s;spec.append(item)}
  photo.src=coverFor(selected)
  if(keepPlaying)playFilm()
  else if(explicit)rise(detail)
  if(explicit){
    if(!box.contains(document.activeElement))el('.io-back').focus({preventScroll:true})
    save()
  }
}
function dismiss(explicit=true){
  endPlayback()
  box.hidden=true;selected=-1;access()
  if(explicit){
    const ref=returnTo&&returnTo.isConnected&&returnTo.closest('.io-orbit')?returnTo:el('.io-head [data-page="1"]')
    ref.focus({preventScroll:true});save()
  }
  returnTo=null;slowStart(550)
}
function spin(d){
  if(selected>=0){present(selected+d);return}
  if(goal!==1)return
  hover=-1;spinSign=-d;aim-=d*TAU/N;slowStart(500);save()
}
placements.forEach(([,,aspect,id],i)=>{
  const n=id%N
  const b=button('io-frame','查看作品 '+pad(n+1)+' '+projects[n][0])
  b.dataset.i=i;b.glow=0
  b.flatWidth=156;b.flatHeight=b.flatWidth*aspect
  b.style.width=b.flatWidth+'px';b.style.height=b.flatHeight+'px'
  const print=new Image()
  print.alt='';print.draggable=false;print.decoding='async'
  print.src=coverFor(n,true)
  b.append(print);frames.push(b);cards.append(b)
  b.addEventListener('click',()=>present(n))
  b.addEventListener('focus',()=>{
    if(!b.matches(':focus-visible'))return
    const front=-placements[i][0]*rad
    aim=front+Math.round((turn-front)/TAU)*TAU
    glide=restrictTilt(-placements[i][1]*rad)
    hover=i;renderSoon()
  })
  b.addEventListener('blur',()=>{hover=-1;renderSoon()})
})
all('[data-page]').forEach(b=>b.addEventListener('click',event=>{
  const next=Number(b.dataset.page)
  if(goal===next&&next===0&&!flight)replay(true)
  else navigate(next)
  if(event.detail===0&&!head.contains(b))el('.io-head [aria-current]')?.focus({preventScroll:true})
}))
all('[data-step]').forEach(b=>b.addEventListener('click',()=>spin(Number(b.dataset.step))))
el('.io-replay').addEventListener('click',()=>replay(true))
el('.io-back').addEventListener('click',leaveDetails)
stage.addEventListener('click',e=>{
  if(e.detail&&performance.now()<ignore){e.preventDefault();e.stopImmediatePropagation()}
},true)
stage.addEventListener('pointerdown',e=>{
  if(selected>=0||!e.isPrimary||e.button!==0)return
  if(flight?.work&&goal===1&&chapter>.925)finishWork(1)
  if(flight)return
  if(e.target.closest('button:not(.io-dial):not(.io-frame),.io-address'))return
  if(goal===1){aim=turn;glide=skew;driftStart=0}
  grip={id:e.pointerId,x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,when:performance.now(),base:turn,tilt:skew,spin:0,tip:0,rotate:false,moved:false,scrub:false}
})
stage.addEventListener('pointermove',e=>{
  if(selected>=0||(flight&&!grip?.scrub)||!e.isPrimary)return
  const rect=getBox(),x=e.clientX-rect.left,y=e.clientY-rect.top
  if(goal===2&&!reduce.matches&&e.pointerType!=='touch'){
    droneAimX=clamp(x/w)*2-1
    droneAimY=clamp(y/h)*2-1
    renderSoon()
  }
  if(goal===0&&!reduce.matches&&!grip?.scrub){
    const {x:cx,y:cy,r}=dimensions(w,h),d=Math.hypot(x-cx,y-cy)
    zone=d<1.34*r?(x-cx)/r:0
    currentPoint=d<1.21*r?{x,y}:null
    if(currentPoint){
      const recent=strokeTrail[strokeTrail.length-1]
      if(!recent||Math.hypot(recent.x-x,recent.y-y)>r*.05)strokeTrail.push({x,y,when:performance.now()})
      if(strokeTrail.length>40)strokeTrail.splice(0,strokeTrail.length-40)
    }
    renderSoon()
  }
  if(!grip){
    if(goal===1&&e.pointerType!=='touch'){
      const card=e.target.closest('.io-frame')
      const k=card?Number(card.dataset.i):-1
      if(k!==hover){hover=k;renderSoon()}
    }
    return
  }
  if(grip.id!==e.pointerId)return
  const dx=e.clientX-grip.x,dy=e.clientY-grip.y,now=performance.now()
  if(!grip.moved&&Math.hypot(dx,dy)>7){
    grip.moved=true;stage.setPointerCapture(e.pointerId)
    // Keep free 3D tilt with a mouse. A vertical phone swipe changes sections.
    grip.rotate=goal===1&&(e.pointerType==='mouse'||Math.abs(dy)<Math.abs(dx)*1.25)
    stage.dataset.held=String(grip.rotate);hover=-1
  }
  if(grip.moved&&!grip.rotate&&!grip.scrub&&goal===0&&!reduce.matches&&dy< -7&&-dy>Math.abs(dx)*.75){
    grip.scrub=true
    navigate(1,false,'touch')
  }
  if(grip.scrub&&flight?.work){
    flight.target=clamp(-dy/Math.max(190,h*.52))
    grip.swipe=(grip.oy-e.clientY)/Math.max(8,now-grip.when)
  }else if(grip.rotate){
    const ax=6.48/Math.max(w,425),ay=1.45/h
    turn=aim=grip.base+dx*ax
    skew=glide=restrictTilt(grip.tilt+Math.sign(dy)*Math.max(0,Math.abs(dy)-Math.abs(dx)*.053)*ay)
    const dt=Math.max(6,now-grip.when),f=1-Math.exp(-dt/48)
    grip.spin=mix(grip.spin,(e.clientX-grip.ox)*ax*1000/dt,f)
    grip.tip=mix(grip.tip,(e.clientY-grip.oy)*ay*1000/dt,f)
    renderSoon()
  }
  grip.ox=e.clientX;grip.oy=e.clientY;grip.when=now
})
function release(e){
  if(!grip||grip.id!==e.pointerId)return
  const drag=grip;grip=null;stage.dataset.held='false'
  if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId)
  if(drag.moved)ignore=performance.now()+135
  if(drag.scrub&&flight?.work){
    const dy=drag.y-e.clientY
    const reversing=performance.now()-drag.when<80&&drag.swipe<-.28&&flight.target<.72
    settleWork(e.type==='pointerup'?(dy>39&&!reversing?1:0):Math.round(chapter))
    renderSoon()
  }else if(drag.rotate){
    const decay=e.type!=='pointerup'||reduce.matches?0:1-step(22,106,performance.now()-drag.when)
    const v=Math.min(6.15,Math.max(-6.15,drag.spin))*decay
    const tip=Math.abs(drag.tip)<Math.abs(drag.spin)*.12?0:Math.min(1.45,Math.max(-1.45,drag.tip))*decay
    const dx=e.clientX-drag.x
    if(Math.abs(dx)>12)spinSign=Math.abs(v)>.14?Math.sign(v):Math.sign(dx)
    aim=turn+.239*v
    glide=restrictTilt(skew+.224*tip)
    save();renderSoon()
  }else if(drag.moved&&e.type==='pointerup'){
    const dy=e.clientY-drag.y,dx=e.clientX-drag.x
    if(Math.abs(dy)>39&&Math.abs(dy)>Math.abs(dx)*.75)navigate(goal-Math.sign(dy))
  }
  if(e.pointerType==='touch')clearHover()
  if(goal===1&&!drag.scrub)slowStart(drag.rotate?580:240)
}
stage.addEventListener('pointerup',release)
stage.addEventListener('pointercancel',release)
stage.addEventListener('lostpointercapture',release)
stage.addEventListener('pointerleave',()=>{droneAimX=droneAimY=0;if(!grip)clearHover()})
window.addEventListener('blur',()=>{
  if(flight?.input==='touch')settleWork(Math.round(chapter))
  if(grip){grip=null;stage.dataset.held='false'}
  clearHover()
})
document.addEventListener('visibilitychange',()=>{
  previous=0;driftStart=0
  if(document.hidden){player.pause();cancelAnimationFrame(requested);requested=0}
  else renderSoon()
})
let lastWheel=-1000,total=0,wheelLatch=false
function scrubWork(amount,now){
  if(!flight?.work)navigate(amount>0?1:0,false,'wheel')
  if(!flight?.work)return
  if(flight.input!=='wheel'){
    // Rejoin an unfinished transition at its live position, retaining momentum.
    const carry=flight.v*amount>0?flight.v*2/15:0
    flight.input='wheel';flight.target=clamp(chapter+carry);flight.stroke=0
  }
  if(flight.stroke*amount<0)flight.stroke=0
  flight.stroke+=amount
  if(Math.abs(flight.stroke)>14)flight.direction=amount>0?1:0
  flight.target=clamp(flight.target+amount/workDistance(h))
  flight.last=now
  wheelLatch=true
  renderSoon()
}
stage.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey||selected>=0||grip)return
  const now=performance.now()
  const horizontal=(goal===1||flight?.work)&&Math.abs(e.deltaX)>Math.abs(e.deltaY)
  const amount=(horizontal?e.deltaX:e.deltaY)*(e.deltaMode===1?22:e.deltaMode===2?h:1)
  if(Math.abs(amount)<.4)return
  if(now-lastWheel>165){total=0;wheelLatch=false}
  lastWheel=now
  if(flight?.work){
    e.preventDefault()
    if(!horizontal)scrubWork(amount,now)
    return
  }
  if(horizontal&&!flight){e.preventDefault();spinSign=-Math.sign(amount);aim-=amount*4.2/Math.max(560,w);hover=-1;slowStart(480);save();return}
  if(!wheelLatch&&!flight&&!horizontal&&((goal===0&&amount<0)||(goal===lastView&&amount>0)))return
  e.preventDefault()
  if(wheelLatch||flight)return
  if(Math.sign(total)!==Math.sign(amount))total=0
  total+=amount
  if(!reduce.matches&&!horizontal&&((goal===0&&total>0)||(goal===1&&total<0))){
    if(Math.abs(total)<2)return
    scrubWork(total,now);total=0
    return
  }
  if(Math.abs(total)<14)return
  wheelLatch=true;const dir=Math.sign(total);total=0
  navigate(goal+dir)
},{passive:false})
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  if(selected>=0&&e.key==='Tab'){
    const btns=Array.from(box.querySelectorAll('button,input[type=range]')).filter(b=>!b.disabled&&b.getClientRects().length)
    const edge=btns[e.shiftKey?0:btns.length-1]
    if(document.activeElement===edge){e.preventDefault();btns[e.shiftKey?btns.length-1:0].focus()}
    return
  }
  if((e.target===seek||e.target===volume)&&e.key!=='Escape')return
  if(e.key==='Escape'){
    if(!theater.hidden)endPlayback(true)
    else if(selected>=0)leaveDetails()
    else navigate(0)
  }else if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&goal===1)spin(e.key==='ArrowRight'?1:-1)
  else if((e.key==='PageDown'||e.key==='ArrowDown')&&selected<0){navigate(goal+1);el('.io-head [aria-current]').focus({preventScroll:true})}
  else if((e.key==='PageUp'||e.key==='ArrowUp')&&selected<0){navigate(goal-1);el('.io-head [aria-current]').focus({preventScroll:true})}
  else return
  e.preventDefault()
})
access();readLocation()
fit()
new ResizeObserver(fit).observe(stage)
if('IntersectionObserver' in window){
  new IntersectionObserver(([e])=>{
    visible=e.isIntersecting&&e.intersectionRatio>.08
    if(!visible){previous=0;driftStart=0;clearHover();return}
    if(!seen&&goal===0&&!reduce.matches&&!grip&&selected<0){
      cue=0;startTime=0
    }
    seen=true;renderSoon()
  },{threshold:[0,.09,.5]}).observe(stage)
}
reduce.addEventListener?.('change',()=>{
  if(reduce.matches){cue=1;flight=null;chapter=goal;strokeTrail=[];clearHover()}
  slowStart()
})
})()
