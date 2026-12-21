const {JSDOM}=require('jsdom'),assert=require('node:assert/strict'),fs=require('fs')
const {spawn}=require('node:child_process'),{EventEmitter}=require('node:events')
const read=f=>fs.readFileSync(f,'utf8'),wait=ms=>new Promise(r=>setTimeout(r,ms))
const port=20000+process.pid%30000,base='http://127.0.0.1:'+port
const server=spawn(process.execPath,['synth','dev','--no-open'],{env:{...process.env,SYNTH_PORT:String(port)}})
let rabbit,mac,peer,player,events,expire,pulse
const packets=[]
class Peer extends EventEmitter{
 constructor(id){super();this.id=id;if(typeof id==='string')peer=this;setTimeout(()=>this.emit('open'),5)}
 connect(id){
  assert.equal(id,peer.id)
  const a=new EventEmitter(),b=new EventEmitter()
  a.open=b.open=true
  b.send=data=>{packets.push(data);setImmediate(()=>a.emit('data',data))}
  a.close=b.close=()=>{if(a.open){a.open=b.open=false;a.emit('close');b.emit('close')}}
  setTimeout(()=>{peer.emit('connection',b);a.emit('open');b.emit('open')},5)
  return a
 }
 destroy(){this.destroyed=true}
}
const r=s=>rabbit.document.querySelector(s),m=s=>mac.document.querySelector(s)
async function enter(pin){
 r('#parent').click();assert(!r('#liveLog'))
 for(const k of pin)Array.from(r('#pad').children).find(b=>b.textContent===k).click()
 await wait(430);r('#liveLog').click();await wait(30)
}
async function pair(pin){
 await enter(pin)
 const code=r('#liveCode').textContent
 assert.match(code,/^\d{3} \d{3} \d{3}$/)
 m('#code').value=code;m('#connect').click();await wait(60)
 assert.equal(m('#match').textContent,r('#liveCode').textContent)
 assert.equal(packets.at(-1).match,m('#match').textContent)
 assert.deepEqual(Object.keys(packets.at(-1)),['match'])
 assert.match(r('#liveNote').textContent,/4 hours/);expire=null
 r('#liveApprove').click();await wait(60)
 assert.match(m('#notice').textContent,/Connected/)
 assert(r('#panel').hidden)
 assert.equal(typeof expire,'function')
}
;(async()=>{
 for(let i=0;i<50;i++){try{if((await fetch(base+'/status')).ok)break}catch{}await wait(50)}
 assert.equal((await fetch(base+'/recent')).status,403)
 assert.equal((await fetch(base+'/event',{method:'POST',body:'intruder'})).status,403)
 assert.equal((await fetch(base+'/.git/config')).status,404)
 assert.equal((await fetch(base+'/BACKLOG.md')).status,404)
 assert.match(await (await fetch(base+'/auto.html')).text(),new RegExp(base))
 mac=new JSDOM(await (await fetch(base)).text(),{url:base,runScripts:'dangerously'}).window
 mac.Peer=Peer
 let offline=false
 mac.fetch=(u,o={})=>offline?Promise.reject(Error('offline')):fetch(base+u,{...o,headers:{...o.headers,origin:base}})
 mac.eval(read('_dev/console.js')+'\nwindow.testLog={record,flush,pending}')
 rabbit=new JSDOM(read('auto.html'),{url:'https://cmk-rachio.github.io/synth-fun/auto.html',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){
  Object.defineProperty(w,'crypto',{value:require('crypto').webcrypto});w.TextEncoder=TextEncoder
  const timer=w.setTimeout.bind(w)
  w.setTimeout=(f,t,...args)=>{if(t===14400000)expire=f;return timer(f,t,...args)}
  const interval=w.setInterval.bind(w)
  w.setInterval=(f,t,...args)=>{if(t===30000)pulse=f;return interval(f,t,...args)}
  w.HTMLElement.prototype.scrollIntoView=()=>{}
  let count=0
  Object.defineProperty(w.navigator,'wakeLock',{value:{async request(){
   const lock=new w.EventTarget()
   lock.release=async()=>lock.dispatchEvent(new w.Event('release'))
   if(++count===1)w.setTimeout(()=>lock.release(),10)
   w.lastLock=lock;return lock
  }}})
  w.Peer=Peer;w.fetch=async()=>({ok:true,text:async()=>read('index.html')})
  w.YT={Player:class{constructor(id,o){events=o.events;player=this}loadPlaylist(ids,pos){this.ids=ids;this.pos=pos}getPlaylistIndex(){return this.pos}getPlaylist(){return this.ids}destroy(){}getVolume(){return 30}}}
  w.localStorage.setItem('synth-playlists-v1',JSON.stringify([{id:'PL12345678901',visible:true,name:'Private list',songs:Array.from({length:60},(_,i)=>[String(i).padStart(11,'0'),'Private song','Private artist']),saved:Date.now()}]))
 }}).window
 await wait(120);assert(!peer)
 await pair('12341234')
 r('section button').click();r('section button').click();events.onReady({target:player});events.onStateChange({target:player,data:1})
 await wait(140)
 const recent=await (await fetch(base+'/recent',{headers:{'X-Synth-CLI':'1'}})).text()
 assert.match(recent,/#01 +Playing 1\/12/);assert(!recent.includes('Private'));assert(!recent.includes('1234'))
 assert(!JSON.stringify(packets).includes('Private'))
 assert.match(recent,/Screen released/)
 assert.equal(recent.match(/Screen awake/g).length,2)
 const now=rabbit.Date.now
 const start=now()
 rabbit.Date.now=()=>start+3*3600000
 pulse()
 assert.equal(packets.at(-1).event,'Screen awake')
 assert(!peer.destroyed)
 rabbit.Date.now=now
 await wait(80)
 offline=true
 Object.defineProperty(rabbit.document,'hidden',{value:true,configurable:true})
 await rabbit.lastLock.release()
 rabbit.document.dispatchEvent(new rabbit.Event('visibilitychange'))
 await wait(80)
 assert.match(m('#build').textContent,/MAC OFFLINE/)
 assert.match(m('#notice').textContent,/Connected/)
 offline=false
 await wait(1800)
 await wait(100)
 const replay=await (await fetch(base+'/recent',{headers:{'X-Synth-CLI':'1'}})).text()
 assert.match(replay,/App hidden/)
 assert.equal(replay.match(/Screen awake/g).length,3)
 Object.defineProperty(rabbit.document,'hidden',{value:false})
 r('#back').click();r('#up').click();await enter('1234')
 assert(peer.destroyed);assert.equal(r('#parent').textContent,'Parent')
 r('#done').click()
 await pair('1234');expire();assert(peer.destroyed);assert.equal(r('#parent').textContent,'Parent')
 await pair('1234')
 rabbit.Date.now=()=>now()+14400001
 const before=packets.length
 pulse();assert(peer.destroyed);assert.equal(packets.length,before)
 rabbit.Date.now=now
 await enter('1234');r('#liveCancel').click();assert(peer.destroyed)
 // Four hours of 30-second health reports exceed the old 300-event limit.
 server.stdout.resume()
 offline=true
 for(let j=0;j<480;j++)mac.testLog.record('Sample '+j)
 assert.match(m('#events').textContent,/Sample 0/)
 offline=false
 await wait(30);await mac.testLog.flush()
 for(let j=0;j<50&&mac.testLog.pending.length;j++)await wait(100)
 assert.equal(mac.testLog.pending.length,0)
 const history=await (await fetch(base+'/recent',{headers:{'X-Synth-CLI':'1'}})).text()
 assert.match(history,/Live started/);assert.match(history,/Sample 479/)
 assert.equal(history.match(/Sample /g).length,480)
 console.log('Verified PIN, pre-approval privacy, confirmation, events, local server, manual stop, expiry and cancellation')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{mac?.close();rabbit?.close();server.kill()})
