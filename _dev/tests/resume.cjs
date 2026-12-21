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
const key='synth-continue-v1',lists='synth-playlists-v1'
const playlist={id:'PL1234567890001',name:'Sample',visible:true,saved:Date.now(),
 songs:Array.from({length:80},(_,j)=>[String(j).padStart(11,'0'),'Title '+j,'Artist'])}
const state=data=>{p.state=data;ev.onStateChange({target:p,data})}
const ready=()=>{p.getPlaylist=()=>call?.[1]||[];ev.onReady({target:p})}
const saved=()=>JSON.parse(w.localStorage.getItem(key))
const restart=async()=>{store={...w.localStorage};w.close();call=null;await boot();assert(!call)}
;(async()=>{
 store[lists]=JSON.stringify([playlist]);await boot()
 assert(!q('#continueSong'));q('section button').click();ready()
 w.document.querySelectorAll('section button')[3].click()
 let seconds=31;p.getCurrentTime=()=>seconds
 const timer=w.setInterval.bind(w)
 w.setInterval=(f,t)=>timer(f,t===5000?15:t)
 state(1);seconds=67.8;await wait(65);assert.equal(saved().seconds,67)
 seconds=75;state(2);assert.equal(saved().seconds,75)
 await restart()
 assert.match(q('#continueSong').textContent,/1:15 · Title 3/)
 send('sideClick');ready()
 assert.equal(call[1][0],playlist.songs[3][0]);assert.equal(call[1].length,12);assert.equal(call[3],75)
 p.getCurrentTime=()=>88;state(1);w.dispatchEvent(new w.Event('pagehide'));assert.equal(saved().seconds,88)
 const original=w.localStorage.getItem(key)
 playlist.songs.reverse();w.localStorage.setItem(lists,JSON.stringify([playlist]))
 await restart();q('#continueSong').click();ready()
 assert.equal(call[1][0],playlist.songs[76][0]);assert.equal(call[3],88)
 p.getCurrentTime=()=>89;state(1);n=1;p.getCurrentTime=()=>4;state(1)
 assert.equal(saved().id,playlist.songs[77][0]);assert.equal(saved().seconds,4)
 q('#back').click();q('#up').click();q('section button:nth-child(2)').click();ready()
 q('section button').click();assert.equal(call[3],0)
 for(const library of [[],[{...playlist,visible:false}],[{...playlist,songs:playlist.songs.slice(0,30)}]]){
  w.localStorage.setItem(lists,JSON.stringify(library));w.localStorage.setItem(key,original)
  await restart();assert(!q('#continueSong'));assert(!saved())
 }
 w.localStorage.setItem(key,'broken');await restart();assert(!q('#continueSong'))
 q('section button').click();ready();q('section button:nth-child(2)').click()
 p.getCurrentTime=()=>21;state(1);q('#back').click();await restart()
 assert(q('#continueSong'));q('#continueSong').click();ready()
 assert.equal(call[2],1);assert.equal(call[3],21)
 console.log('Resume, reorder, wheel, visibility, timer, pause, Back and mixed library passed')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>w.close())
