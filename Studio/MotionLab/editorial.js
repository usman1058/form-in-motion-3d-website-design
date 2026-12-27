import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {piece} from './pieces.js'
import {environment} from './geometry.js'
export function photography(){
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
r.setSize(1440,1152,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
r.toneMapping=T.ACESFilmicToneMapping
const env=environment(r)
return k=>{
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(33,1.25,.1,100)
 scene.environment=env;scene.environmentIntensity=.42
 const test=k>=3
 const mat=(color,metalness=0,roughness=.8)=>new T.MeshStandardMaterial({color,roughness,metalness})
 const put=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o}
 const box=(x,y,z,w,h,d,m,bevel=0)=>put(bevel?new RoundedBoxGeometry(w,h,d,3,bevel):new T.BoxGeometry(w,h,d),m,x,y,z)
 const iron=mat(0x35302e,.86,.27),gold=mat(0xc4804b,.85,.32)
 const plaster=mat([0xc5a17d,0x9b9f96,0xbe835f][k]||0xd6cbbc)
 box(0,-.055,0,60,.11,60,plaster)
 box(0,3,-1.6,46,7,.1,plaster)
 if(!test){
 const n=[9,35,3][k],m=piece(n);scene.add(m)
 if(k===0){
 const pale=mat(0xe2d8c3),terra=mat(0x81462c)
 for(let j=0;j<5;j++)box(-.84+j*.078,.33,0,.072,.41,.32,j%2?pale:terra)
 for(let j=0;j<3;j++)box(.73,1.172+j*.07,0,.58,.06,.35,j%2?terra:pale)
 put(new T.TorusGeometry(.17,.048,16,70),gold,-.49,2.36,0)
 box(-.49,2.17,0,.37,.065,.16,iron)
 for(let x of [.16,.42])put(new T.CylinderGeometry(.075,.135,x+.15,48),x>.2?terra:pale,x,.64+(x+.15)/2,0)
 }
 const height=[1.35,.77,.52][k]
 cam.position.set([2.1,-2.6,2.34][k],[2.05,1.88,2.08][k],[5.55,4.63,4.48][k]);cam.lookAt(0,height,0)
 for(let j=0;j<24;j++)box(-2.45-j*.105,2.6,-1.42,.065,5.2,.27,plaster)
 for(let j=0;j<14;j++)box(3.5,3.2,-7+j*.76,1.9,.12,.17,plaster)
 if(k===2){box(.3,1.85,-1.44,2.45,2.92,.12,mat(0x904729));put(new T.CylinderGeometry(.84,.84,.06,96),mat(0xe3b887),.06,1.76,-1.34).rotation.x=Math.PI/2}
 }else{
 const glass=new T.MeshStandardMaterial({color:0x9ac6bf,transparent:true,opacity:.43,roughness:.12,metalness:.48})
 const wood=mat(0xb16d3c,.02,.52)
 for(let s of [-1,1]){
 for(let d of [-1,1])box(s*1.49,.795,d*.415,.09,1.59,.09,iron,.008)
 for(let h of [.058,1.55])box(s*1.49,h,0,.09,.09,.8,iron,.006)
 box(0,1.55,s*.415,3.02,.09,.09,iron,.005)
 for(let j=0;j<9;j++)box(s*1.49,.795,(j-4)*.083,.028,1.45,.027,gold,.004)
 }
 box(0,.22,0,3,.06,.81,iron,.008)
 box(0,1.616,0,3.13,.047,.965,iron,.009)
 box(0,1.66,0,3.21,.055,1.02,[gold,wood,glass][k-3],.01)
 if(k===4)for(let j=0;j<116;j++)box(0,1.688,(j-58)*.0086,3.18,.001,.0015,mat(j%3?0x91502a:0xe5ad7b))
 cam.position.set(3.18,2.99,4.55);cam.lookAt(.18,.89,0)
 }
 // Contact shadows anchor the pieces to the set.
 const c=document.createElement('canvas');c.width=c.height=256
 const pen=c.getContext('2d'),g=pen.createRadialGradient(128,128,0,128,128,128)
 g.addColorStop(0,'#20130acf');g.addColorStop(.46,'#180d0672');g.addColorStop(1,'#0000')
 pen.fillStyle=g;pen.fillRect(0,0,256,256)
 const shadow=new T.Mesh(new T.PlaneGeometry(4.15,k===0?1.35:2.7),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(c),depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.004;scene.add(shadow)
 const sun=new T.DirectionalLight(0xffebd5,3.25)
 sun.position.set(5,6,2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.009;sun.shadow.bias=-.00008
 Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5})
 scene.add(sun,new T.HemisphereLight(0xfff5ed,0xb1a19a,.46))
 r.render(scene,cam)
 return r.domElement.toDataURL('image/webp',.935)
}
}

