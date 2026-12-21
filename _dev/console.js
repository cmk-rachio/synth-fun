'use strict'
const el=id=>document.getElementById(id)
let token=document.querySelector('meta[name=session]').content
let pair=null,revision,reporting=false
const eventLimit=2000,pending=[]
async function flush(){
 if(reporting)return
 reporting=true
 try{
  while(pending.length){
   const line=pending[0]
   const r=await fetch('/event',{method:'POST',headers:{'X-Synth-Session':token},body:line})
   if(!r.ok)throw Error()
   if(line===pending[0])pending.shift()
  }
 }catch{el('build').textContent='MAC OFFLINE'}
 finally{reporting=false}
}
function record(line,error=false){
 const row=document.createElement('div')
 row.textContent=new Date().toLocaleTimeString()+'  '+line
 if(error)row.className='error'
 const list=el('events')
 list.prepend(row)
 if(list.childElementCount>eventLimit)list.lastChild.remove()
 pending.push(line)
 if(pending.length>eventLimit)pending.shift()
 flush()
}
function stop(reason){
 const old=pair;pair=null
 if(old){
  clearTimeout(old.timer)
  old.conn?.close();old.peer?.destroy()
  if(old.connected)record(reason)
 }
 el('connect').disabled=el('code').disabled=false
 el('stop').disabled=true;el('match').textContent=''
 el('notice').textContent=reason
}
el('stop').onclick=()=>stop('Disconnected')
el('clear').onclick=()=>el('events').replaceChildren()
window.addEventListener('pagehide',()=>stop('Disconnected'))
el('pair').onsubmit=e=>{
 e.preventDefault()
 const code=el('code').value.replaceAll(' ','')
 if(!/^\d{9}$/.test(code)){el('notice').textContent='Enter all nine digits.';return}
 if(pair)return
 const s=pair={last:0}
 el('connect').disabled=el('code').disabled=true;el('stop').disabled=false
 el('notice').textContent='Connecting…'
 const fail=(why='Rabbit link closed')=>{if(pair===s)stop(s.connected?why:'Could not pair. Reopen Live logs and check the code.')}
 function timeout(ms){clearTimeout(s.timer);s.timer=setTimeout(()=>fail('No Rabbit signal for 105s'),ms)}
 timeout(25000)
 try{
  const peer=s.peer=new Peer({secure:true})
  peer.on('error',()=>{if(!s.conn?.open)fail('Signaling error')})
  peer.on('open',()=>{
   if(pair!==s||s.conn)return
   const c=s.conn=peer.connect('synth-live-'+code,{reliable:true})
   if(!c)return fail()
   c.on('close',()=>fail());c.on('error',()=>fail('Rabbit data channel error'))
   c.on('data',packet=>{
    if(pair!==s||!packet)return
    if(!s.matched){
     if(typeof packet.match!=='string'||!/^\d{6}$/.test(packet.match))return fail()
     s.matched=true;el('match').textContent=packet.match;el('code').value=''
     el('notice').textContent='If the codes match, tap Start on the Rabbit.'
     timeout(120000);return
    }
    const {build,event,position,seq}=packet
    if(!/^B\d{1,3}$/.test(build)||typeof event!=='string'||!/^[a-zA-Z0-9 .?()+/:-]{1,72}$/.test(event)||
       !Number.isSafeInteger(seq)||seq<=s.last||!Number.isInteger(position)||position<0||position>1000000)return
    if(!s.connected&&event!=='Live started')return
    s.connected=true;s.last=seq;timeout(105000)
    el('match').textContent='';el('notice').textContent='Connected · '+build+' · last signal '+new Date().toLocaleTimeString()
    if(event!=='Heartbeat')record(build+'  '+(position?'#'+String(position).padStart(2,'0'):'--')+'  '+event,/Error|stalled|blocked/i.test(event))
   })
  })
 }catch{fail()}
}
const frame=el('preview')
function preview(){frame.src='/auto.html?v='+Date.now()}
function view(local){
 el('logs').hidden=local;el('sim').hidden=!local
 el('local').setAttribute('aria-pressed',local);el('real').setAttribute('aria-pressed',!local)
 if(local&&!frame.getAttribute('src'))preview()
 if(!local)frame.removeAttribute('src')
}
el('local').onclick=()=>view(true)
el('real').onclick=()=>view(false)
el('reload').onclick=preview
function fire(type){const w=frame.contentWindow;w.dispatchEvent(new w.Event(type))}
el('up').onclick=()=>fire('scrollUp')
el('down').onclick=()=>fire('scrollDown')
el('tap').onclick=()=>fire('sideClick')
el('hold').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);fire('longPressStart')}
el('hold').onlostpointercapture=()=>fire('longPressEnd')
async function check(){
 try{
  const status=await (await fetch('/status',{headers:{'X-Synth-Console':'1'}})).json()
  if(status.app!=='synth-dev')throw Error()
  if(status.session&&token!==status.session)token=status.session
  if(pending.length)flush()
  el('build').textContent='MAC ONLINE / '+status.build
  if(revision&&status.updated!==revision&&el('auto').checked&&!el('sim').hidden)preview()
  revision=status.updated
 }catch{el('build').textContent='MAC OFFLINE'}
}
check();setInterval(check,1700)
