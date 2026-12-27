import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export function signature(id){
 const {PI,cos,sin}=Math
 const group=new T.Group()
 const steel=color=>new T.MeshStandardMaterial({color,roughness:.28,metalness:.84})
 const dark=steel(0x423b37),honey=steel(0xd6a370),russet=steel(0x9d4e33)
 const parts=new Map()
 function add(g,m,x=0,y=0,z=0){
  if(!parts.has(m))parts.set(m,[])
  parts.get(m).push((g.index?g.toNonIndexed():g).translate(x,y,z))
 }
 function beam(x,y,z,w,h,d,m=dark){add(new RoundedBoxGeometry(w,h,d,2,.012),m,x,y,z)}
 function path(pts,r,m){
  const spline=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
  add(new T.TubeGeometry(spline,68,r,10),m)
 }
 function arch(x,z,r,h,m,thick){
  const points=[[x-r,.05,z],[x-r,h*.5,z]]
  for(let i=0;i<=16;i++)points.push([x-r*cos(PI*i/16),h+r*sin(PI*i/16),z])
  points.push([x+r,h*.5,z],[x+r,.05,z])
  path(points,thick,m)
 }
 if(id===9){
  // Paired barrel vaults, staggered crowns and inset bronze edge bands.
  for(let i=0;i<9;i++){
   const z=(i-4)*.071
   arch(-.51,z,.54,2.23,i===0||i===8?dark:honey,i===0||i===8?.032:.014)
   arch(.58,z,.505,1.61,i===0||i===8?dark:honey,i===0||i===8?.032:.014)
  }
  for(let j=0;j<4;j++){
   let y=.105+j*.502
   beam(.02,y,0,2.24,.06,.667);beam(.02,y+.007,.334,2.21,.011,.007,honey)
  }
  beam(-.51,2.113,0,1.13,.059,.667)
  beam(-.51,2.12,.334,1.1,.011,.007,honey)
  for(const x of [-1.05,.05,1.085])beam(x,.04,0,.08,.08,.64)
 }else if(id===35){
  // Individual steel ribbons run continuously over the seat and back.
  for(let i=-18;i<=18;i++){
   const x=i*.076,bend=.10*(i/18)**2
   const p=[[.52,.50],[.53,.63],[.46,.72],[.14,.72+ bend],[-.14,.676+bend],[-.35,.72+bend],[-.48,.93],[-.56,1.34],[-.62,1.54],[-.73,1.56]]
   path(p.map(([z,y])=>[x,y,z]),.03,i===18||i===-18?honey:russet)
  }
  for(let x of [-1.1,1.1]){
   path([[x,.64,.44],[x,.23,.51],[x,.06,.41],[x,.05,-.39],[x,.12,-.55],[x,.64,-.71],[x,1.46,-.68]],.053,dark)
   path([[x,.67,.28],[x,1.01,.24],[x,1.105,.13],[x,1.105,-.35],[x,1.05,-.55]],.025,honey)
  }
  for(const [y,z] of [[.641,.42],[.63,-.16],[1.41,-.64]])beam(0,y,z,2.78,.054,.05)
 }else{
  for(let i=0;i<3;i++){
   const x=i*.84-.84,z=i*.28-.25,r=.75-i*.102,h=1.15-i*.244,m=[dark,russet,honey][i]
   add(new T.CylinderGeometry(r,r,.068,96),m,x,h,z)
   add(new T.TorusGeometry(r-.011,.012,8,96).rotateX(PI/2),honey,x,h-.023,z)
   const start=i===0?.56:i===1?1.6:0,end=i===0?4.15:i===1?4.6:2*PI
   for(let j=0;j<=(i===2?31:24);j++){
    const a=start+(end-start)*j/(i===2?32:24)
    add(new T.CylinderGeometry(.02,.02,h-.046,10),m,x+(r-.06)*cos(a),h/2,z-(r-.06)*sin(a))
   }
   add(new T.TorusGeometry(r-.06,.029,10,90,end-start).rotateX(-PI/2).rotateY(start),m,x,.03,z)
  }
 }
 for(const [m,geos] of parts)group.add(new T.Mesh(mergeGeometries(geos),m))
 return group
}

