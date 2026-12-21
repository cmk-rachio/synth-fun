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
store['synth-playlists-v1']=JSON.stringify([{id:'PL1234567890000',name:'Hidden',visible:false,songs:[['aaaaaaaaaaa','Secret','A']],saved:Date.now()},{id:'PL1234567890001',name:'Sample',visible:true,saved:Date.now(),songs:Array.from({length:25},(_,j)=>[String(j).padStart(11,'0'),'Title '+j,'B'])}])
store['synth9-limit']='35'
;(async()=>{
 await boot()
 const click=()=>q('section button').click()
 click();assert(!p.opts.videoId);ev.onReady({target:p});assert(!call);assert.equal(p.starts,0)
 const warm=p,first=ev
 q('section button:nth-child(3)').click()
 assert.equal(call[1].length,25);assert.equal(call[2],2);assert.equal(p,warm);assert.equal(call[1][call[2]],'00000000002');assert.equal(vol,35)
 ev.onStateChange({target:p,data:5});ev.onStateChange({target:p,data:5});assert.equal(p.starts,1)
 ev.onStateChange({target:p,data:1});send('sideClick');assert(p.paused)
 ev.onStateChange({target:p,data:2});ev.onStateChange({target:p,data:5});assert.equal(p.starts,1)
 q('#back').click();call=null;first.onReady({target:warm});assert(!call)
 const cold=p;click();assert.equal(p,cold);assert(!call);ev.onReady({target:p});assert.equal(call[1][call[2]],'00000000000')
 ev.onAutoplayBlocked();ev.onStateChange({target:p,data:5});assert.equal(p.starts,0)
 q('#toggle').click();assert.equal(p.starts,1)
 q('#back').click();const late=ev,unused=p;call=null;q('#up').click();late.onReady({target:unused});assert(!call)
 const yt=w.YT;delete w.YT;click();click();assert(!call);w.YT=yt;w.onYouTubeIframeAPIReady();ev.onReady({target:p});assert.equal(call[1][call[2]],'00000000000')
 console.log('Passed preloaded, cold, delayed API, silent browsing, volume cap, pause, stale callbacks and blocked fallback')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>w.close())
