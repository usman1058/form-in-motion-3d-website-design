export function edition({inspect,start,titles,reduce}){
 const $=s=>document.querySelector(s)
 const entries=[
 [9,'Shelving','Twin arches rise to different heights above open steel shelves. Set the spacing around your books, ceramics or display pieces.'],
 [35,'Outdoor','Curved metal ribs sweep from the backrest to the front edge. Adapt the length to a courtyard wall or a garden path.'],
 [3,'Living room','Three graduated tops rest on open cages of fine steel rods. Arrange them together or pull them apart when guests arrive.']]
 let index=0
 const photo=$('.featurePhoto'),control=$('.fControls'),story=$('.story'),picks=$('.picks')
 entries.forEach(([n],i)=>{
  const b=document.createElement('button')
  b.innerHTML='<img alt="" src="'+editorials[i]+'">'
  b.setAttribute('aria-label',titles[n-1]);b.onclick=()=>select(i,i>index?1:-1)
  picks.append(b)
 })
 function select(i,dir=1){
  index=(i+entries.length)%entries.length
  const [n,room,desc]=entries[index]
  const frame=$('.roomPhoto'),img=new Image(),old=frame.lastElementChild
  img.alt=titles[n-1];img.src=editorials[index]
  frame.replaceChildren(...(old?[old]:[]),img)
  if(old&&!reduce.matches){
   const a=img.animate([{clipPath:dir>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)',transform:'scale(1.085)'},{clipPath:'inset(0 0 0 0)',transform:'none'}],{duration:750,easing:'cubic-bezier(.22,.68,.16,1)'})
   a.onfinish=()=>old.remove()
  }else old?.remove()
  Array.from(picks.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===index))
  story.querySelector('.mini').textContent=room+'    /    MF–'+String(n).padStart(3,'0')
  story.querySelector('h3').textContent=titles[n-1]
  story.querySelector('p').textContent=desc
  photo.querySelector('.stamp').textContent='Concept   /   Made to order'
  photo.setAttribute('aria-label','View '+titles[n-1]+' in 3D')
  control.querySelector('span').textContent='0'+(index+1)+' / 03'
  control.querySelector('b').style.width=((index+1)*100/3)+'%'
  if(!reduce.matches)story.animate([{opacity:.08,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:470,easing:'ease-out'})
 }
 const move=d=>select(index+d,d)
 control.firstElementChild.onclick=()=>move(-1)
 control.lastElementChild.onclick=()=>move(1)
 let touch,swiped=false
 photo.onpointerdown=e=>{touch=e.clientX;swiped=false}
 photo.onpointerup=e=>{if(touch!=null&&Math.abs(e.clientX-touch)>46){swiped=true;move(e.clientX<touch?1:-1)}touch=null}
 photo.onclick=e=>{if(!swiped||!e.detail)inspect(entries[index][0]);swiped=false}
 $('#seePiece').onclick=()=>inspect(entries[index][0])
 select(0)
}
