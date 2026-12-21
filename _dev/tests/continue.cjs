const {JSDOM}=require('jsdom'),assert=require('node:assert/strict'),fs=require('fs')
const read=f=>fs.readFileSync(f,'utf8'),wait=ms=>new Promise(r=>setTimeout(r,ms))
let w,ev,p,call,vol=50,n=0,store={}
const q=s=>w.document.querySelector(s),send=k=>w.dispatchEvent(new w.Event(k))
async function boot(){
 w=new JSDOM(read('auto.html'),{url:'https://cmk-rachio.github.io/synth-fun/auto.html',pretendToBeVisual:true,runScripts:'dangerously',beforeParse(w){
 Object.defineProperty(w,'crypto',{value:require('crypto').webcrypto});w.TextEncoder=TextEncoder
 for(const k in store)w.localStorage.setItem(k,store[k])
 w.HTMLElement.prototype.scrollIntoView=()=>{}
 w.YT={Player:class{constructor(id,o){ev=o.events;p=this;this.opts=o;this.state=5;this.starts=0}cuePlaylist(a){this.cued=a}loadVideoById(id){call=["single",id];this.id=id}loadPlaylist(...a){call=["load",...a];n=a[1]}cuePlaylist(...a){call=["cue",...a];n=a[1]}getVolume(){return vol}setVolume(v){vol=v}destroy(){}getPlaylist(){return ['aaaaaaaaaaa','bbbbbbbbbbb','ccccccccccc']}getPlaylistIndex(){return n}nextVideo(){n++}previousVideo(){n--}getPlayerState(){return this.state}pauseVideo(){this.paused=true;this.state=2}playVideo(){this.starts++;this.state=1}}}
 w.fetch=async url=>url.includes('oembed')?{ok:!url.includes('cccccc'),json:async()=>({title:url.includes('aaaaaa')?'First title':'Second title',author_name:'Artist'})}:{ok:true,text:async()=>read('index.html')}
 }}).window
 await wait(100)
 assert.equal(q('header small').textContent,process.env.SYNTH_BUILD)
}
async function enter(pin='1234'){
 q('#parent').click();assert(!q('#premiumTest'));assert(!q('#pMusic'))
 for(const k of pin)Array.from(w.document.querySelectorAll('#pad button')).find(b=>b.textContent===k).click()
 await wait(350);q('#premiumTest').click()
}
store['synth-playlists-v1']=JSON.stringify([{id:'PL1234567890000',name:'Hidden',visible:false,songs:[['aaaaaaaaaaa','Secret','A']],saved:Date.now()},{id:'PL1234567890001',name:'Sample',visible:true,saved:Date.now(),songs:Array.from({length:58},(_,j)=>[String(j).padStart(11,'0'),'Title '+j,'B'])}])
store['synth9-limit']='35'
;(async()=>{
 await boot()
 const timer=w.setTimeout.bind(w)
 w.setTimeout=(f,t,...args)=>timer(f,[300,1100].includes(t)?15:t,...args)
 const fail=data=>ev.onError({target:p,data}),state=data=>ev.onStateChange({target:p,data})
 q('section button').click();ev.onReady({target:p})
 q('section button').click()
 const run=async(first)=>{
  const initial=call
  assert.equal(initial[0],'load');assert.deepEqual([...initial[1]].map(Number),Array.from({length:12},(_,j)=>first+j))
  p.getPlaylist=()=>initial[1]
  for(let slot=0;slot<12;slot++){n=slot;
   state(1);assert.equal(call,initial);assert.equal(q('#msg').textContent,'Title '+(first+n))
   if(first===13&&slot===0){
    const log=JSON.parse(w.localStorage.getItem('synth-b6-events'))
    assert(log.some(t=>t.includes('#14  Playing 1/12')))
    assert(!log.some(t=>t.includes('#14  Single song')))
   }
   state(0);await wait(30)
   if(slot<11)assert.equal(call,initial)
  }
 }
 await run(0)
 assert.equal(call[1][0],'00000000012')
 fail(2);ev.onReady({target:p});assert.equal(p.id,'00000000012');fail(2);await wait(40)
 await run(13)
 const log=JSON.parse(w.localStorage.getItem('synth-b6-events'))
 assert(log.some(t=>t.includes('#25  Playing 12/12')))
 await run(25)
 await run(37)
 assert.deepEqual([...call[1]].map(Number),Array.from({length:9},(_,j)=>49+j))
 console.log('Passed 1–12, failed #13 isolated once, full queues 14–25 and 26–37, 38–49 and final nine songs')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>w.close())
