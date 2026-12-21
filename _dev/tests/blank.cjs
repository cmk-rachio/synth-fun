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
 await boot()
 const timer=w.setInterval.bind(w),clock=w.Date.now;let ms=0;w.Date.now=()=>clock()+ms
 w.setInterval=(f,t)=>timer(f,t===1000?8:t)
 const tick=async secs=>{ms+=secs*1000;await wait(30)}
 const state=data=>{p.state=data;ev.onStateChange({target:p,data})}
 const init=()=>{p.state=-1;ev.onReady({target:p})}
 const pick=()=>{init();w.document.querySelectorAll('section button')[6].click()}
 q('section button').click()
 pick();let same=p;state(-1);await tick(12);state(-1);await tick(12);assert.equal(p,same)
 await tick(2);assert.notEqual(p,same);init();assert.equal(p.id,'00000000006')
 state(-1);await tick(26);init();assert.equal(call[1][0],'00000000007')
 state(1);q('#back').click()
 pick();same=p;state(3);await tick(35);assert.equal(p,same);await tick(11);assert.notEqual(p,same)
 init();state(1);q('#back').click()
 pick();same=p;let time=0;p.getCurrentTime=()=>time;p.getDuration=()=>100
 for(let j=0;j<8;j++){time+=18;await tick(18);assert.equal(p,same)}
 state(2);await tick(90);assert.equal(p,same);state(1);q('#back').click()
 pick();same=p;state(-1);ev.onAutoplayBlocked();await tick(75);assert.equal(p,same)
 state(1);q('#back').click();pick();same=p;p.state=undefined;await tick(26);assert.notEqual(p,same)
 init();q('#back').click();same=p;await tick(90);assert.equal(p,same);assert(q('#now').hidden)
 assert.deepEqual(JSON.parse(w.localStorage.getItem('synth-skip-v1')),[])
 // Reproduce the stalled queue and consecutive blocked singles around #39–40.
 const timeout=w.setTimeout.bind(w)
 w.setTimeout=(f,t,...args)=>timeout(f,t===1100||t===300?15:t,...args)
 q('#up').click();q('section .active').click();init()
 for(let j=0;j<38;j++)send('scrollDown')
 send('sideClick');assert.equal(call[1][0],'00000000038')
 p.getDuration=()=>20;state(-1);await tick(46);init()
 for(const id of ['00000000038','00000000039','00000000040']){
  assert.deepEqual(call,['single',id])
  ev.onError({target:p,data:150});await wait(50)
 }
 assert.deepEqual(call,['single','00000000041'])
 const skipped=JSON.parse(w.localStorage.getItem('synth-skip-v1'))
 assert.deepEqual(skipped.map(([id])=>Number(id)),[38,39,40])
 assert(skipped.every(([,until])=>Math.abs(until-w.Date.now()-86400000)<2000))
 state(1);state(0);await wait(60)
 assert.equal(call[0],'load');assert.equal(call[1].length,12);assert.equal(call[1][0],'00000000042')
 console.log('Passed populated queue, repeated waiting, frozen buffering, no state, advancing time, pause, blocked, Back and #07 to #08')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>w.close())
