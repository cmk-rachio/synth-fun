const {JSDOM}=require('jsdom'),assert=require('node:assert/strict'),fs=require('fs')
const read=f=>fs.readFileSync(f,'utf8'),key='synth-holiday-2026',date=Date.UTC(2026,11,25,7)
let state
async function open(at){
 const w=new JSDOM(read('auto.html'),{url:'https://cmk-rachio.github.io/synth-fun/auto.html',pretendToBeVisual:true,runScripts:'dangerously',beforeParse(w){
 Object.defineProperty(w,'crypto',{value:require('crypto').webcrypto});w.TextEncoder=TextEncoder
 w.HTMLElement.prototype.scrollIntoView=()=>{}
 w.Date.now=()=>at
 w.localStorage.setItem('synth-b3-state','Hidden · 45s · released')
 w.localStorage.setItem('synth-voice-stage','Interrupted · Matching')
 w.localStorage.setItem('synth-display-name','Sam')
 if(state)w.localStorage.setItem(key,state)
 w.fetch=async()=>({ok:true,text:async()=>read('index.html')})
 }}).window
 await new Promise(r=>setTimeout(r,80))
 return {w,q:s=>w.document.querySelector(s),close:()=>{state=w.localStorage.getItem(key);w.close()}}
}
;(async()=>{
 let {w,q,close}=await open(date-2000)
 assert.equal(q('header small').textContent,process.env.SYNTH_BUILD);assert(!q('#card'))
 assert.equal(w.getComputedStyle(q('header small')).display,'none')
 assert(!q('#lastStatus'));assert(q('#hint').hidden);assert(!q('#tools'))
 q('#parent').click();assert(!q('#diagnostics'))
 for(const key of '12341234')Array.from(w.document.querySelectorAll('#pad button')).find(b=>b.textContent===key).click()
 await new Promise(r=>setTimeout(r,350))
 assert.equal(q('#buildLabel').textContent,process.env.SYNTH_BUILD)
 assert.equal(q('#personalize').textContent,'Display name · Sam')
 assert(!q('#tools').open);q('#tools summary').click();assert(q('#tools').open)
 assert(q('#tools #playLog'));assert(q('#tools #liveLog'))
 assert.match(q('#diagnostics').textContent,/Hidden · 45s/);assert.match(q('#diagnostics').textContent,/Interrupted · Matching/)
 q('#tools summary').click()
 q('#christmas').click();q('#previewGift').click();assert.equal(q('#recipient').textContent,'Sam!')
 assert.equal(q('#signed').textContent,'Love, Mom & Dad')
 assert.match(q('#letter').textContent,/Your very own music player/)
 assert.equal(q('#unwrap').textContent,'Let’s play!')
 assert.equal(w.document.querySelectorAll('#card .snow').length,2)
 q('#unwrap').click();assert(!w.localStorage.getItem(key))
 q('#armGift').click();q('#previewGift').click()
 w.Date.now=()=>date-1000;w.dispatchEvent(new w.Event('sideClick'));assert(q('#giftDate'));assert.equal(w.localStorage.getItem(key),'armed')
 q('#armGift').click();assert.equal(w.localStorage.getItem(key),'off');q('#armGift').click()
 q('#leaveGift').click();assert(!q('#card'));close()
 let d=await open(date-1);assert(!d.q('#card'));d.w.Date.now=()=>date;d.w.dispatchEvent(new d.w.Event('pageshow'));assert(d.q('#card'));d.close()
 d=await open(date+1);assert(d.q('#card'));assert(d.q('#panel').classList.contains('holiday'));d.w.dispatchEvent(new d.w.Event('sideClick'));assert(d.q('#panel').hidden);assert(d.q('#now').hidden);assert.equal(d.q('#brand').textContent,'Sam’s playlists');assert.match(d.q('section').textContent,/Sam’s mix/);d.close()
 assert.equal(state,'opened');d=await open(date+7200000);assert(!d.q('#card'))
 d.w.dispatchEvent(new d.w.Event('longPressStart'))
 assert(!d.q('#greeting').hidden);assert.equal(d.q('#hello').textContent,'Hey, Sam!')
 assert.equal(d.q('#voicePrompt').textContent,'What should we play?')
 d.q('#voiceCancel').click();assert(d.q('#greeting').hidden);d.close()
 state='armed';d=await open(date+2);d.q('#unwrap').click();assert(d.q('#panel').hidden);d.close();assert.equal(state,'opened')
 console.log('Verified preview, scheduling, cancellation, Denver cutoff, resume, reopening, dismissal and one-time behavior.')
})()
