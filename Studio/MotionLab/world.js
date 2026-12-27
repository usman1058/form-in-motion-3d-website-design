import {Vector3} from 'three'
import land from './land.json'

const rad=Math.PI/180, tau=2*Math.PI
function sphere(longitude,latitude){
 const a=longitude*rad,b=latitude*rad
 return new Vector3(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b))
}
function flight(from,to,period,offset){
 const a=sphere(...from),b=sphere(...to)
 const distance=a.angleTo(b)
 function at(u){
  const v=a.clone().multiplyScalar(Math.sin((1-u)*distance)).addScaledVector(b,Math.sin(u*distance))
  return v.normalize().multiplyScalar(1.012+.29*Math.sin(Math.PI*u))
 }
 return {at,period,offset,points:Array.from({length:97},(_,i)=>at(i/96))}
}

export function world(reduce){
 const el=document.querySelector('#globe'),ctx=el.getContext('2d'),control=document.querySelector('#globeMotion')
 const dots=land.map(([x,y])=>sphere(x/100,y/100))
 const lines=[]
 for(let lat=-75;lat<=75;lat+=15)lines.push(Array.from({length:121},(_,i)=>sphere(i*3,lat)))
 for(let lon=-180;lon<180;lon+=15)lines.push(Array.from({length:61},(_,i)=>sphere(lon,i*3-90)))
 // Illustrative arcs only, not a list of available freight services.
 const routes=[
  flight([72,31],[-3,51],10,.48),flight([15,44],[29,-28],12,.62),
  flight([103,1],[74,31],8,.33),flight([139,35],[150,-34],11,.71),
  flight([-73,41],[-1,52],12,.32),flight([-100,20],[-46,-23],11,.44),
  flight([-122,38],[139,35],13,.82),flight([-70,-34],[-79,31],14,.23),
  flight([32,-26],[115,-32],12,.4)
 ]
 let time=0,yaw=-.91,tilt=.32,down=null,prev=0,frame=0,active=false,paused=reduce.matches
 function render(){
  const W=el.width,H=el.height,size=Math.min(W,H)
  if(!size)return
  ctx.clearRect(0,0,W,H);ctx.save()
  ctx.translate(W/2,H*.48);ctx.scale(size/560,size/560)
  const R=192,A=Math.cos(yaw),B=Math.sin(yaw),C=Math.cos(tilt),D=Math.sin(tilt)
  function view(p){
   const z=p.z*A-p.x*B
   return [(p.x*A+p.z*B)*R,(z*D-p.y*C)*R,z*C+p.y*D]
  }
  const hidden=([x,y,z])=>z<0&&x*x+y*y<R*R
  function circle(x,y,r,color){
   ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()
  }
  function plot(points,visible,color,width){
   let pen=false
   ctx.beginPath()
   for(const p of points){
    if(!visible(p)){pen=false;continue}
    if(pen)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1])
    pen=true
   }
   ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
  }
  const glow=ctx.createRadialGradient(0,0,R-5,0,0,273)
  glow.addColorStop(0,'#cba06a42');glow.addColorStop(1,'#ebaf6e00')
  circle(0,0,273,glow)
  const body=ctx.createRadialGradient(-75,-95,9,-20,-25,228)
  body.addColorStop(0,'#504940');body.addColorStop(.6,'#332e29');body.addColorStop(.92,'#1c1916');body.addColorStop(1,'#3c3732')
  circle(0,0,R,body)
  ctx.lineWidth=1;ctx.strokeStyle='#efc49390';ctx.stroke()
  for(const line of lines)plot(line.map(view),p=>p[2]>=0,'#efdac82e',.64)
  ctx.fillStyle='#e8b87f';ctx.beginPath()
  for(const dot of dots){
   const [x,y,z]=view(dot)
   if(z<=0)continue
   const r=.7+z*.95
   ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,tau)
  }
  ctx.fill()
  const planes=[]
  for(const route of routes){
   const samples=route.points.map(view)
   const u=(time/route.period+route.offset)%1
   const f=Math.sin(u*Math.PI)
   ctx.setLineDash([3.5,4])
   plot(samples,p=>!hidden(p),'#ffe2be99',1)
   ctx.setLineDash([])
   plot(samples.slice(Math.max(0,Math.floor((u-.21)*96)),Math.ceil(u*96)+1),p=>!hidden(p),'#ffbd73',1.7)
   for(const i of [0,96]){
    const p=samples[i]
    if(p[2]<0)continue
    circle(p[0],p[1],6+2*Math.sin(time*2+route.offset*10),'#ffb35154')
    circle(p[0],p[1],2.7,'#fff3cb')
   }
   const pos=route.at(u),center=view(pos)
   if(hidden(center))continue
   const front=route.at(u+.001).sub(route.at(u-.001)).normalize()
   const side=new Vector3().crossVectors(front,pos).normalize()
   const up=new Vector3().crossVectors(side,front).normalize()
   const scale=(.078+.019*center[2])*Math.min(1,f*6)
   planes.push({pos,front,side,up,scale,z:center[2]})
  }
  // Airframes use the path tangent, local horizon and radial up vector.
  for(const {pos,front,side,up,scale} of planes.sort((a,b)=>a.z-b.z)){
   function vertex(x,y,z){
    return view(pos.clone().addScaledVector(front,x*scale).addScaledVector(side,y*scale).addScaledVector(up,z*scale))
   }
   function polygon(vertices,color){
    const points=vertices.map(v=>vertex(...v))
    ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y)
    ctx.closePath();ctx.fillStyle=color;ctx.fill()
    ctx.lineWidth=.72;ctx.strokeStyle='#543e29';ctx.stroke()
   }
   for(const s of [-1,1]){
    polygon([[.43,0,0],[-.24,s*1.04,.09],[-.42,s, .1],[-.08,0,0]],s===1?'#f8c98f':'#fff1d9')
    polygon([[-.56,0,.01],[-.93,.41*s,.07],[-1,.4*s,.07],[-.87,0,.04]],'#efab67')
   }
   const fuselage=[[1,0,0],[.76,.1,0],[.31,.12,0],[-.59,.09,0],[-.98,0,0]]
   for(const s of [1,-1])polygon([...fuselage.map(([x,y,z])=>[x,y*s,z]),[-.65,0,.1],[.66,0,.12]],s>0?'#e8ba84':'#fffbed')
   polygon([[-.62,0,.07],[-.98,0,.44],[-1.04,0,.41],[-.94,0,0]],'#d48a41')
  }
  ctx.restore()
 }
 function schedule(){if(active&&!document.hidden&&!frame)frame=requestAnimationFrame(tick)}
 function tick(now){
  frame=0
  if(!active||document.hidden)return
  if(!paused&&prev&&now-prev<32){schedule();return}
  const dt=prev?Math.min((now-prev)/1000,.1):0
  prev=now
  if(!paused){time+=dt;if(!down)yaw+=dt*.095}
  render()
  if(!paused)schedule()
 }
 function sync(){
  control.textContent=paused?'▶':'Ⅱ'
  control.title=paused?'Play globe':'Pause globe'
  control.setAttribute('aria-label',control.title)
  prev=0;schedule()
 }
 document.querySelectorAll('.rotateGlobe button').forEach((b,i)=>b.onclick=()=>{yaw+=i?.32:-.32;schedule()})
 control.onclick=()=>{paused=!paused;sync()}
 reduce.addEventListener('change',()=>{paused=reduce.matches;sync()})
 el.onpointerdown=e=>{down={x:e.clientX,y:e.clientY,yaw,tilt};el.setPointerCapture(e.pointerId)}
 el.onlostpointercapture=()=>down=null
 el.onpointermove=e=>{
  if(!down)return
  yaw=down.yaw+(e.clientX-down.x)*.009
  tilt=Math.min(1.2,Math.max(-1.2,down.tilt+(e.clientY-down.y)*.005))
  schedule()
 }
 function check(){
  const box=el.getBoundingClientRect()
  active=box.bottom>0&&box.top<innerHeight
  if(!active)prev=0
  schedule()
 }
 function size(){
  if(!el.clientWidth||!el.clientHeight){active=false;return}
  const ratio=Math.min(2,devicePixelRatio)
  el.width=Math.round(el.clientWidth*ratio);el.height=Math.round(el.clientHeight*ratio)
  render()
  check()
 }
 new ResizeObserver(size).observe(el)
 new IntersectionObserver(check).observe(el)
 addEventListener('scroll',check,{passive:true})
 document.addEventListener('visibilitychange',()=>{prev=0;check()})
 size()
 sync()
}
