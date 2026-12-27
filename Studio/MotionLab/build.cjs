const fs=require('fs'),es=require('esbuild')
const base=f=>fs.readFileSync(f).toString('base64')
let page=fs.readFileSync('layout.html','utf8').replace('SERIF',base('node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2')).replace('SANS',base('node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2'))
page=page.replace('AFTER_HTML',()=>fs.readFileSync('after.html','utf8')).replace('AFTER_CSS',()=>fs.readFileSync('after.css','utf8')).replace('PICTURES',()=>JSON.stringify(Array.from({length:41},(_,i)=>'data:image/webp;base64,'+base('pieces/'+(i+1)+'.webp'))))
page=page.replace('</html>',()=> '<!--'+fs.readFileSync('Licenses.txt','utf8').replaceAll('--','- -')+'--></html>')
for(const [key,file] of [['FEATURE_HTML','edition.html'],['MATERIAL_HTML','planner.html'],['CUSTOM_HTML','custom.html'],['ANSWERS_HTML','answers.html'],['WORLD_HTML','world.html']])page=page.replace(key,()=>fs.readFileSync(file,'utf8'))
page=page.replace('</style>',()=>fs.readFileSync('edition.css','utf8')+fs.readFileSync('world.css','utf8')+fs.readFileSync('refine.css','utf8')+fs.readFileSync('system.css','utf8')+fs.readFileSync('travel.css','utf8')+'</style>').replace('APP_CODE',()=> 'const editorials='+JSON.stringify(Array.from({length:3},(_,i)=>'data:image/webp;base64,'+base('pieces/scene'+i+'.webp')))+';APP_CODE')
const js=es.buildSync({entryPoints:['stage.js'],bundle:true,minify:true,write:false,legalComments:'inline'}).outputFiles[0].text
for(const id of [0,1,2,3])if(fs.existsSync('poster'+id+'.jpg'))page=page.replace('P'+id+'URL','data:image/jpeg;base64,'+base('poster'+id+'.jpg'))
for(let id=0;id<4;id++)if(fs.existsSync('phone'+id+'.jpg'))page=page.replace('M'+id+'URL','data:image/jpeg;base64,'+base('phone'+id+'.jpg'))
fs.writeFileSync('Showroom.html',page.replace('APP_CODE',()=>js.replaceAll('</script','<\\/script')))


