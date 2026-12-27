import {extend} from './after.js'
import * as T from 'three'
import {collection,environment} from './geometry.js'
const $=s=>document.querySelector(s),room=$('#room'),article=$('article')
const labels=[
 ['01   /   Custom metal furniture','Bent into','form.','Made-to-order pieces in iron and steel, shaped around your space.','See how it’s built'],
 ['02   /   Anatomy of the Arc','Inside','the curve.','Thirty-six curves turn beneath a single oval top. Scroll to bring the pieces together.','Explore seating'],
 ['03   /   The Fold chair','A softer','line.','A sweep of metal strips follows the curve of the seat, from the front edge to the back.','Explore consoles'],
 ['04   /   The Span console','Frame','the room.','Choose a width, a finish and a silhouette. Start with this console or bring your own sketch.','Browse featured pieces']]
const designs=['Arc coffee table','Arc coffee table','Fold lounge chair','Span console']
const stops=[0,1,2,3],names=['Champagne','Silver','Copper'],tones=[0xf4ceab,0xe4e9f0,0xde875b],selected=[0,1,0]
let index=-1,p=0,target=0,active=false,px=0,py=0,mx=0,my=0,renderer,draw,portrait=false
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=(a,b,x)=>{let f=clamp((x-a)/(b-a));return f*f*(3-2*f)}
function go(i){scrollTo({top:($('main').offsetHeight-room.offsetHeight)*stops[i]/3,behavior:reduce.matches?'instant':'smooth'})}
for(const [i,label] of labels.entries()){
 const b=document.createElement('button')
 b.innerHTML='0'+(i+1)+'<span></span>';b.setAttribute('aria-label',label[0]);b.onclick=()=>go(i);$('.rail').append(b)
}
const modelId=()=>Math.max(0,index-1)
function change(){
 const k=selected[modelId()]
 $('#finishname').textContent=names[k]
 document.querySelectorAll('#finishes button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===k)))
 wake()
}
names.forEach((name,i)=>{
 const b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name+' finish');b.innerHTML='<b style="--c:#'+tones[i].toString(16)+'"></b>'
 b.onclick=()=>{selected[modelId()]=i;change()};$('#finishes').append(b)
})
$('#save').onclick=()=>{
 if(!$('#qty').reportValidity())return
 const a=document.createElement('a');a.download='Furniture brief.txt'
 a.href=URL.createObjectURL(new Blob([$('#brief select').value+'\nFinish: '+($('#choice').value||'Open to suggestions')+'\nQuantity: '+$('#qty').value+'\nSetting: '+$('#setting').value+'\nDestination: '+($('#destination').value||'To confirm')+'\nSize: '+($('#measure').value||'To confirm')+'\nNotes: '+$('#brief textarea').value],{type:'text/plain'}));a.click();$('#brief small').textContent='Download requested. Your brief stays on this device.';setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
$('#explore').onclick=()=>index===3?browse():go(index+1)
function browse(){$('#featured').scrollIntoView({behavior:reduce.matches?'instant':'smooth'})}
$('#next').onclick=()=>index===3?browse():go(index+1)
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go))
function update(){
 const k=Math.round(p)
 if(k!==index){
 if(index>=0&&!reduce.matches)article.animate([{filter:'blur(2px)'},{filter:'blur(0)'}],{duration:320,easing:'ease-out',composite:'add'})
 index=k
 const [meta,a,b,desc,cta]=labels[k]
 $('.meta').textContent=meta;$('h1').innerHTML=a+'<br> <i>'+b+'</i>';$('article p').textContent=desc
 $('#explore').textContent=cta+(' ↓')
 $('#model').innerHTML='<small>0'+(modelId()+1)+'</small>'+designs[k]+' ↗'
 $('.tag').textContent=k===3?'View collection':k?'Keep scrolling':'Scroll to explore'
 $('#next').setAttribute('aria-label',$('.tag').textContent);$('.next').style.transform=''
 if(!draw)showPoster()
 change()
 }
 const diff=p-k
 article.style.opacity=reduce.matches?1:1-.23*smooth(.17,.48,Math.abs(diff))
 article.style.translate=reduce.matches?'':('0 '+(-diff*56)+'px')
 document.querySelectorAll('.rail button').forEach((b,i)=>{b.setAttribute('aria-current',i===k?'true':'false');b.firstElementChild.style.transform='scaleX('+clamp(p===3?1:(p+.15-i)*1.25)+')'})
 if(draw && scrollY<$('main').offsetHeight)draw()
}
function tick(){
 const jump=reduce.matches
 p+=(target-p)*(jump?1:.22)
 if(Math.abs(p-target)<.0005)p=target
 mx+=(px-mx)*.09;my+=(py-my)*.09
 update()
 active=p!==target||Math.abs(mx-px)+Math.abs(my-py)>.002
 if(active)requestAnimationFrame(tick)
}
function wake(){if(!active){active=true;requestAnimationFrame(tick)}}
let exit=0
function track(){
 if(document.body.dataset.page && document.body.dataset.page!=='home')return
 const height=room.offsetHeight,end=$('main').offsetHeight-height
 document.querySelector('header').classList.toggle('paperNav',scrollY>end+12)
 const prev=exit
 exit=reduce.matches?0:clamp((scrollY-end)/height)
 target=clamp(scrollY/Math.max(1,end))*3
 if(prev!==exit||p!==target||scrollY<=end)wake()
}
addEventListener('scroll',track,{passive:true})
addEventListener('pointermove',e=>{if(scrollY<$('main').offsetHeight&&!reduce.matches&&e.pointerType==='mouse'){px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5;wake()}})
function showPoster(){ document.querySelector('#fallback').src=(innerWidth/innerHeight<=.9?phonePosters:posters)[Math.max(index,0)] }
function fallback(){
 draw=null;$('#fallback').hidden=false;showPoster();addEventListener('resize',showPoster)
 $('#finishes').style.display='none';if(renderer)renderer.domElement.hidden=true
}
try{
 renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
 room.prepend(renderer.domElement)
 renderer.domElement.addEventListener('webglcontextlost',fallback)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.1,80)
 scene.environment=environment(renderer);scene.environmentIntensity=.58
 const {table,lid,chair,desk,ribs,strips,arches,metal}=collection()
 scene.add(table,chair,desk)
 const sun=new T.DirectionalLight(0xffedd6,1.7);sun.position.set(3,6,-4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:20});sun.shadow.normalBias=.013;sun.shadow.bias=-.0002
 scene.add(sun,new T.HemisphereLight(0xfff5e8,0x755947,.7))
 const floor=new T.Mesh(new T.PlaneGeometry(100,100),new T.ShadowMaterial({opacity:.30}))
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor)
 const ctx=document.createElement('canvas');ctx.width=ctx.height=256;const c=ctx.getContext('2d'),g=c.createRadialGradient(128,128,0,128,128,128)
 g.addColorStop(0,'#000f');g.addColorStop(.5,'#000c');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,256,256)
 const ao=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(ctx),transparent:true,opacity:.88,depthWrite:false}))
 ao.rotation.x=-Math.PI/2;ao.position.y=.004;scene.add(ao)
 const backdrop=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{res:{value:new T.Vector2()},phase:{value:0},tilt:{value:0},mob:{value:0}},vertexShader:`
 varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}`,
 fragmentShader:`
 varying vec2 v;uniform vec2 res;uniform float phase,tilt,mob;
 float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 float noise(vec2 p){vec2 f=fract(p);p=floor(p);f=f*f*(3.-2.*f);return mix(mix(rnd(p),rnd(p+vec2(1,0)),f.x),mix(rnd(p+vec2(0,1)),rnd(p+1.),f.x),f.y);}
 void main(){
 float asp=res.x/res.y;vec2 q=(v-vec2(mix(.692,.50,mob)+tilt,mix(.55,.36,mob)))*vec2(asp,1.);
 float s=phase;float t=smoothstep(.06,.98,s),u=smoothstep(1.18,1.82,s),w=smoothstep(2.18,2.84,s);
 float R=mix(.395,min(.32,asp*.46),mob);
 float h=mix(.30,.25,mob)+.046*t-.08*u+.04*w;
 float dist=length(q)/R;
 vec3 clay=vec3(.43,.238,.162);float grit=noise(q*280.)*.038+noise(q*63.)*.028+noise(q*12.)*.032;
 float light=exp(-dist*dist*.54);
 vec3 wall=clay*(.5+light*1.2+q.x*.25);
 wall+=vec3(.18,.084,.036)*exp(-12.*abs(dist-1.));
 wall=mix(wall,mix(vec3(.88,.42,.22),vec3(1.0,.855,.63),smoothstep(-.31,.37,q.y+.14*q.x)),1.-smoothstep(.994,1.,dist));
 vec3 slate=vec3(.087,.078,.065)+vec3(.27,.24,.21)*light;
 float grid=max(step(.991,fract(q.x*10.)),step(.991,fract(q.y*10.)));
 slate+=.044*grid+.38*exp(-abs(q.x-.24)*90.);
 wall=mix(wall,slate,t);
 float rib=.5+.5*cos(q.x*134.+s*6.);
 vec3 steel=vec3(.21,.19,.17)+vec3(.49,.46,.42)*light*(.58+.24*rib+.18*pow(rib,6.))+.26*smoothstep(.28,.34,q.x+q.y*.45);
 wall=mix(wall,steel,u);
 float arch=length(vec2(q.x,max(0.,q.y-.08)));
 vec3 sandstone=vec3(.56,.42,.32)*(.4+light)+.1*step(.76,fract((q.x-.5*q.y)*5.));
 sandstone=mix(sandstone,vec3(.24,.135,.066)+vec3(.65,.56,.39)*smoothstep(-.28,.43,q.y),1.-smoothstep(R,R+.004,arch));
 wall=mix(wall,sandstone,w);
 float z=max(0.,h-v.y);
 vec3 base=mix(mix(mix(clay,vec3(.19,.17,.14),t),vec3(.36,.33,.30),u),vec3(.56,.45,.35),w);
 vec3 ground=base*(.72+.8*exp(-abs(q.x)*3.)-.62*z)+.15*exp(-abs(q.x-z*.27)*7.)*(1.-t);
 ground+=.14*w*step(.75,fract((q.x+z*1.6)*5.));
 vec3 col=mix(wall,ground,1.-smoothstep(h-.002,h+.003,v.y));
 col+=(grit-.053)*.76+.047*(rnd(gl_FragCoord.xy)-.5);
 gl_FragColor=vec4(col,1.);
 }`}))
 backdrop.frustumCulled=false;backdrop.renderOrder=-10;scene.add(backdrop)
 function resize(){
 const W=room.clientWidth,H=room.clientHeight;if(!W||!H)return;portrait=W/H<=.9
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(W,H)
 cam.aspect=W/H;backdrop.material.uniforms.res.value.set(W,H);backdrop.material.uniforms.mob.value=+portrait
 track()
 }
 addEventListener('resize',resize);resize()
 draw=()=>{
 const s=reduce.matches?index:p,explode=smooth(0,1,s)-smooth(1,1.48,s),a=smooth(1.12,1.88,s),b=smooth(2.12,2.88,s)
 const angle=mx*.17
 const move=portrait?4.1:5.6
 table.visible=a<1;chair.visible=a>0&&b<1;desk.visible=b>0
 table.position.x=-move*a;chair.position.x=move*(1-a-b);desk.position.x=move*(1-b)
 table.rotation.y=-.47+angle+s*.94
 lid.position.y=explode*.96
 ribs.forEach(({tube,a},j)=>{tube.position.set(Math.cos(a)*explode*.57,explode*(.12+.14*Math.cos(3*a)),Math.sin(a)*explode*.44)})
 chair.rotation.y=-.74+angle+1.6*(s-2)
 strips.forEach((m,i)=>{m.position.y=(1-smooth(1.51+i*.013,1.80+i*.011,s))*1.9})
 desk.rotation.y=-.44+angle+exit*.65+1.23*(s-3)
 arches.forEach((m,i)=>{m.position.z=(1-smooth(2.48+i*.005,2.83+i*.005,s))*(i-16)*.17})
 const baseHeight=.56+.53*explode+.48*a-.05*b
 const dist=(1-.18*exit)*(6.35+1.02*explode+1.23*a+.2*b)*(portrait?Math.max(1.16/cam.aspect,1.48):Math.max(1,1.95/cam.aspect))
 const elev=.32+.18*(Math.sin(Math.PI*a)+Math.sin(Math.PI*b))-.12*explode+.04*a-.13*b+my*.08
 cam.position.set(0,baseHeight+Math.sin(elev)*dist,Math.cos(elev)*dist)
 cam.lookAt(0,baseHeight,0)
 cam.setViewOffset(room.clientWidth,room.clientHeight,room.clientWidth*(portrait?0:-.175),0,room.clientWidth,room.clientHeight)
 if(portrait)cam.setViewOffset(room.clientWidth,room.clientHeight,0,-room.clientHeight*.135,room.clientWidth,room.clientHeight)
 ao.position.x=a<.5?table.position.x:b<.5?chair.position.x:desk.position.x
 ao.scale.set(4.8+explode-.9*a+1.1*b,2.8+.6*a-1.6*b,1)
 metal.color.setHex(tones[selected[0]]).lerp(new T.Color(tones[selected[1]]),a).lerp(new T.Color(tones[selected[2]]),b)
 scene.environmentRotation.y=s*.41+mx*.2
 backdrop.material.uniforms.phase.value=s;backdrop.material.uniforms.tilt.value=mx*.013
 renderer.render(scene,cam)
 }
}catch(e){console.warn(e);fallback()}
if(reduce.matches)document.querySelector('main').style.height='400svh'
track();p=target;update()
extend({go,track,change,modelId,reduce,selected,names,tones})




const mast=$('header'),toggle=$('#menu')
function menu(on){mast.classList.toggle('menuOpen',on);toggle.setAttribute('aria-expanded',on);toggle.textContent=on?'Close':'Menu'}
toggle.onclick=()=>menu(!mast.classList.contains('menuOpen'))
document.addEventListener('click',e=>{if(!toggle.contains(e.target)&&mast.classList.contains('menuOpen'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mast.classList.contains('menuOpen')){menu(false);toggle.focus()}})
