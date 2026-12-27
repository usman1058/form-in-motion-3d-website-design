// Share only the product pixels. The background and controls have independent timelines.
export function pageMotion(reduce){
 const $=s=>document.querySelector(s)
 let active,serial=0
 const root=document.documentElement
 function locate(page,id){
  if(page==='workshop')return $('.profileVisual img')
  if(page==='piece')return $('#view canvas, #view img')
  if(page==='project')return $('.summaryArt img')
  if(page!=='home'&&page!=='catalogue')return
  const plate=$('.card[data-id="'+id+'"] .plate')
  return plate?.querySelector('canvas:not(.still)')||plate?.querySelector('img')
 }
 function visible(el){
  if(!el)return false
  const r=el.getBoundingClientRect()
  return r.width>0&&r.bottom>0&&r.top<innerHeight
 }
 function move(from,to,id,commit,back){
  const token=++serial
  active?.skipTransition()
  active=null
  document.querySelectorAll('[data-traveller]').forEach(el=>el.removeAttribute('data-traveller'))
  delete root.dataset.travel
  if(!from||reduce.matches||document.hidden){commit();return}
  const shared=(to==='piece'&&['home','catalogue','workshop'].includes(from))||
   (from==='piece'&&['home','catalogue','project','workshop'].includes(to))
  const source=shared&&locate(from,id)
  const match=visible(source)
  const old=match&&source.getBoundingClientRect()
  if(!document.startViewTransition){
   commit()
   const dest=match&&locate(to,id)
   if(visible(dest)&&to==='piece'){
    const r=dest.getBoundingClientRect()
    dest.closest('.viewer').style.overflow='visible'
    dest.animate([{transformOrigin:'0 0',transform:'translate('+(old.x-r.x)+'px,'+(old.y-r.y)+'px) scale('+old.width/r.width+')'},{transformOrigin:'0 0',transform:'none'}],
      {transformOrigin:'0 0',duration:680,easing:'cubic-bezier(.22,.7,.18,1)'}).finished.finally(()=>$('.viewer').style.overflow='')
   }else $('#after').animate([{opacity:.1,translate:'0 16px'},{opacity:1,translate:'none'}],{duration:420,easing:'ease-out'})
   return
  }
  root.dataset.travel=match?'model':back?'back':'forward'
  if(match)source.dataset.traveller=''
  const vt=document.startViewTransition(async()=>{
   if(token!==serial)return
   source?.removeAttribute?.('data-traveller')
   commit()
   if(match){
    const dest=locate(to,id)
    if(visible(dest)){
     dest.dataset.traveller=''
     if(dest.tagName==='IMG')await dest.decode().catch(()=>{})
    }else root.dataset.travel='back'
   }
  })
  active=vt
  vt.ready.catch(()=>{})
  vt.finished.finally(()=>{
   if(token!==serial)return
   active=null
   delete root.dataset.travel
   document.dispatchEvent(new Event('pageSettled'))
   document.querySelectorAll('[data-traveller]').forEach(el=>el.removeAttribute('data-traveller'))
  })
 }
 reduce.addEventListener('change',()=>active?.skipTransition())
 return move
}
