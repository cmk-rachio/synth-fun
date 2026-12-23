const {JSDOM}=require('jsdom'),assert=require('node:assert/strict'),fs=require('fs')
const read=f=>fs.readFileSync(f,'utf8'),wait=ms=>new Promise(r=>setTimeout(r,ms))
let w,ev,p,call,vol=50,n=0,store={}
const q=s=>w.document.querySelector(s),send=k=>w.dispatchEvent(new w.Event(k))
async function boot(){
 w=new JSDOM(read('auto.html'),{url:'https://cmk-rachio.github.io/synth-fun/auto.html',pretendToBeVisual:true,runScripts:'dangerously',beforeParse(w){
 Object.defineProperty(w,'crypto',{value:require('crypto').webcrypto});w.TextEncoder=TextEncoder
 for(const k in store)w.localStorage.setItem(k,store[k])
 w.HTMLElement.prototype.scrollIntoView=()=>{}
 w.YT={Player:class{constructor(id,o){ev=o.events;p=this}loadVideoById(id){call=["single",id];this.id=id}loadPlaylist(...a){call=a}getVolume(){return vol}setVolume(v){vol=v}destroy(){}getPlaylist(){return ['abc','def']}getPlaylistIndex(){return n}nextVideo(){n++}previousVideo(){n--}getPlayerState(){return 1}pauseVideo(){this.paused=true}}}
 w.fetch=async()=>({ok:true,text:async()=>read('index.html')})
 }}).window
 await wait(100)
 assert.equal(q('header small').textContent,process.env.SYNTH_BUILD)
}
async function edit(pin){
 q('#parent').click();assert(!q('#parentLists'))
 for(const k of pin)Array.from(w.document.querySelectorAll('#pad button')).find(b=>b.textContent===k).click()
 await wait(400);q('#parentLists').click()
}
const EventEmitter=require('events')
let host,phone
class Peer extends EventEmitter{
 constructor(id){super();if(typeof id==='string')host=this;setTimeout(()=>this.emit('open'),5)}
 connect(id){assert.equal(typeof id,'string');const a=new EventEmitter(),b=new EventEmitter()
 a.send=msg=>setImmediate(()=>b.emit('data',msg));b.send=msg=>setImmediate(()=>a.emit('data',msg));a.open=true
 setTimeout(()=>{host.emit('connection',b);a.emit('open')},5);return a}
 destroy(){}
}
;(async()=>{
 await boot();await edit('12341234')
 w.Peer=Peer;w.TextDecoder=TextDecoder;w.eval(read('pair/channel.js'));w.eval(read('pair/qr.js'))
 const qr=w.qrcode;let url;w.qrcode=(...a)=>{let inst=qr(...a),add=inst.addData;inst.addData=t=>{url=t;add(t)};return inst}
 q('#fromPhone').click();await wait(120);assert(q('#pairCode svg'));assert(url.includes('parent.html?v=36#'))
 let calls=0
 phone=new JSDOM(read('parent.html'),{url,runScripts:'dangerously',beforeParse(x){
 Object.defineProperty(x,'crypto',{value:require('crypto').webcrypto});x.TextEncoder=TextEncoder;x.TextDecoder=TextDecoder;x.Peer=Peer;x.eval(read('pair/channel.js'))
 x.google={accounts:{oauth2:{initTokenClient(opts){
 assert(opts.scope.endsWith('/youtube.readonly'));return {requestAccessToken(){opts.callback({access_token:'test-only'})}}
 }}}}
 x.fetch=async(u,o)=>{assert.equal(o.headers.Authorization,'Bearer test-only');if(u.includes('/videos?')){
 const ids=new URL(u).searchParams.get('id').split(',');assert(ids.length<=50)
 return {ok:true,json:async()=>({items:ids.map(id=>({id,status:{embeddable:true}}))})}
 }
 if(u.includes('playlistItems?')){
  assert(u.includes('PL12345678902'));const a=Number(new URL(u).searchParams.get('pageToken')||0);
  return {ok:true,json:async()=>({nextPageToken:a<450?String(a+50):'',items:Array.from({length:50},(_,j)=>({snippet:{title:'Song '+(a+j)+' extended playlist testing title',videoOwnerChannelTitle:'Test performer',resourceId:{videoId:String(a+j).padStart(11,'0')}}}))})}
 }
 assert(u.includes('mine=true'));calls++
 return {ok:true,json:async()=>({nextPageToken:calls===1?'more':null,items:[{id:'PL1234567890'+calls,snippet:{title:'Choice '+calls},status:{privacyStatus:'unlisted'}}]})}}
 }}).window
 await wait(120)
 const f=s=>phone.document.querySelector(s);f('script[src*="accounts.google"]').onload();f('#login').click();await wait(30)
 assert.equal(f('#options').children.length,2);f('#options label:last-child input').click();f('#send').click();await wait(350)
 assert.match(f('#note').textContent,/Received/);assert.equal(q('#reviewNames').textContent,'Choice 2 · 500 songs')
 assert(!w.localStorage.getItem('synth-playlists-v1'));q('#approveLists').click();q('#listDone').click()
 assert.match(q('section').textContent,/Choice 2/);assert(!JSON.stringify(w.localStorage.getItem('synth-playlists-v1')).includes('test-only'))
 store={...w.localStorage};w.close();await boot()
 q('section button').click();assert(!q('#cueMount'));assert(!call);assert.match(q('section').textContent,/Song 0 /)
 assert(q('section').children.length<=30)
 for(let j=0;j<301;j++)send('scrollDown')
 assert.match(q('section .active').textContent,/Song 301 /)
 send('sideClick');ev.onReady({target:p});assert.equal(call[0].length,12);assert.equal(call[0][0],'00000000301')
 const first=call
 for(n=0;n<12;n++){
  ev.onStateChange({target:p,data:1});assert.equal(call,first)
  ev.onStateChange({target:p,data:0})
 }
 await wait(370);assert.equal(call[0][0],'00000000313')
 n=0;q('#prev').click();assert.equal(call[0][0],'00000000301');assert.equal(call[1],11);assert.equal(call[0][11],'00000000312')
 q('#back').click();assert.match(q('section .active').textContent,/Song 312 /)
 q('input').value='Song 485 ';q('input').oninput();q('section button').click();ev.onReady({target:p});assert.equal(call[0][0],'00000000485')
 q('#back').click();q('#up').click();assert.match(q('section .active').textContent,/500 songs/)
 console.log('500 songs: paging, encrypted multipart, reload with no YouTube cue, scrolling, playback, queue transitions and search passed')
 console.log('QR, read-only scope, pagination, encrypted transfer, confirmation, selection and storage passed')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{w.close();phone?.close()})
