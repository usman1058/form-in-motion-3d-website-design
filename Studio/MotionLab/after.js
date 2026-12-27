import {pageMotion} from './travel.js'
import {planner} from './planner.js'
import {world} from './world.js'
import {edition} from './edition.js'
import {collectionMotion,workshop} from './motion.js'
import catalog from './catalog.json'
import {studio} from './pieces.js'
export function extend({go,track,change,modelId,reduce,selected,names,tones}){
const $=s=>document.querySelector(s)
const rooms=['All designs','Living room','Shelving','Bedroom','Dining & kitchen','Office','Outdoor']
const titles=['Arc coffee table','Geometric centre table','Orbit tables','Pedestal side table','Span console','Media console','Display cabinet','Magazine rack','Vault bookshelf','Floor-to-ceiling shelves','Wall shelves','Display plinths','Partition screen','Modular shelving','Plant stands','Bed frame','Bedside table','Dressing table','Wardrobe','Bedroom cabinet','Bedroom bench','Dining table','Dining chair','Kitchen island','Kitchen cabinet','Serving trolley','Bar table','Bar stool','Executive desk','Computer desk','Study desk','Filing cabinet','Office cabinet','Conference table','Reed bench','Outdoor table','Fold lounge chair','Garden swing','Planter','Pergola','Sculptural stand']
const featured=[1,37,5],order=featured.concat(titles.map((_,i)=>i+1).filter(n=>!featured.includes(n)))
const code=n=>'MF-'+String(n).padStart(3,'0')
const briefSelect=$('#brief select')
titles.forEach((name,i)=>{if(!featured.includes(i+1))briefSelect.add(new Option(name+' ('+code(i+1)+')'))})
const options=[...featured,0,...order.slice(3),-1,-2,-3]
const customTypes=['Console table','Office desk','Open shelving']
customTypes.forEach(t=>briefSelect.add(new Option('Custom · '+t)))
const drafts=new Map()
let draftId
const finishes=new Map()
const finishFor=n=>featured.includes(n)?selected[featured.indexOf(n)]:finishes.get(n)
const briefImage=$('.summaryArt img')
function summary(){
 const n=options[briefSelect.selectedIndex]
 const finish=names.findIndex(label=>label.toLowerCase()===$('#choice').value.trim().toLowerCase())
 briefImage.src=n>0?images[n-1]:editorials[0]
 if(n>0&&finish>=0){
  try{
   viewer??=studio()
   viewer.preview(false)
   viewer.show(n,screenName==='piece'&&n===current?angle:.55,tones[finish])
   briefImage.src=viewer.canvas.toDataURL('image/webp',.92)
  }catch{ /* Use the embedded catalogue still without WebGL. */ }
 }
 briefImage.alt=n>0?titles[n-1]:'Example of made-to-order shelving'
 $('.summaryArt strong').textContent=n>0?titles[n-1]:n<0?customTypes[-n-1]:'Custom design'
 if(n<0){
  const diagram=$('#drawing').cloneNode(true)
  diagram.setAttribute('xmlns','http://www.w3.org/2000/svg')
  briefImage.src=drafts.get(n)?.diagram||'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(diagram.outerHTML)
  briefImage.alt='Size study for '+customTypes[-n-1]
 }
}
function pick(n,applyFinish=false){
 if(draftId!=null){
  const fields=['#choice','#measure','#setting','#qty'].map(k=>$(k).value)
  drafts.set(draftId,{fields,diagram:draftId<0?briefImage.src:null})
 }
 draftId=n
 briefSelect.selectedIndex=options.indexOf(n)
 const finish=names[finishFor(n)]||(n>0?'As shown':'')
 const fields=drafts.get(n)?.fields||[finish,'',n<=0?'Unsure':catalog[n-1][3]===6?'Outdoor':'Indoor','1']
 ;['#choice','#measure','#setting','#qty'].forEach((k,i)=>$(k).value=fields[i])
 if(applyFinish&&n>0)$('#choice').value=finish
 if(applyFinish&&n<0)drafts.delete(n)
 $('#choice').placeholder='Open to suggestions'
 summary()
}
briefSelect.onchange=()=>pick(options[briefSelect.selectedIndex])
$('#choice').oninput=summary
$('#brief').oninput=()=>$('#brief small').textContent='Download a copy to keep your changes. No enquiry is sent.'
pick(0)
let focusNext
function start(n,focus){focusNext=focus;pick(n,true);navigate('project')}
$('#model').onclick=()=>start(featured[modelId()])
$('.brief').onclick=()=>screenName==='project'?$('#save').click():screenName==='piece'?start(current):navigate('project')
document.querySelectorAll('.custom').forEach(b=>b.onclick=()=>start(0))
let results=order,browse=order,origin,returnCard
let category=0,page=1,angle=.55,current,viewer
const pad=$('#view')
const motion=collectionMotion(reduce,()=>viewer??=studio())
function render(){
 if(!viewer)return
 if(screenName==='piece')viewer.show(current,angle,tones[finishFor(current)])
}
function inspect(n){navigate('piece/'+n)}
const samples=$('#samples')
function paint(){
 const k=finishFor(current)
 $('.finishLabel strong').textContent=names[k]||'As shown'
 $('#original').hidden=featured.includes(current)
 $('#original').setAttribute('aria-pressed',k==null)
 Array.from(samples.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===k))
 render()
}
names.forEach((name,i)=>{
 const b=document.createElement('button')
 b.style.setProperty('--sample','#'+tones[i].toString(16))
 b.title=name;b.setAttribute('aria-label',name)
 b.onclick=()=>{
  if(featured.includes(current))selected[featured.indexOf(current)]=i
  else finishes.set(current,i)
  paint()
 }
 samples.append(b)
})
$('#original').onclick=()=>{finishes.delete(current);paint()}
function showPiece(n){
 angle=motion.angle(n);motion.stop();current=n
 const rec=catalog[n-1]
 $('.info .mini').textContent=code(n)+'   /   '+rooms[rec[3]]
 $('.info h2').textContent=titles[n-1]
 $('#description').textContent=rec[2]
 const pool=order.filter(id=>catalog[id-1][3]===rec[3]&&id!==n)
 if(!browse.includes(n))browse=order
 const j=browse.indexOf(n)
 $('.crumb span').textContent=String(j+1).padStart(2,'0')+' / '+browse.length
 $('#previous').onclick=()=>inspect(browse[(j+browse.length-1)%browse.length])
 $('#following').onclick=()=>inspect(browse[(j+1)%browse.length])
 $('#previous').disabled=$('#following').disabled=browse.length===1
 $('.related div').replaceChildren(...pool.slice(0,3).map(id=>{
  const link=document.createElement('a')
  link.href='#/piece/'+id
  link.innerHTML='<img alt="" src="'+images[id-1]+'">'+titles[id-1]+' ↗'
  return link
 }))
 $('.related').hidden=!pool.length
 $('#turn').hidden=samples.hidden=false
 try{
 viewer??=studio();viewer.preview(false);pad.replaceChildren(viewer.canvas);paint()
 }catch{
 viewer=null;$('#original').hidden=true;$('#turn').hidden=samples.hidden=true;$('.finishLabel strong').textContent='Static preview';pad.innerHTML='<img alt="" src="'+images[n-1]+'">'
 }
}
let drag
pad.onpointerdown=e=>{drag=e.clientX;pad.setPointerCapture(e.pointerId)}
pad.onlostpointercapture=()=>drag=null
let pending=false
pad.onpointermove=e=>{if(drag==null)return;angle-=(e.clientX-drag)*.014;drag=e.clientX
 if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;render()})}}
