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
store['synth-playlists-v1']=JSON.stringify([{id:'PL1234567890000',name:'Hidden',visible:false,songs:[['aaaaaaaaaaa','Secret','A']],saved:Date.now()},{id:'PL1234567890001',name:'Sample',visible:true,saved:Date.now(),songs:Array.from({length:80},(_,j)=>[String(j).padStart(11,'0'),'Title '+j,'B'])}])
store['synth9-limit']='35'
;(async()=>{
 const pick=(idx=6)=>{ev.onReady({target:p});p.state=-1;p.getPlaylist=()=>[];w.document.querySelectorAll('section button')[idx].click()}
 const speed=()=>{const timer=w.setInterval.bind(w),clock=w.Date.now;let ms=0;w.Date.now=()=>clock()+ms;w.setInterval=(f,t)=>timer(f,t===1000?10:t);return ()=>{ms+=26000}}
 const fail=data=>ev.onError({target:p,data})
 await boot();let tick=speed();q('section button').click()
 for(const signal of ['duration','time','loaded','play','pause','buffer','blocked']){
  pick();const same=p
  if(signal==='duration')p.getDuration=()=>20
  if(signal==='time')p.getCurrentTime=()=>4
  if(signal==='loaded')p.getVideoLoadedFraction=()=>0.1
  if(signal==='buffer')p.state=3
  if(signal==='blocked')ev.onAutoplayBlocked()
  if(['play','pause','buffer','waiting'].includes(signal))ev.onStateChange({target:p,data:{play:1,pause:2,buffer:3,waiting:-1}[signal]})
  tick();await wait(40);assert.equal(p,same,signal);q('#back').click()
  // Consume any one-time manual reselect on a different song.
  pick(1);ev.onStateChange({target:p,data:1});q('#back').click()
 }
 pick();let first=p;tick();await wait(45);assert.notEqual(p,first)
 ev.onReady({target:p});assert.equal(p.id,'00000000006')
 p.state=-1;p.getPlaylist=()=>[];first=p;tick();await wait(45);assert.notEqual(p,first)
 ev.onReady({target:p});assert.equal(call[1][0],'00000000007')
 assert.deepEqual(JSON.parse(w.localStorage.getItem('synth-skip-v1')),[])
 ev.onStateChange({target:p,data:1});q('#back').click();pick();fail(2);ev.onReady({target:p});fail(150)
 assert.equal(JSON.parse(w.localStorage.getItem('synth-skip-v1'))[0][0],'00000000006')
 store={...w.localStorage};w.close()
 store['synth-skip-v1']=JSON.stringify([['00000000006',Date.now()+85000000],['00000000005',Date.now()-1]])
 await boot();q('section button').click();pick(4)
 assert.deepEqual([...call[1]].map(Number),[4,5,...Array.from({length:48},(_,j)=>7+j)])
 n=2;ev.onStateChange({target:p,data:1});assert.match(q('#msg').textContent,/Title 7$/)
 q('#back').click();pick();assert.equal(call[1][0],'00000000007')
 q('#back').click();q('#up').click();q('#parent').click()
 for(const k of '12341234')Array.from(w.document.querySelectorAll('#pad button')).find(b=>b.textContent===k).click()
 await wait(450);q('#playLog').click();assert.match(q('#resetSkips').textContent,/\(1\)/)
 q('#resetSkips').click();assert.deepEqual(JSON.parse(w.localStorage.getItem('synth-skip-v1')),[])
 console.log('Passed silent retry and advance, 7 activity guards, local skip, expiry, mapping, PIN reset')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>w.close())
