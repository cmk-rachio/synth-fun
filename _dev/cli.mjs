import {createServer} from 'node:http'
import {readFileSync, readdirSync, statSync, existsSync} from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {setTimeout as wait} from 'node:timers/promises'
import {randomUUID} from 'node:crypto'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const [cmd,...args]=process.argv.slice(2)
const port=Number(process.env.SYNTH_PORT||4371),host='127.0.0.1:'+port,base='http://'+host
const read=f=>readFileSync(f,'utf8')
const build=()=>read('index.html').match(/name="synth-version" content="([A-Z]\d+)"/)?.[1]
const git=(...a)=>execFileSync('git',a,{encoding:'utf8'}).trim()
const files=['index.html','parent.html','auto.html']
const session=randomUUID()
function launch(){
 console.log(base)
 if(process.platform==='darwin'&&!args.includes('--no-open'))spawn('open',[base],{stdio:'ignore'}).unref()
}
async function tests(){
 const env={...process.env,SYNTH_BUILD:build()}
 if(!env.SYNTH_BUILD||!read('index.html').includes("build:'"+env.SYNTH_BUILD+"'"))throw Error('Version mismatch in index.html')
 const scripts=readdirSync('_dev/tests').filter(x=>x.endsWith('.cjs')).sort()
 let failed=0
 async function run(){
  while(queue.length){
   const file=queue.shift()
   await new Promise(done=>{
    const child=spawn(process.execPath,['_dev/tests/'+file],{env,timeout:45000})
    let out=''
    for(const pipe of [child.stdout,child.stderr])pipe.on('data',s=>out+=s)
    child.on('close',code=>{
     if(code!==0||/Uncaught \[|AssertionError|^Error:/m.test(out)){console.error('FAIL',file,out);failed++}
     else console.log('ok',file)
     done()
    })
   })
  }
 }
 const queue=[...scripts]
 await Promise.all([run(),run(),run()])
 if(failed)throw Error(failed+' tests failed')
 console.log(build(),scripts.length+' tests passed')
}
async function verify(){
 const url='https://cmk-rachio.github.io/synth-fun/'
 for(let i=0;i<24;i++){
  if(files.every(f=>{
   try{return execFileSync('curl',['-fsSL','--max-time','10',url+f+'?check='+Date.now()],{maxBuffer:4000000}).equals(readFileSync(f))}catch{return false}
  })){console.log('Verified '+build()+' on GitHub Pages');return}
  await wait(5000)
 }
 throw Error('Live pages do not match local files')
}
async function deploy(){
 if(git('branch','--show-current')!=='main'||git('status','--porcelain','--untracked-files=no'))throw Error('Deploy from a clean, committed main branch')
 const head=git('rev-parse','HEAD')
 const remote=git('remote','get-url','--push','origin')
 if(remote!=='https://github.com/cmk-rachio/synth-fun.git')throw Error('Unexpected deployment remote')
 await tests()
 if(head!==git('rev-parse','HEAD')||git('status','--porcelain','--untracked-files=no'))throw Error('Source changed during tests')
 if(args.includes('--dry-run')){console.log('Ready to push '+head);return}
 git('push','origin',head+':refs/heads/main')
 await verify()
}
const eventLimit=2000,events=[],clients=new Set()
function record(text){
 const line=new Date().toLocaleTimeString()+'  '+text
 events.push(line);if(events.length>eventLimit)events.shift()
 for(const c of clients)c.write(line+'\n')
 console.log(line)
}
const assets=new Map([['/','_dev/console.html'],['/console.js','_dev/console.js'],['/pair/peer.js','pair/peer.js'],['/pair/channel.js','pair/channel.js'],['/pair/qr.js','pair/qr.js'],['/auto.html','auto.html'],['/index.html','index.html']])
for(const f of readdirSync('speech'))if(/\.(js|wasm|txt)$/.test(f))assets.set('/speech/'+f,'speech/'+f)
const updated=()=>files.map(f=>statSync(f).mtimeMs).join('-')
async function handle(req,res){
 const path=req.url.split('?')[0]
 const reply=(code,body='',type='text/plain')=>{
  res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'SAMEORIGIN','Referrer-Policy':'no-referrer'});res.end(body)
 }
 if(req.headers.host!==host||(req.headers.origin&&req.headers.origin!==base))return reply(403)
 if(req.method==='POST'&&path==='/event'){
  if(req.headers.origin!==base||req.headers['x-synth-session']!==session)return reply(403)
  let data=''
  for await(const chunk of req){data+=chunk;if(data.length>450)return reply(413)}
  if(!/^[a-zA-Z0-9 .?#()_+/:↔-]{1,140}$/.test(data))return reply(400)
  record(data);return reply(204)
 }
 if(req.method!=='GET')return reply(405)
 if(path==='/status')return reply(200,JSON.stringify({app:'synth-dev',eventLimit,build:build(),updated:updated(),session:req.headers['x-synth-console']==='1'?session:undefined}),'application/json')
 if(path==='/recent'||path==='/stream'){
  if(req.headers['x-synth-cli']!=='1')return reply(403)
  if(path==='/recent')return reply(200,events.join('\n'))
  res.writeHead(200,{'Content-Type':'text/plain'});res.write('Listening for Synth Auto events\n'+events.map(x=>x+'\n').join(''))
  clients.add(res);res.on('close',()=>clients.delete(res));return
 }
 const file=assets.get(path)
 if(!file)return reply(404)
 const type=({html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',wasm:'application/wasm'})[file.split('.').pop()]||'text/plain'
 if(file==='auto.html'||file==='index.html')return reply(200,read(file).replaceAll('https://cmk-rachio.github.io/synth-fun/',base+'/'),type)
 if(path==='/')return reply(200,read(file).replace('SESSION_TOKEN',session),type)
 return reply(200,readFileSync(file),type)
}
async function start(){
 let active=false
 try{active=(await (await fetch(base+'/status',{signal:AbortSignal.timeout(900)})).json()).app==='synth-dev'}catch{}
 if(active){
  if(cmd==='dev'){launch();return}
  const r=await fetch(base+(args.includes('--live')?'/stream':'/recent'),{headers:{'X-Synth-Cli':'1'}})
  if(!r.ok)throw Error('Cannot read console')
  for await(const chunk of r.body)process.stdout.write(chunk)
  console.log();return
 }
 if(cmd==='logs'&&!args.includes('--live'))throw Error('Start ./synth dev first')
 const server=createServer((req,res)=>handle(req,res).catch(()=>{res.writeHead(500);res.end()}))
 server.on('error',e=>{console.error(e.message);process.exitCode=1})
 server.listen(port,'127.0.0.1',()=>{console.log('Synth Auto '+build()+' · Ctrl+C to stop');launch()})
}
if(cmd==='dev'||cmd==='logs')await start()
else if(cmd==='test')await tests()
else if(cmd==='deploy')await deploy()
else if(cmd==='verify')await verify()
else console.log('./synth dev [--no-open] | logs [--live] | test | deploy [--dry-run] | verify')