document.querySelectorAll('#turn button').forEach((b,i)=>b.onclick=()=>{angle+=i?.5:-.5;render()})
$('#use').onclick=()=>start(current)
function filter(i){category=i;page=1;list()}
rooms.forEach((name,i)=>{
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>filter(i);$('#tabs').append(b)
 $('#category').add(new Option(name,i))
})
$('#category').onchange=e=>filter(+e.target.value)
const search=$('.search input')
search.oninput=()=>filter(category)
function list(){
 $('#category').value=category
 document.querySelectorAll('#tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',String(category===i)))
 const q=search.value.trim().toLowerCase().split(/\s+/)
 const matches=order.filter(n=>{
 const [name,,,room]=catalog[n-1]
 return (!category||room===category)&&q.every(k=>[name,titles[n-1],code(n),rooms[room]].join(' ').toLowerCase().includes(k))
 })
 results=matches
 const first=(page-1)*12,total=matches.length,last=Math.min(first+12,total)
 $('#results').textContent=total?(first+1)+'–'+last+' of '+total+(total===1?' design':' designs')+'   /   Concept models':'No matching designs'
 const grid=$('.grid');motion.prepare();grid.replaceChildren()
 if(!total&&screenName==='catalogue'){
 const b=document.createElement('button');b.className='pill coal';b.textContent='Clear search and filters'
 b.onclick=()=>{search.value='';filter(0);search.focus()};grid.append(b)
 }
 (screenName==='home'?featured:matches.slice(first,last)).forEach(n=>{
 const b=document.createElement('button');b.className='card';b.setAttribute('aria-label','View '+titles[n-1]+' in 3D')
 b.innerHTML='<span class="plate"><span class="alcove"></span><img loading="lazy" alt="" src="'+images[n-1]+'"><small>'+code(n)+'</small><span class="degree">↻ &nbsp;360°</span><span class="scrub"><u></u></span><b><span>View piece</span>↗</b></span><strong>'+titles[n-1]+'</strong><em>'+rooms[catalog[n-1][3]]+' &nbsp; · &nbsp; Made to order</em>'
 b.onclick=()=>{
  browse=screenName==='catalogue'?results:order
  origin={name:screenName,n,y:scrollY}
  inspect(n)
 };grid.append(b);motion.bind(b,n)
 })
 const pagination=$('#pages');pagination.replaceChildren()
 if(total<=12||screenName==='home')return
 const count=Math.ceil(total/12)
 for(let i=0;i<=count+1;i++){
 const b=document.createElement('button'),dest=i===0?page-1:i===count+1?page+1:i
 b.textContent=i===0?'←':i>count?'→':i
 b.setAttribute('aria-label',i===0?'Previous page':i>count?'Next page':'Page '+i)
 if(i===page)b.setAttribute('aria-current','page')
 b.disabled=dest<1||dest>count
 b.onclick=()=>{page=dest;list();$('#results').focus({preventScroll:true});$('#filters').scrollIntoView({block:'start'})}
 pagination.append(b)
 }
}
edition({inspect:n=>{origin=null;browse=order;inspect(n)},start,titles,reduce})
planner(start)
workshop(reduce)
world(reduce)
$('#international').onclick=()=>{focusNext='#destination';navigate('project')}

