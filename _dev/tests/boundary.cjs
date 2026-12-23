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
 q('section button').click();ev.onReady({target:p})
 let loads=[]
 const state=data=>{p.state=data;ev.onStateChange({target:p,data})}
 let ids,jumps=[]
 p.loadPlaylist=(list,k)=>{ids=list;n=k;loads.push(ids[0]);p.state=-1}
 p.getPlaylist=()=>ids
 p.playVideoAt=k=>{n=k;jumps.push(k)}
 q('section button').click()
 n=2;state(1);q('#next').click();assert.equal(n,3);state(1)
 q('#prev').click();assert.equal(n,2);state(1)
 assert.deepEqual(jumps,[3,2]);assert.equal(loads.length,1)
 assert.match(w.localStorage.getItem('synth-b6-events'),/Next in queue 4\/12/)
 let seeks=[]
 p.getDuration=()=>181.5;p.getCurrentTime=()=>20
 p.seekTo=(t,a)=>seeks.push([t,a])
 q('#next').click();q('#next').click()
 assert.deepEqual(seeks,[[180.5,true]]);assert.equal(n,2);assert.equal(loads.length,1)
 assert.match(w.localStorage.getItem('synth-b6-events'),/Next seek to end/)
 state(0);n=3;state(1);assert.equal(q('#msg').textContent,'Title 3')
 q('#prev').click();assert.equal(n,2);state(1)
 q('#next').click();const clock=w.Date.now;w.Date.now=()=>clock()+2100
 q('#next').click();w.Date.now=clock;assert.equal(n,3);state(1)
 p.getCurrentTime=()=>181;q('#next').click();assert.equal(seeks.length,2);assert.equal(n,3)
 state(0);n=4;state(1);p.getCurrentTime=()=>20
 p.seekTo=()=>{throw Error('unsupported')};q('#next').click();assert.equal(n,5);state(1)
 p.seekTo=(t,a)=>seeks.push([t,a])
 state(2);q('#next').click();assert.equal(n,6);assert.equal(seeks.length,2)
 n=11;state(1);q('#next').click();assert.equal(seeks.length,3);assert.equal(loads.length,1)
 state(0);state(0);await wait(400);state(1)
 assert.equal(n,0);assert.deepEqual(loads,['00000000000','00000000012'])
 q('#prev').click();state(1);assert.equal(n,11)
 loads=loads.slice(-1)
 state(0);q('#next').click();state(1);await wait(400)
 assert.equal(n,0);assert.deepEqual(loads,['00000000000','00000000012'])
 q('#prev').click();assert.equal(n,11);state(1);assert.equal(ids[11],'00000000011')
 q('#prev').click();assert.equal(n,10);state(1);assert.equal(loads.length,3)
 // Two quick taps before YouTube reports the first change.
 p.playVideoAt=k=>jumps.push(k)
 q('#prev').click();q('#prev').click();assert.deepEqual(jumps.slice(-2),[9,8])
 assert.equal(loads.length,3)
 loads=loads.slice(-1)
 for(n=0;n<11;n++){state(1);state(0)}
 state(1);n=0;state(0);state(0);await wait(400)
 assert.deepEqual(loads,['00000000000','00000000012'])
 n=11;state(1);state(2);await wait(1400);assert.equal(loads.length,2)
 state(3);await wait(1400);assert.equal(loads.length,2)
 state(1);n=-1;p.state=0;await wait(1450);assert.equal(loads.length,3);assert.equal(loads[2],'00000000024')
 n=11;state(1);state(0);q('#toggle').click();await wait(450);assert.equal(loads.length,3)
 q('#toggle').click();assert.equal(loads[3],'00000000036')
 n=11;state(1);state(0);q('#back').click();await wait(450);assert.equal(loads.length,4)
 console.log('12→13 reset index, duplicate ENDED, pause, buffering, 24→25 missing event, boundary pause/resume, Back passed')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>w.close())
