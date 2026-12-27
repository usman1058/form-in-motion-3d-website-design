// Keep only one 3D canvas for the cards and the product page.
export function collectionMotion(reduce, getStudio){
 const grid=document.querySelector('.grid')
 let hover, timer, frame, disabled=false, target=.18, turn=.55
 function stop(){
  clearTimeout(timer)
  cancelAnimationFrame(frame)
  if(hover){
   const live=hover.querySelector('canvas:not(.still)')
   if(live&&!reduce.matches&&hover.isConnected){
    const snapshot=document.createElement('canvas')
    snapshot.width=live.width;snapshot.height=live.height
    snapshot.getContext('2d').drawImage(live,0,0)
    snapshot.className='still'
    hover.querySelector('.plate').append(snapshot)
    snapshot.animate([{opacity:1},{opacity:0}],{duration:280}).onfinish=()=>snapshot.remove()
   }
   hover.classList.remove('spinning')
   live?.remove()
   hover=null
  }
 }
 function preview(card,n){
  if(reduce.matches||disabled||document.documentElement.dataset.travel)return
  stop()
  hover=card;turn=.55;target=.08
  timer=setTimeout(()=>{
   if(hover!==card||!card.isConnected)return
   const plate=card.querySelector('.plate')
   let viewer
   try{
    viewer=getStudio();viewer.preview(true)
    viewer.show(n,.55)
   }catch{disabled=true;stop();return}
   plate.querySelectorAll('.still').forEach(el=>el.remove())
   plate.querySelector('img').after(viewer.canvas)
   viewer.canvas.onwebglcontextlost=()=>{disabled=true;stop()}
   card.classList.add('spinning')
   let previous=0,interval=33
   function orbit(now){
    if(hover!==card||!card.isConnected||document.hidden){stop();return}
    if(now-previous>=interval){
     if(previous&&now-previous>145)interval=140
     const dt=previous?Math.min(140,now-previous):0
     previous=now
     const gap=target-turn
     if(Math.abs(gap)>.001){
      turn+=gap*(1-Math.exp(-dt/240))
      viewer.show(n,turn)
      plate.style.setProperty("--turn",Math.min(100,Math.max(0,100*(turn+.93)/1.95))+"%")
     }
    }
    frame=requestAnimationFrame(orbit)
   }
   frame=requestAnimationFrame(orbit)
  },160)
 }
 const observer=new IntersectionObserver(items=>{
  const entering=items.filter(e=>e.isIntersecting&&e.target.isConnected)
  entering.forEach(({target},i)=>{
   observer.unobserve(target)
   if(reduce.matches||document.documentElement.dataset.travel)return
   const delay=Math.min(i,2)*68
   const opts={duration:640,delay,fill:'backwards',easing:'cubic-bezier(.19,1,.32,1)'}
   if(target.matches('.intro')){
    target.querySelectorAll('.mini,h2,p').forEach((el,j)=>el.animate([
     {opacity:0,transform:'translateY(28px)',clipPath:'inset(0 -4% 100% -4%)'},
     {opacity:1,transform:'translateY(0)',clipPath:'inset(-8% -4% -8% -4%)'}
    ],{...opts,delay:j*95}))
    return
   }
   target.querySelector('.plate').animate([
    {opacity:0,transform:'translateY(30px) scale(.972)'},
    {opacity:1,transform:'translateY(0) scale(1)'}
   ],opts)
   target.querySelector('img').animate([{translate:'0 6%',scale:'.94'},{translate:'0 0',scale:'1'}],{...opts,duration:780})
   target.querySelectorAll('strong,em').forEach((el,j)=>el.animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],{...opts,delay:delay+130+j*55}))
  })
 },{threshold:0.035})
 const inView=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(target===hover&&!isIntersecting)stop()
 })
 observer.observe(document.querySelector('.intro'))
 function prepare(){
  stop()
  for(const card of grid.children){observer.unobserve(card);inView.unobserve(card)}
 }
 function bind(card,n){
  card.dataset.id=n;observer.observe(card);inView.observe(card)
  card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')preview(card,n)})
  card.addEventListener('pointermove',e=>{
   if(hover!==card||e.pointerType!=='mouse')return
   const rect=card.getBoundingClientRect()
   target=(e.clientX-rect.left)/rect.width*1.95-.93
  })
  card.addEventListener('pointerleave',()=>{if(hover===card&&!document.documentElement.dataset.travel)stop()})
  card.addEventListener('focus',()=>{if(card.matches(':focus-visible'))preview(card,n)})
  card.addEventListener('blur',()=>{if(hover===card&&!document.documentElement.dataset.travel)stop()})
 }
 document.addEventListener('pageSettled',()=>{
  const card=grid.querySelector('.card:is(:hover,:focus-visible)')
  if(card&&card.getClientRects().length&&matchMedia('(hover:hover)').matches)preview(card,+card.dataset.id)
 })
 reduce.addEventListener('change',stop)
 document.addEventListener('visibilitychange',stop)
 return {bind,prepare,stop,angle:n=>hover?.classList.contains('spinning')&&+hover.dataset.id===n?turn:.55}
}