const studies=[
 [1,'Bent rod','The Arc table uses a series of bent metal rods. Each follows the same curve, with a small turn between neighbours. The spacing gives the base its open silhouette.'],
 [37,'Formed strip','On the Fold chair, narrow steel strips trace the seat and back in one continuous line. The gaps reveal the supporting frame beneath.'],
 [9,'Welded frame','Two arched frames carry the shelves of the Vault bookcase. Tell us the height of the objects you want to display so we can plan the shelf spacing.']
]
const methods=[...document.querySelectorAll('#methods button')]
methods.forEach((b,i)=>b.onclick=()=>{
 const [id,title,text]=studies[i],img=$('.profileVisual img')
 methods.forEach(o=>o.setAttribute('aria-pressed',b===o))
 $('.profileText h3').textContent=title
 $('.profileText p').textContent=text
 $('.profileVisual span').textContent=code(id)+'   /   '+titles[id-1]
 img.src=images[id-1];img.alt=titles[id-1]
 if(!reduce.matches)img.animate([{opacity:.4,transform:'scale(1.1)'},{opacity:1,transform:'none'}],{duration:540,easing:'ease-out'})
 const link=$('.profileText .lineLink')
 link.textContent='View '+titles[id-1]+' ↗';link.onclick=()=>inspect(id)
})
methods[0].click()
const screens={
 home:['Showroom','featured','catalogue','planner','process','answers','world','bespoke'],
 catalogue:['Catalogue','catalogue'],
 piece:['Design','piece'],
 'size-planner':['Size planner','planner','answers'],
 workshop:['Workshop','profiles','process','bespoke'],
 questions:['Project questions','answers','bespoke'],
 worldwide:['International projects','world','bespoke'],
 project:['Project brief','project']
}
const move=pageMotion(reduce)
let screenName
history.scrollRestoration='manual'
const locations=new Map()
let key=history.state?.key??0
history.replaceState({key},'')
function route(restore=false){
 const [,path,id]=location.hash.split('/')
 const valid=Object.hasOwn(screens,path)&&(path!=='piece'||(Number.isInteger(+id)&&catalog[+id-1]))
 const name=valid?path:'home'
 const previous=screenName
 if(name==='piece'&&previous!=='piece'&&previous!=='catalogue'&&previous!=='home'){origin=null;browse=order}
 const returning=previous==='piece'&&origin?.name===name&&(restore||returnCard)
 returnCard=false
 move(previous,name,name==='piece'?+id:current,()=>{
 screenName=name
 document.body.dataset.page=name
 const [title,...sections]=screens[name]
 $('main').hidden=name!=='home'
 document.querySelectorAll('#after>section').forEach(s=>s.hidden=!sections.includes(s.id))
 $('header').classList.toggle('paperNav',name!=='home')
 document.querySelectorAll('nav a').forEach(a=>{
  if(a.hash==='#/'+(name==='home'?'':name==='piece'?'catalogue':name))a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 })
 $('.brief').textContent=name==='piece'?'Use this design ↗':name==='project'?'Download brief ↓':'Project brief ↗'

 document.querySelectorAll('.steps>.mini,.faqHead>.mini,.globalCopy>.mini,.closingCopy>.mini,.planControls>.mini').forEach(el=>{
  el.dataset.original??=el.textContent
  el.textContent=name==='home'?el.dataset.original:'Design study   /   '+el.dataset.original.split('/').pop().trim()
 })
 if(name==='piece')showPiece(+id)
 else motion.stop()
 if(name==='home'||name==='catalogue'){
  $('.intro .mini').textContent=name==='home'?'02   /   Design index':'Design study   /   41 designs'
  $('.intro h2').innerHTML=name==='home'?'The <i>collection.</i>':'Full <i>catalogue.</i>'
  list()
 }
 document.title=(name==='piece'?titles[id-1]:title)+' — Form in Motion | 3D Website Design'
 const root=$('#'+sections[0])
 if(previous){
  root.tabIndex=-1;root.focus({preventScroll:true})
 }
 scrollTo({top:returning?origin.y:restore?locations.get(key)||0:0,behavior:'instant'})
 if(returning)$('.card[data-id="'+origin.n+'"]')?.focus({preventScroll:true})
 if(name==='home'){
  dispatchEvent(new Event('resize'));track();change()
 }
 if(name==='project'&&focusNext)$(focusNext).focus({preventScroll:false})
 focusNext=null
 },restore)
}
function navigate(path){
 const hash='#/'+path
 if(hash===location.hash){scrollTo(0,0);return}
 locations.set(key,scrollY)
 key=Date.now()
 history.pushState({key},'',hash)
 route()
}
addEventListener('popstate',e=>{
 locations.set(key,scrollY)
 key=e.state?.key??Date.now()
 if(!e.state)history.replaceState({key},'')
 route(true)
})
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#/"]')
 if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 e.preventDefault();returnCard=!!link.closest('.crumb');navigate(link.hash.slice(2))
})
$('.brand').onclick=()=>screenName==='home'?go(0):navigate('')
$('#toTop').onclick=()=>scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'})
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>navigate(b.dataset.page))
document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{
 const node=$('#'+b.dataset.jump)
 if(node.hidden)navigate({world:'worldwide',planner:'size-planner'}[node.id])
 else node.scrollIntoView({behavior:reduce.matches?'instant':'smooth'})
})
route()
}
