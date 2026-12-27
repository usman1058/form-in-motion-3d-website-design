const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium_headless_shell-1181/chrome-win/headless_shell.exe',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await b.newPage({reducedMotion:'reduce'}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 const url=require('url').pathToFileURL(process.cwd()+'/Showroom.html').href
 p.setDefaultTimeout(90000)

 await p.goto(require('url').pathToFileURL(process.cwd()+'/Showroom.html').href)
 for(const width of [320,768,1024,1440]){
  await p.setViewportSize({width,height:860})
  for(const path of ['','catalogue','piece/10','workshop','project','questions','size-planner','worldwide']){
   const issue=await p.evaluate(async path=>{
    if(location.hash!=='#/'+path)await new Promise(resolve=>{addEventListener('popstate',resolve,{once:true});location.hash='#/'+path})
    await document.fonts.ready
    if(document.documentElement.scrollWidth>innerWidth)return [...document.querySelectorAll('section:not([hidden]) *')].filter(el=>el.getBoundingClientRect().right>innerWidth+2).map(el=>el.id||el.className||el.tagName).slice(0,6)
   },path)
   if(issue)errors.push([width,path,issue])
  }
  console.log(width,errors)
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
