const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium_headless_shell-1181/chrome-win/headless_shell.exe',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await b.newPage({reducedMotion:'reduce'}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 const url=require('url').pathToFileURL(process.cwd()+'/Showroom.html').href
 p.setDefaultTimeout(90000)
 await p.emulateMedia({reducedMotion:'no-preference'})
 await p.addInitScript(()=>{
  const start=document.startViewTransition.bind(document)
  document.startViewTransition=fn=>{
   const v=start(fn)
   v.ready.then(()=>{
    window.exam=document.getAnimations().map(a=>[a.animationName,a.effect.pseudoElement,a.effect.getTiming().duration]);window.groups=document.getAnimations().filter(a=>a.effect.pseudoElement?.includes('furniture'))
    if(window.freeze)for(const a of document.getAnimations())if(a.effect.pseudoElement)a.pause()
    window.ready=true
   }).catch(e=>window.problem=e.message)
   return v
  }
 })
 for(const [width,height] of [[1280,860],[390,844]]){
  await p.setViewportSize({width,height})
  await p.goto('about:blank');await p.goto(url+'#/catalogue')
  const card=p.locator('.card').nth(width>700?2:0)
  await card.evaluate(b=>b.scrollIntoView({block:'center'}))
  await p.waitForTimeout(1000)
  if(width>700){await card.hover();await p.waitForSelector('.spinning canvas')}
  await p.evaluate(()=>window.freeze=true)
  await card.click()
  await p.waitForFunction(()=>window.ready||window.problem)
  const meta=await p.evaluate(()=>[window.problem,window.groups?.length,document.documentElement.dataset.travel])
  console.log(width,meta);assert.equal(meta[1],3)
  
  for(const time of [0,340,740]){
   await p.evaluate(t=>{for(const a of document.getAnimations())if(a.effect.pseudoElement)a.currentTime=t},time)
   await p.waitForTimeout(130)
   await p.screenshot({path:'motion'+width+'-'+time+'.jpg',quality:90})
  }
  await p.evaluate(()=>{window.freeze=false;for(const a of document.getAnimations())if(a.effect.pseudoElement)a.finish()})
  const done=()=>p.waitForFunction(()=>!document.documentElement.dataset.travel)
  await done()
  if(width===390)await p.click('.crumb a');else await p.goBack()
  await p.waitForSelector('body[data-page=catalogue]')
  await done()
  assert(await card.evaluate(el=>el.getBoundingClientRect().top<innerHeight))
  await card.click()
  await p.waitForSelector('body[data-page=piece]')
  await done()
  await p.click('#use')
  await p.waitForSelector('body[data-page=project]')
  await done()
  console.log('round trip passed',width)
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()