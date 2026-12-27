export function planner(start){
 const $=s=>document.querySelector(s)
 const items=[
  [5,[140,40,82],[[70,230],[22,75],[55,110]]],
  [29,[155,75,76],[[85,250],[40,110],[58,115]]],
  [9,[110,36,185],[[50,200],[20,75],[90,260]]]
 ]
 const type=$('#planType'),svg=$('#drawing'),labels=['Width','Depth','Height']
 const sizes=items.map(([id,initial])=>[...initial])
 const fields=labels.map((name,i)=>{
  const label=document.createElement('div');label.className='dimension'
  label.innerHTML='<span>'+name+'</span><span><input type="number" inputmode="numeric" aria-label="Exact '+name+' in centimetres"> cm</span><input type="range" aria-label="'+name+' in centimetres">'
  const slider=label.querySelector('[type=range]'),exact=label.querySelector('input')
  exact.oninput=()=>{if(exact.value&&exact.validity.valid){sizes[type.selectedIndex][i]=+exact.value;draw()}}
  exact.onblur=()=>{if(exact.value)sizes[type.selectedIndex][i]=Math.round(Math.min(+slider.max,Math.max(+slider.min,+exact.value)));draw()}
  exact.onkeydown=e=>{if(e.key==='Enter')exact.blur()}
  slider.oninput=()=>{sizes[type.selectedIndex][i]=Number(slider.value);draw()}
  $('.sliders').append(label)
  return slider
 })
 function draw(){
  const k=type.selectedIndex,[w,d,h]=sizes[k]
  fields.forEach((f,i)=>{
   f.value=sizes[k][i]
   f.style.setProperty('--pct',100*(+f.value-f.min)/(f.max-f.min)+'%')
   const exact=f.parentElement.querySelector('input');exact.min=f.min;exact.max=f.max;if(exact.value!==f.value)exact.value=f.value
   f.setAttribute('aria-valuetext',f.value+' centimetres')
  })
  const scale=Math.min(407/(w*.86+d*.63),284/(h+.31*w+.4*d))
  const point=(x,y,z)=>[270+scale*((x-w/2)*.86-(z-d/2)*.63),197+scale*((h/2-y)+(x-w/2)*.31+(z-d/2)*.4)]
  let html=''
  const bar=(p,q,color='#352c24',thick=4)=>{html+='<line x1="'+p[0]+'" y1="'+p[1]+'" x2="'+q[0]+'" y2="'+q[1]+'" stroke="'+color+'" stroke-width="'+thick+'" stroke-linecap="round"/>'}
  const board=(y,top)=>{
   const corners=[point(0,y,0),point(w,y,0),point(w,y,d),point(0,y,d)]
   html+='<polygon points="'+corners.join(' ')+'" fill="'+(top?'#b66b45':'#d2b398')+'" stroke="#352c24" stroke-width="2.5"/>'
   for(const i of [1,2])bar(corners[i],corners[(i+1)%4],'#3c2c20',5)
  }
  for(const x of [0,w])bar(point(x,0,0),point(x,h,0))
  if(k===2)for(let j=0;j<4;j++)board(5+j*(h-5)/4,false)
  else for(const x of [0,w])bar(point(x,0,d),point(x,0,0))
  if(k===0)bar(point(0,12,0),point(w,12,0))
  for(const x of [0,w])bar(point(x,0,d),point(x,h,d))
  board(h,true)
  function dimension(p,q,dx,dy,value){
   const a=[p[0]+dx,p[1]+dy],b=[q[0]+dx,q[1]+dy]
   for(const pair of [[p,a],[q,b],[a,b]])bar(...pair,'#835132',1.15)
   for(const [x,y] of [a,b])html+='<circle cx="'+x+'" cy="'+y+'" r="3" fill="#835132"/>'
   const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2
   html+='<g transform="translate('+x+' '+y+')"><rect x="-22" y="-13" height="26" width="44" rx="4" fill="#f7f0e5"/><text text-anchor="middle" y="6" font-size="17" font-weight="700" fill="#743819">'+value+'</text></g>'
  }
  dimension(point(0,0,d),point(w,0,d),-8,33,w)
  dimension(point(w,0,d),point(w,0,0),22,24,d)
  dimension(point(w,h,0),point(w,0,0),38,0,h)
  svg.innerHTML=html
  svg.setAttribute('aria-label',type.value+', '+w+' cm wide, '+d+' cm deep, '+h+' cm tall')
 }
 type.onchange=()=>{
  fields.forEach((f,i)=>{[f.min,f.max]=items[type.selectedIndex][2][i]})
  draw()
 }
 $('#defaults').onclick=()=>{sizes[type.selectedIndex]=[...items[type.selectedIndex][1]];draw()}
 $('#addSize').onclick=()=>{
  start(-1-type.selectedIndex,'#measure')
  $('#measure').value=sizes[type.selectedIndex].join(' × ')+' cm (W × D × H)'

 }
 type.onchange()
 $('#idea').onsubmit=e=>{
  e.preventDefault()
  start(0,'#brief textarea')
  const text=$('#ideaText').value.trim(),notes=$('#brief textarea')
  if(text&&!notes.value.includes(text))notes.value=[notes.value,text].filter(Boolean).join('\n')

 }
 const topics=[...document.querySelectorAll('#topics button')],qs=[...document.querySelectorAll('.qa details')]
 qs.forEach((q,i)=>{
  q.querySelector('summary').dataset.num=String(i+1).padStart(2,'0')
  q.querySelector('summary').addEventListener('click',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(q.open)q.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
  })))
  q.ontoggle=()=>{if(q.open)qs.forEach(o=>{if(o!==q)o.open=false})}
 })
 topics.forEach((b,i)=>b.onclick=()=>{
  if(b.getAttribute('aria-pressed')==='true')return
  topics.forEach(o=>o.setAttribute('aria-pressed',b===o))
  qs.forEach(q=>{q.hidden=i!==0&&q.dataset.topic!==b.textContent;if(q.hidden)q.open=false})
  const visible=qs.filter(q=>!q.hidden)
  visible.forEach((q,j)=>q.querySelector('summary').dataset.num=String(j+1).padStart(2,'0'))
  if(!visible.some(q=>q.open))visible[0].open=true
 })
 topics[0].click()
}
