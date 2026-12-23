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
 w.setTimeout=(f,t,...args)=>timer(f,t===1100?20:t,...args)
 const state=data=>ev.onStateChange({target:p,data}),fail=data=>ev.onError({target:p,data})
 const pick=()=>{ev.onReady({target:p});w.document.querySelectorAll('section button')[7].click();p.getPlaylist=()=>call[1];p.playVideoAt=j=>{n=j;jumps++}}
 let jumps=0
 q('section button').click();pick();const first=call;state(1);n=1;state(3);fail(150);await wait(60)
 assert.equal(n,2);assert.equal(call,first);assert.equal(jumps,1);state(1)
 assert.match(q('#msg').textContent,/Title 9$/);assert.match(w.localStorage.getItem('synth-b6-events'),/#10  Playing 3\/12/)
 q('#prev').click();assert.equal(n,0);state(1);q('#next').click();assert.equal(n,2);state(1)
 q('#back').click();pick();assert.deepEqual([...call[1]].map(Number),[7,9,10,11,12,13,14,15,16,17,18,19])
 const second=call;state(1);n=1;fail(101);n=2;state(1);await wait(60)
 assert.equal(call,second);assert.equal(jumps,3);n=11;fail(150);await wait(60)
 assert.equal(call[1][0],'00000000020')
 // YouTube removes one ID, shifting every later slot.
 const full=call[1],short=[full[0],...full.slice(2)]
 p.getPlaylist=()=>short;n=1;state(1)
 assert.equal(q('#msg').textContent,'Title 22')
 // A late player update must also correct the title without another PLAYING event.
 p.state=1;p.getVideoUrl=()=> 'https://www.youtube.com/watch?v='+full[3]
 await wait(1150);assert.equal(q('#msg').textContent,'Title 23')
 assert.equal(call[1],full)
 // Keep the confirmed video URL until the jump, despite the stale slot.
 q('#prev').click();assert.equal(n,1);delete p.getVideoUrl;state(1)
 q('#prev').click();assert.equal(n,0);state(1)
 q('#next').click();assert.equal(n,1);state(1);assert.equal(call[1],full)
 assert.equal(q('#msg').textContent,'Title 22')
 console.log('Passed #08 → blocked #09 → #10 in slot 3/12, Previous/Next, saved skip, native advance, last slot fallback')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>w.close())
