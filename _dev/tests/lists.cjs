const {JSDOM}=require('jsdom'),assert=require('node:assert/strict'),fs=require('fs')
const read=f=>fs.readFileSync(f,'utf8'),wait=ms=>new Promise(r=>setTimeout(r,ms))
let w,ev,p,call,vol=50,n=0,store={}
const q=s=>w.document.querySelector(s),send=k=>w.dispatchEvent(new w.Event(k))
async function boot(){
 w=new JSDOM(read('auto.html'),{url:'https://cmk-rachio.github.io/synth-fun/auto.html',pretendToBeVisual:true,runScripts:'dangerously',beforeParse(w){
 Object.defineProperty(w,'crypto',{value:require('crypto').webcrypto});w.TextEncoder=TextEncoder
 for(const k in store)w.localStorage.setItem(k,store[k])
 w.HTMLElement.prototype.scrollIntoView=()=>{}
 w.YT={Player:class{constructor(id,o){ev=o.events;p=this}cuePlaylist(a){this.cued=a}loadVideoById(id){call=["single",id];this.id=id}loadPlaylist(...a){call=a;n=a[0].index||0}getVolume(){return vol}setVolume(v){vol=v}destroy(){}getPlaylist(){return ['aaaaaaaaaaa','bbbbbbbbbbb','ccccccccccc']}getPlaylistIndex(){return n}nextVideo(){n++}previousVideo(){n--}getPlayerState(){return 1}pauseVideo(){this.paused=true}}}
 w.fetch=async url=>url.includes('oembed')?{ok:!url.includes('cccccc'),json:async()=>({title:url.includes('aaaaaa')?'First title':'Second title',author_name:'Artist'})}:{ok:true,text:async()=>read('index.html')}
 }}).window
 await wait(100)
 assert.equal(q('header small').textContent,process.env.SYNTH_BUILD)
}
async function edit(pin){
 q('#parent').click();assert(!q('#parentLists'))
 for(const k of pin)Array.from(w.document.querySelectorAll('#pad button')).find(b=>b.textContent===k).click()
 await wait(400);q('#parentLists').click()
}
function add(name,id){
 q('#addList').click();q('#listName').value=name;q('#listUrl').value='https://music.youtube.com/playlist?list='+id+'&si=privateToken';q('#listSave').click()
}
;(async()=>{
 await boot();assert.equal(q('section').children.length,3)
 await edit('12341234')
 add('Radio','RD123456789012345');assert(q('#listWarning'));q('#listUrl').value='https://fake.example/playlist?list=PL123456789012345';q('#listSave').click();assert(q('#listWarning'));q('#listCancel').click()
 add('Ski','PL123456789012345');add('Ride','PL123456789012346');add('Dup','PL123456789012346')
 assert.match(q('#listWarning').textContent,/Already/);q('#listCancel').click()
 assert(!w.localStorage.getItem('synth-playlists-v1').includes('privateToken'))
 q('#listDone').click();assert.equal(q('section').children.length,5)
 send('scrollDown');assert.match(q('section .active').textContent,/Ride/);send('sideClick')
 assert(!q('#up').hidden);assert(q('#now').hidden);assert(q('#cueMount'));assert.equal(call,undefined)
 const stale=ev,original=p
 ev.onReady({target:p});assert.equal(p.cued.list,'PL123456789012346');assert.equal(call,undefined)
 ev.onStateChange({target:p,data:5});await wait(80)
 assert.match(q('section').textContent,/First title/);assert.match(q('section').textContent,/Second title/);assert.match(q('section').textContent,/Title unavailable/)
 send('scrollDown');assert.match(q('section .active').textContent,/Second title/);await wait(270);send('sideClick')
 ev.onReady({target:p});assert.equal(call[0].list,'PL123456789012346');assert.equal(call[0].index,1)
 ev.onStateChange({target:p,data:1});assert(q('#star').hidden);assert.match(q('#msg').textContent,/Second title/)
 send('scrollUp');assert.equal(vol,55);q('#next').click();ev.onStateChange({target:p,data:1});assert.equal(n,2)
 await wait(280);send('sideClick');assert(p.paused)
 q('#back').click();assert.match(q('section .active').textContent,/Track 3/)
 q('input').value='Second';q('input').oninput();assert.equal(q('section').children.length,1)
 q('section button').click();ev.onReady({target:p});assert.equal(call[0].index,1);q('#back').click();assert.equal(q('input').value,'Second')
 q('#up').click();assert.match(q('section .active').textContent,/Ride/)
 q('input').value='Ski';q('input').oninput();q('section button').click();const slow=ev,slowPlayer=p
 q('#up').click();slow.onReady({target:slowPlayer});slow.onStateChange({target:slowPlayer,data:5})
 assert.equal(q('input').value,'Ski');assert.match(q('section .active').textContent,/Ski/);assert(!q('#cueMount'))
 q('input').value='';q('input').oninput()
 await edit('1234');q('#managed button').click();Array.from(w.document.querySelectorAll('#panel button')).find(b=>b.textContent==='Hide playlist').click()
 q('#listDone').click();store={...w.localStorage};w.close();await boot();assert(!q('section').textContent.includes('Ski'));assert.match(q('section').textContent,/Ride/)
 assert(q('#continueSong'));send('scrollUp');assert.match(q('section .active').textContent,/Recent/)
 send('scrollDown');assert.equal(q('section .active'),q('#continueSong'))
 send('scrollDown');send('scrollDown');send('sideClick');assert.equal(q('section').children.length,15)
 q('section button').click();ev.onReady({target:p});assert.equal(call[0].length,15);q('#back').click();q('#up').click()
 assert.equal(q('section').children.length,5)
 await edit('1234');q('#managed button').click();Array.from(w.document.querySelectorAll('#panel button')).find(b=>b.textContent==='Show playlist').click()
 q('#managed button').click();const rm=Array.from(w.document.querySelectorAll('#panel button')).find(b=>b.textContent==='Remove from device');rm.click();rm.click();assert.equal(q('#managed').children.length,1)
 w.close();console.log('Passed PIN, links, duplicates, filtering, hardware, playback, persistence, access and removal')
})().catch(e=>{console.error(e);w.close();process.exitCode=1})
