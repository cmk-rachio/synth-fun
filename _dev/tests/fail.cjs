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
 const timer=w.setTimeout.bind(w)
 w.setTimeout=(f,t,...args)=>timer(f,t===12000?85:t===1100?15:t,...args)
 const fail=data=>ev.onError({target:p,data}),state=data=>ev.onStateChange({target:p,data}),title=()=>q('#msg').textContent
 q('section button').click();ev.onReady({target:p});p.state=-1
 w.document.querySelectorAll('section button')[8].click()
 assert.equal(call[1][0],'00000000008');assert.equal(call[1].length,12)
 const initial=call;state(-1);await wait(110);state(3);await wait(110)
 assert.equal(call,initial);assert.doesNotMatch(title(),/Retry|Slow/);assert.equal(q('#toggle').textContent,'Play')
 fail(150);fail(150);state(0);await wait(30)
 assert.equal(call[1][0],'00000000009');fail(100);await wait(30);assert.equal(call[1][0],'00000000010')
 const id=k=>String(k).padStart(11,'0')
 for(let k=10;k<18;k++){
  fail(101);await wait(35);assert.equal(call[1][0],id(k+1))
 }
 // Song 11 in this run succeeds and resets the consecutive failure count.
 state(1);fail(150);await wait(35);assert.equal(call[1][0],id(19))
 for(let k=19;k<28;k++){
  fail(100);await wait(35);assert.equal(call[1][0],id(k+1))
 }
 fail(101);await wait(110);assert.match(title(),/Try Next/);assert.doesNotMatch(title(),/101/);assert.match(w.localStorage.getItem("synth-b6-events"),/Error 101/);assert.equal(call[1][0],id(28))
 assert.match(w.localStorage.getItem('synth-b6-events'),/Skip limit reached/)
 q('#next').click();assert.equal(call[1][0],id(29));state(0);assert.equal(call[1][0],id(29))
 await wait(110);assert.equal(q('#toggle').textContent,'Play');fail(5);assert.equal(q('#toggle').textContent,'Retry')
 const old=ev,prev=p;q('#toggle').click();assert.notEqual(prev,p);ev.onReady({target:p});assert.equal(p.id,id(29))
 old.onError({target:prev,data:150});state(1);state(0);await wait(370);assert.equal(call[1][0],id(30))
 fail(5);await wait(110);assert.match(title(),/Try Next/);assert.match(w.localStorage.getItem("synth-b6-events"),/Error 5/);q('#prev').click();assert.equal(call[1][call[2]],id(29));assert.equal(call[2],11)
 fail(150);q('#back').click();await wait(120);assert(q('#now').hidden)
 console.log('Passed errors 100/101/150/5, bounded skips, duplicate events, Next, fresh retry, stale events, auto advance, Previous, Back')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>w.close())
