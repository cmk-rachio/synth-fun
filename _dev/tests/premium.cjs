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
;(async()=>{
 await boot();await enter('12341234')
 assert.equal(q('#pSource').children.length,2)
 assert.equal(q('#pSource').value,'PL1234567890001')
 for(let j=0;j<58;j++)send('scrollDown')
 assert.equal(q('#pTitle').textContent,'Title 58')
 const same=q('#pMusic').href;assert.equal(same,'https://music.youtube.com/watch?v=00000000058&list=PL1234567890001')
 q('#pAuto').click();assert(!q('#pMusic'));ev.onReady({target:p});assert.equal(call[0],'load');assert.equal(call[2],8);assert.equal(call[1][8],'00000000058')
 const a=call.slice(1);q('#back').click();await enter()
 assert.equal(q('#pMusic').href,same)
 call=null;q('#pTap').click();assert(!q('#pMusic'))
 assert.equal(p.opts.videoId,a[0][a[1]]);assert.equal(p.opts.playerVars.autoplay,0);assert.equal(p.opts.playerVars.controls,1)
 const first=p;q('#toggle').click();assert.equal(first,p)
 ev.onReady({target:p});assert.equal(call,null);assert(q('#next').hidden);assert(q('#prev').hidden)
 ev.onStateChange({target:p,data:5});assert.match(q('#msg').textContent,/Title 58/)
 assert.equal(p.starts,1)
 ev.onStateChange({target:p,data:1});assert.equal(q('#toggle').textContent,'Pause')
 send('scrollUp');assert.equal(vol,55);send('sideClick');assert(p.paused)
 ev.onStateChange({target:p,data:2});await wait(270);send('sideClick');assert.equal(p.starts,2)
 ev.onAutoplayBlocked();assert.match(q('#msg').textContent,/inside video/)
 ev.onError({target:p,data:150});assert.match(q('#msg').textContent,/150/)
 assert.equal(call,null)
 q('#back').click();assert(q('#now').hidden);assert(!q('#pMusic'));assert(q('section').textContent.includes('Sample'))
 await enter();assert.equal(q('#pMusic').href,same);q('#pSource').value='';q('#pSource').onchange();assert(!q('#pMusic').href.includes('list='))
 q('#pMusic').addEventListener('click',e=>e.preventDefault());q('#pMusic').click();await wait(25);assert(q('#panel').hidden);assert(!q('#pMusic'))
 q('section button').click();q('section button').click();ev.onReady({target:p});assert.equal(call[0],'load');assert.equal(call[1][0],'00000000000');assert(!q('#next').hidden);assert(!q('#prev').hidden)
 console.log('Passed single-track ID, Play, side-button resume, error handling, hidden list, external URL, PIN relock, wheel, pause, next, unchanged main app')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>w.close())
