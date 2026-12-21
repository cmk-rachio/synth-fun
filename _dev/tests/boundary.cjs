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
store['synth-playlists-v1']=JSON.stringify([{id:'PL1234567890000',name:'Hidden',visible:false,songs:[['aaaaaaaaaaa','Secret','A']],saved:Date.now()},{id:'PL1234567890001',name:'Sample',visible:true,saved:Date.now(),songs:Array.from({length:210},(_,j)=>[String(j).padStart(11,'0'),'Title '+j,'B'])}])
store['synth9-limit']='35'
;(async()=>{
 await boot()
 q('section button').click();ev.onReady({target:p})
 let loads=[]
 p.loadPlaylist=(ids,k)=>{n=k;loads.push(ids[0]);p.state=-1}
 const state=data=>{p.state=data;ev.onStateChange({target:p,data})}
 q('section button').click()
 for(n=0;n<49;n++){state(1);state(0)}
 state(1);n=0;state(0);state(0);await wait(400)
 assert.deepEqual(loads,['00000000000','00000000050'])
 n=49;state(1);state(2);await wait(1400);assert.equal(loads.length,2)
 state(3);await wait(1400);assert.equal(loads.length,2)
 state(1);n=-1;p.state=0;await wait(1450);assert.equal(loads.length,3);assert.equal(loads[2],'00000000100')
 n=49;state(1);state(0);q('#toggle').click();await wait(450);assert.equal(loads.length,3)
 q('#toggle').click();assert.equal(loads[3],'00000000150')
 n=49;state(1);state(0);q('#back').click();await wait(450);assert.equal(loads.length,4)
 console.log('50→51 reset index, duplicate ENDED, pause, buffering, 100→101 missing event, boundary pause/resume, Back passed')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>w.close())
