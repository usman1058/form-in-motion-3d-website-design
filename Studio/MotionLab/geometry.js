import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
const pi=Math.PI
export function collection(){
const metal=new T.MeshStandardMaterial({color:0xf0c7a4,roughness:.255,metalness:.95})
const dark=new T.MeshStandardMaterial({color:0x514540,metalness:.82,roughness:.3})
const edge=new T.MeshStandardMaterial({color:0xe2ab68,metalness:1,roughness:.21})
function mesh(group,geo,mat,x=0,y=0,z=0){
 const part=new T.Mesh(geo,mat);part.castShadow=part.receiveShadow=true;part.position.set(x,y,z);group.add(part);return part
}
const box=(g,w,h,d,r,mat,...pos)=>mesh(g,new RoundedBoxGeometry(w,h,d,3,r),mat,...pos)
function pipe(g,points,r,mat,closed=false){
 const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed)
 return mesh(g,new T.TubeGeometry(path,64,r,10,closed),mat)
}
const table=new T.Group(),lid=new T.Group(),ribs=[]
table.add(lid)
function oval(y,h,mat,r){
 const lathe=[]
 for(let i=0;i<=8;i++){let a=i*pi/8-pi/2;lathe.push(new T.Vector2(r-.028+.028*Math.cos(a),Math.sin(a)*h/2))}
 lathe.unshift(new T.Vector2(0,-h/2));lathe.push(new T.Vector2(0,h/2))
 const m=mesh(lid,new T.LatheGeometry(lathe,128),mat,0,y);m.scale.z=.595
}
oval(1.092,.115,dark,2.04);oval(1.037,.026,metal,2.018)
for(let i=0;i<36;i++){
 const a=i*pi/18, points=[]
 for(let j=0;j<32;j++){
 const b=j*pi/16, y=.526+.495*Math.sin(b), r=1.17+.31*Math.cos(b)+.21*Math.sin(b+.7)
 const t=a+.36*Math.sin(b)+.17*Math.cos(b)
 points.push([1.094*r*Math.cos(t),y,.645*r*Math.sin(t)])
 }
 const tube=pipe(table,points,.033,metal,true)
 ribs.push({tube,a})
}
const chair=new T.Group(),strips=[]
// Bent strips follow the same seat-to-back profile with a shallow transverse scoop.
for(let i=-9;i<=9;i++){
 const x=i*.093,s=x*x*.17
 const pts=[[.86,.18],[1.01,.6],[.96,.88+s],[.71,.99+s],[.08,.81+s],[-.37,.79+s],[-.64,1.04],[-.91,1.89],[-1.14,2.16],[-1.28,2.13],[-1.33,2.03]]
 const curve=new T.CatmullRomCurve3(pts.map(([z,y])=>new T.Vector3(x,y,z)))
 const v=[],idx=[]
 for(let j=0;j<=72;j++){
 const p=curve.getPointAt(j/72),n=curve.getTangentAt(j/72)
 for(let k=0;k<12;k++){
 const a=k*pi/6,w=.041*Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.45),h=.019*Math.sin(a)
 v.push(p.x+w,p.y+h*n.z,p.z-h*n.y)
 if(j<72){const b=j*12+k,c=j*12+(k+1)%12;idx.push(b,c,b+12,c,c+12,b+12)}
 }}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals()
 strips.push(mesh(chair,geo,metal))
}
metal.side=T.DoubleSide
for(let x of [-.74,.74]){
 pipe(chair,[[x,.86,.86],[x,.46,.98],[x,.11,.81],[x,.048,.56],[x,.048,-.7],[x,.12,-.98],[x,.34,-1.06],[x,1.65,-.94]],.046,dark)
 pipe(chair,[[x,.96,.69],[x,1.23,.64],[x,1.38,.48],[x,1.4,-.56],[x,1.36,-.96]],.037,metal)
}
for(let z of [.7,-.38])box(chair,1.79,.07,.06,.02,dark,0,z>0?.92:.73,z)
const desk=new T.Group(),arches=[]
box(desk,4.0,.13,1.04,.055,dark,0,1.995,0)
box(desk,3.93,.033,.99,.015,metal,0,1.92,0)
for(let i=-5;i<=5;i++){
 const z=i*.086
 let pts=[[-1.69,.042,z],[-1.69,1.1,z],[-1.65,1.69,z],[-1.52,1.83,z],[-1.28,1.865,z],[0,1.865,z],[1.28,1.865,z],[1.52,1.83,z],[1.65,1.69,z],[1.69,1.1,z],[1.69,.042,z]]
 arches.push(pipe(desk,pts,.042,metal))
 for(let sign of [-1,1]){
 const ring=[]
 for(let j=0;j<48;j++){const a=j*pi/24;ring.push([sign*(1.15+.46*Math.cos(a)),.94+.877*Math.sin(a),z])}
 arches.push(pipe(desk,ring,.029,metal,true))
 }
}
box(desk,3.43,.075,.96,.03,dark,0,.04,0)
return {table,chair,desk,lid,ribs,strips,arches,metal,edge}
}
export function environment(renderer){
 const w=512,h=256,pixels=new Float32Array(w*h*4)
 for(let i=0;i<w;i++)for(let j=0;j<h;j++){
 const u=i/w,v=j/h
 let a=.042+.22*v
 for(const [x,y,dx,dy,b] of [[.26,.62,.024,.3,6],[.74,.68,.052,.17,5],[.52,.82,.2,.052,4],[.04,.51,.045,.24,3],[.39,.5,.009,.4,5],[.84,.51,.007,.4,4]]){
 a+=b*Math.exp(-(((u-x)/dx)**8+((v-y)/dy)**8))
 }
 pixels.set([a*1.04,a,a*.96,1],(j*w+i)*4)
 }
 const tex=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.FloatType)
 tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true
 const pm=new T.PMREMGenerator(renderer),result=pm.fromEquirectangular(tex)
 pm.dispose();tex.dispose();return result.texture
}