// The coil and its guides share a clock. Pausing freezes their phase.

export function workshop(reduce){

 const canvas=document.querySelector('#wire'),ctx=canvas.getContext('2d')

 const pause=document.querySelector('#pauseArt'),caption=document.querySelector('.art .mini')

 const steps=[...document.querySelectorAll('.steps details')]

 const tau=Math.PI*2,{cos,sin}=Math

 let t=0,last=0,step=0,shape=0,frame=0,visible=false,paused=reduce.matches

 let cx=0,cy=0,tx=0,ty=0,scroll=0,scrollTarget=0

 const points=Array.from({length:82},(_,i)=>[cos(tau*i/81),sin(tau*i/81)])

 function render(){

  const W=canvas.width,H=canvas.height,D=Math.min(W,H)

  if(!D)return

  const r=D*(.346-.018*shape),px=D/640

  ctx.clearRect(0,0,W,H)

  ctx.save()

  ctx.translate(W*.5,H*.49)

  ctx.scale(px,px)

  const glow=ctx.createRadialGradient(34*cos(t*.43),42*sin(t*.23),2,0,0,320)

  glow.addColorStop(0,'#df834929');glow.addColorStop(1,'#c3622900')

  ctx.fillStyle=glow;ctx.fillRect(-W/px,-H/px,2*W/px,2*H/px)

  // Faint drafting marks and moving pinpoints behind the sculpture.

  ctx.fillStyle='#f9bd87'

  for(let i=0;i<108;i++){

   const angle=i*2.4+t*(.013+.003*(i%6)),rad=55+(i*73)%400

   ctx.globalAlpha=.22+.16*sin(t*1.2+i)

   ctx.beginPath();ctx.arc(rad*cos(angle),rad*sin(angle),.45+i%4*.22,0,tau);ctx.fill()

  }

  ctx.globalAlpha=.32;ctx.strokeStyle='#ffc999';ctx.lineWidth=.7

  ctx.beginPath();ctx.arc(0,0,263,0,tau);ctx.stroke()

  for(let i=0;i<120;i++){

   const a=i*tau/120+t*.035,l=i%10===0?11:i%5===0?6:2

   ctx.beginPath();ctx.moveTo(268*cos(a),268*sin(a));ctx.lineTo((268+l)*cos(a),(268+l)*sin(a));ctx.stroke()

  }

  function orbit(front,k){

   const a=.39*sin(t*.16)+k*1.62-.49,rx=292-k*13,ry=105+k*48+18*sin(t*.4+k)

   ctx.save();ctx.rotate(a)

   ctx.globalAlpha=front?.58:.22;ctx.lineWidth=.75;ctx.strokeStyle='#ffd7ae'

   ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,front?0:Math.PI,front?Math.PI:tau);ctx.stroke()

   const phase=(t*(.64+k*.18)+k*3.2)%tau

   if((phase<Math.PI)===front){

    ctx.globalAlpha=1;ctx.shadowColor='#ffaf57';ctx.shadowBlur=14*px;ctx.fillStyle='#fff1cf'

    ctx.beginPath();ctx.arc(rx*cos(phase),ry*sin(phase),front?4.4:2.7,0,tau);ctx.fill()

    ctx.lineWidth=1.7;ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,phase-.16,phase);ctx.stroke()

   }

   ctx.restore()

  }

  orbit(false,0);orbit(false,1)

  const rot=t*.38+scroll*.8+cx*.42+shape*1.13

  const inclination=.58+.27*sin(t*.41)+.16*cy+.08*shape

  const tilt=-.41+.2*sin(t*.29)+.59*shape

  ctx.rotate(tilt)

  const gradient=ctx.createLinearGradient(-220,-130,210,140)

  ;['#8e492e','#ffae68','#fff3ba','#bf6332','#ffd79a','#f49b60','#ffebbc'].forEach((c,i)=>gradient.addColorStop(i/6,c))

  const loops=[]

  for(let i=0;i<82;i++){

   const a=i*tau/82

   loops.push({a,z:sin(a+rot)})

  }

  loops.sort((a,b)=>a.z-b.z)

  for(const {a,z} of loops){

   const angle=a+rot

   const wave=.13*sin(a*3+t*.69)+.035*shape*sin(a*5-t*.42)

   const radius=.72+wave*.48

   const twist=.35*sin(a*2+t*.56)+shape*.11

   const spread=.285+.055*cos(a*3+t*.7)+shape*.016

   const glint=Math.pow(.5+.5*cos(a*2-t*1.42),9)

   ctx.beginPath()

   for(const [cb,sb] of points){

    const radial=radius+spread*cb

    const theta=angle+sb*(.31+twist*.45)

    const h=spread*sb+.215*sin(a*2-t*.49)+shape*.055*cos(a*3+t)

    const x=radial*cos(theta),depth=radial*sin(theta)

    const y=h*cos(inclination)+depth*sin(inclination)

    const factor=(r/px)*(1+.065*depth)

    ctx.lineTo(x*factor,y*factor)

   }

   ctx.closePath()

   ctx.strokeStyle=glint>.85?'#ffe1a8':gradient

   ctx.lineWidth=.8+.47*(1+z)+glint*.78

   ctx.globalAlpha=.52+.22*z+.23*glint

   ctx.stroke()

  }

  ctx.rotate(-tilt)

  orbit(true,0);orbit(true,1)

  ctx.restore()

 }

 function tick(now){

  frame=0

  if(!visible||document.hidden)return

  if(last&&now-last<30&&!paused){schedule();return}

  const dt=last?Math.min(.08,(now-last)/1000):0

  last=now

  if(!paused){

   t+=dt

   const ease=1-Math.exp(-dt*4)

   shape+=(step-shape)*ease;cx+=(tx-cx)*ease;cy+=(ty-cy)*ease;scroll+=(scrollTarget-scroll)*ease

  }

  render()

  if(!paused)schedule()

 }

 function schedule(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}

 function track(){

  const b=canvas.getBoundingClientRect()

  scrollTarget=(innerHeight-b.top)/(innerHeight+b.height)

 }

 function resize(){

  const ratio=Math.min(1.65,devicePixelRatio)

  canvas.width=Math.round(canvas.clientWidth*ratio);canvas.height=Math.round(canvas.clientHeight*ratio)

  track();schedule()

 }

 const sync=()=>{

  pause.textContent=paused?'▶':'Ⅱ'

  pause.setAttribute('aria-label',paused?'Play sculpture':'Pause sculpture')

  pause.title=pause.getAttribute('aria-label')

  last=0;schedule()

 }

 pause.onclick=()=>{paused=!paused;sync()}

 reduce.addEventListener('change',()=>{paused=reduce.matches;sync()})

 canvas.onpointermove=e=>{if(e.pointerType==='mouse'){tx=e.offsetX/canvas.clientWidth-.5;ty=e.offsetY/canvas.clientHeight-.5}}

 canvas.onpointerleave=()=>{tx=ty=0}

 steps.forEach((d,i)=>d.ontoggle=()=>{

  if(!d.open){if(!steps.some(o=>o.open))d.open=true;return}

  step=i

  caption.textContent=['01   /   Concept','02   /   Design','03   /   Fabrication','04   /   Handover'][i]
  canvas.parentElement.dataset.phase=i

  steps.forEach(o=>{if(o!==d)o.open=false})

  if(paused){shape=step;schedule()}

 })

 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;track();schedule()}).observe(canvas)

 new ResizeObserver(resize).observe(canvas)

 document.addEventListener('visibilitychange',()=>{last=0;schedule()})

 addEventListener('scroll',()=>{if(visible&&!paused)track()},{passive:true})

 sync();resize()

}

