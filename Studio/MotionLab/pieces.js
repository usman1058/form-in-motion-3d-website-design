import {signature} from './designs.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {collection,environment} from './geometry.js'
const pi=Math.PI
export function piece(id){
 if([3,9,35].includes(id))return signature(id)
 if(id===1||id===5||id===37){
 const c=collection()
 return id===1?c.table:id===5?c.desk:c.chair
 }
 const group=new T.Group()
 const mat=(color,metalness=.78,roughness=.34)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const iron=mat(0x393633),gold=mat(0xd09c66,.88,.26),clay=mat(0xa05336),silver=mat(0xaba49a),oak=mat(0xb48763,.15,.55)
 const add=(geo,m,x,y,z)=>{const part=new T.Mesh(geo,m);part.position.set(x,y,z);part.castShadow=part.receiveShadow=true;group.add(part);return part}
 const box=(x,y,z,w,h,d,m=iron,r=.012)=>add(new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z)
 const drum=(x,y,z,r,h,m=iron,rb=r)=>add(new T.CylinderGeometry(r,rb,h,64),m,x,y,z)
 const ring=(x,y,z,r,t,m=gold)=>add(new T.TorusGeometry(r,t,10,64),m,x,y,z)
 const rod=(a,b,t=.025,m=iron)=>{const u=new T.Vector3(...a),v=new T.Vector3(...b),v2=v.clone().sub(u),o=drum(...u.lerp(v,.5).toArray(),t,v2.length(),m);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v2.normalize());return o}
 const both=[-1,1]
 function rack(w,h,d,n,m=iron,f=iron,x=0){
 for(const i of both)for(const j of both)box(x+i*(w/2-.036),h/2,j*(d/2-.036),.056,h,.056,m)
 for(let i=0;i<n;i++)box(x,.12+i*(h-.15)/(n-1),0,w,.052,d,f)
 }
 function cabinet(x,y,z,w,h,d,n=2,m=iron,drawers=false){
 box(x,y,z,w,h,d,iron)
 for(let j=0;j<n;j++){
 let dw=drawers?w:w/n,dh=drawers?h/n:h,xx=x-w/2+dw/2+(drawers?0:j*dw),yy=y-h/2+dh/2+(drawers?j*dh:0)
 box(xx,yy,z+d/2,dw-.018,dh-.018,.034,m)
 box(xx+(drawers?0:(j%2?-1:1)*(dw*.5-.075)),yy,z+d/2+.036,drawers?.21:.019,drawers?.024:dh*.24,.028,gold)
 }}
 function legs(w,h,d,m=iron){for(const x of both)for(const z of both)box(x*(w/2-.07),h/2,z*(d/2-.07),.077,h,.077,m)}
 function bench(back){
 legs(2.8,.68,.86)
 for(let j=0;j<7;j++)box(0,.68,j*.12-.36,2.86,.07,.097,back?clay:iron)
 if(back){for(let j=0;j<5;j++)box(0,.84+j*.132,-.39-j*.022,2.86,.102,.07,clay)
 for(let i of both){box(1.31*i,1.07,-.43,.06,.85,.07).rotation.x=-.14;box(i*1.31,.85,.28,.06,.39,.06);box(1.31*i,1.04,-.05,.08,.06,.8)}}
 }
 switch(id){
 case 2:box(0,.81,0,2.3,.08,1.35,iron,.04);for(let s of both){for(let i of both)rod([i,.77,.55*s],[-i,0,.55*s],.043,gold);box(0,.04,s*.55,2.1,.08,.08)}break
 case 4:drum(0,.43,0,.16,.86,clay,.49);drum(0,1.05,0,.57,.4,clay,.16);drum(0,1.27,0,.72,.06,gold);break
 case 6:legs(3.4,.24,.8);cabinet(0,.47,0,3.4,.57,.79,4,iron);box(0,.78,0,3.5,.06,.85,oak);break
 case 7:rack(1.65,2.65,.68,5,gold);cabinet(0,.43,0,1.63,.63,.68);for(let i of both)box(.038*i,1.68,.32,.035,1.94,.035,gold);break
 case 8:for(let j=0;j<15;j++)for(let i of both)rod([j*.08-.56,.05,-i*.26],[j*.08-.56,.86,i*.41],.017,gold);for(let i of both){box(0,.86,i*.41,1.22,.042,.04);box(0,.04,i*.26,1.25,.05,.045)}break
 case 10:case 14:{
 let n=id===10?7:5,w=id===14?3.6:2.35,h=id===10?4:2.6
 rack(w,h,.62,n,iron,id===10?oak:iron)
 for(let j=0;j<n-1;j++)for(let k=0;k<(2);k++)box((k-.5)*w/3,.12+(j+.5)*(h-.15)/(n-1),0,.046,(h-.15)/(n-1),.61,iron)
 if(id===14)cabinet(0,.45,0,w-.12,.58,.6,3,clay);break}
 case 11:for(let i=0;i<3;i++)box(0,.2+i*.58,0,2.55,.046,.48);for(let x of both)box(x*.99,.82,-.21,.058,1.64,.056,gold);break
 case 12:case 15:for(let i=0;i<3;i++)rack(.67,.84+((i+1)%3)*.45,.67,id===12?3:2,id===15?gold:iron,id===12?oak:iron,(i-1)*.72);break
 case 13:for(let i=-12;i<=12;i++)box(i*.102,1.4,0,.032,2.8,.15,i%4?gold:iron);for(let i of both){box(0,1.4+i*1.38,0,2.56,.055,.17);box(i*.98,.04,0,.1,.08,.76)}break
 case 16:legs(2.2,.45,3);for(let i of both){box(i*1.06,.45,0,.08,.16,3);box(i*1.06,.86,-1.45,.08,1.72,.08);box(0,.45,i*1.46,2.2,.16,.08)}for(let i=0;i<14;i++){box(0,.44,i*.205-1.33,2.1,.04,.098);box(i*.144-.94,1.06,-1.45,.036,1.26,.036,gold)}box(0,1.69,-1.45,2.2,.066,.07);break
 case 17:legs(1,.54,.7,gold);cabinet(0,.7,0,1,.54,.7,2,iron,true);box(0,.13,0,.94,.048,.66);break
 case 18:legs(2.2,1.1,.78,gold);cabinet(0,1.19,0,2.25,.26,.79,2);ring(0,2.03,-.32,.72,.041);drum(0,2.03,-.32,.69,.045,silver).rotation.x=pi/2;break
 case 19:case 20:case 25:case 33:{
 let h=id===19?3.05:id===25?2.35:1.37,w=id===20?2.48:1.94
 legs(w,.19,.77);cabinet(0,.17+h/2,0,w,h,.78,id===20?4:id===33?3:2,id===25?silver:id===20?clay:iron)
 if(id===33)for(let i=0;i<3;i++)for(let j=0;j<5;j++)box(.65*(i-1),1.29-j*.045,.412,.33,.018,.02,silver)
 if(id===25)rack(1.0,2.5,.76,5,iron,oak,1.52)
 break}
 case 21:bench(false);break
 case 22:case 34:{const w=id===34?4.8:3.2;box(0,1.26,0,w,.105,1.45,id===22?oak:iron,.05);for(let i of both){const x=i*w*.27;if(id===22){for(let j of both)rod([x,.048,j*.58],[x,1.24,-j*.48],.087);box(x,.045,0,.17,.09,1.3)}else drum(x,.6,0,.39,1.2,gold)}break}
 case 23:legs(.94,.87,.94);box(0,.88,0,.95,.085,.94,clay);for(let j=-4;j<=4;j++)box(j*.103,1.36,-.43,.048,1,.049,iron);box(0,1.82,-.43,.99,.16,.085,clay);break
 case 24:rack(2.7,1.24,1.07,3);cabinet(-.66,.66,0,1.3,1.05,1.06,2);box(0,1.28,0,3.05,.1,1.31,oak);break
 case 26:rack(1.66,1.15,.7,3,gold);for(let i of both)for(let j of both)drum(i*.78,.016,j*.31,.115,.066).rotation.x=pi/2;break
 case 27:drum(0,1.92,0,.95,.09);drum(0,.96,0,.093,1.9,gold);drum(0,.055,0,.63,.11);ring(0,.51,0,.42,.038,gold).rotation.x=pi/2;for(let i of both)box(0,.51,0,.84,.032,.032,gold).rotation.y=pi*i/4;break
 case 28:drum(0,1.47,0,.49,.093,clay);for(let j=0;j<4;j++){let x=Math.sin(j*pi/2),z=Math.cos(j*pi/2);rod([x*.52,0,z*.52],[x*.31,1.48,z*.31],.035)}ring(0,.53,0,.45,.028,gold).rotation.x=pi/2;break
 case 29:case 30:case 31:legs(2.8,1.25,1.22);box(0,1.26,0,2.91,.093,1.27,id===30?iron:oak);if(id!==31)cabinet(-.9,.68,0,.8,1.04,1.15,3,iron,true);if(id===29)box(0,.8,-.56,2.7,.82,.065);if(id===30)box(.35,1.03,.18,1.59,.056,.86,gold);if(id===31)box(0,1.51,-.45,2.84,.44,.056,clay);break
 case 32:cabinet(0,1.01,0,1,2,.94,4,silver,true);break
 case 36:legs(3.1,1.21,1.52);for(let i=-6;i<=6;i++)box(0,1.22,.117*i,3.15,.07,.103,iron);break
 case 38:for(let i of both){for(let j of both){rod([1.47*i,0,j*.93],[1.47*i,2.68,0],.05);rod([1.05*i,.72,.35*j],[1.05*i,2.65,0],.017,gold)}}box(0,2.67,0,3.25,.1,.1);for(let j=0;j<8;j++)box(0,.74,j*.1-.35,2.21,.06,.08,clay);for(let j=0;j<6;j++)box(0,.8+j*.11,-.34,.1+2.1,.088,.052,clay);break
 case 39:rack(.88,1.13,.88,2,gold);drum(0,1.36,0,.64,.7,clay,.48);drum(0,1.715,0,.58,.016);break
 case 40:legs(3.65,2.55,2.68);for(const i of both)box(0,2.55,i*1.26,3.94,.15,.14);for(let j=0;j<16;j++)box(j*.24-1.8,2.7,0,.106,.18,3.12);break
 case 41:drum(0,.1,0,.57,.2);for(let j=0;j<11;j++)ring(0,1.15,0,1,.027,gold).rotation.y=j*pi/11;break
 }
 return group
}
export function studio(){
 const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
 r.setSize(720,540,false);r.shadowMap.autoUpdate=false;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
 r.toneMapping=T.ACESFilmicToneMapping
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-2,2,1.5,-1.5,.1,45)
 scene.environment=environment(r);scene.environmentIntensity=.65
 const sun=new T.DirectionalLight(0xffedd6,2.1);sun.position.set(-4,7,3);sun.castShadow=true
 sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.009
 Object.assign(sun.shadow.camera,{left:-3,right:3,top:3,bottom:-3})
 const floor=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.18}));floor.rotation.x=-pi/2;floor.receiveShadow=true
 scene.add(floor,sun,new T.HemisphereLight(0xffffff,0xaa8877,1.1))
 let current,model
 function show(id,angle=.55,finish){
 if(current!==id){
 if(model){scene.remove(model);model.traverse(o=>{if(o.geometry){o.geometry.dispose();o.material.dispose()}})}
 model=piece(id);scene.add(model);current=id;r.shadowMap.needsUpdate=true
 const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3())
 let scale=Math.min(3.22/Math.hypot(size.x,size.z),2.35/(size.y+.32*Math.hypot(size.x,size.z)))
 model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);model.scale.setScalar(scale)
 cam.userData.y=size.y*scale*.49
 }
 if(model.userData.finish!==finish){
  model.userData.finish=finish
  model.traverse(({material:m})=>{
   if(!m || m.metalness<.7)return
   m.userData.base??=m.color.clone()
   if(finish==null)m.color.copy(m.userData.base)
   else m.color.setHex(finish).multiplyScalar(.35+.75*Math.sqrt(m.userData.base.r))
  })
 }
 cam.position.set(9*Math.sin(angle),cam.userData.y+3.15,9*Math.cos(angle));cam.lookAt(0,cam.userData.y,0);r.render(scene,cam)
 }
 function preview(active){
  const w=active?420:1080
  if(r.domElement.width!==w)r.setSize(w,w*.75,false)
 }
 return {show,preview,canvas:r.domElement}
}
