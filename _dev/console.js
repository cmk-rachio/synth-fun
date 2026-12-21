'use strict'
const el=id=>document.getElementById(id)
const token=document.querySelector('meta[name=session]').content
let pair=null,revision,report=Promise.resolve()
function record(line,error=false){
 const row=document.createElement('div')
 row.textContent=new Date().toLocaleTimeString()+'  '+line
 if(error)row.className='error'
 const list=el('events')
 list.prepend(row)
 if(list.childElementCount>300)list.lastChild.remove()
 report=report.then(async()=>{
  const r=await fetch('/event',{method:'POST',headers:{'X-Synth-Session':token},body:line})
  if(!r.ok)throw Error()
 }).catch(()=>{el('notice').textContent='Terminal disconnected. Reopen the console.'})
}
function stop(reason){
 const old=pair;pair=null
 if(old){
  clearTimeout(old.timer)
  old.conn?.close();old.peer?.destroy()
  if(old.connected)record('Rabbit disconnected')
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
 const fail=()=>{if(pair===s)stop(s.connected?'Device disconnected':'Could not pair. Reopen Live logs and check the code.')}
 function timeout(ms){clearTimeout(s.timer);s.timer=setTimeout(fail,ms)}
 timeout(25000)
 try{
  const peer=s.peer=new Peer({secure:true})
  peer.on('error',fail)
  peer.on('open',()=>{
   if(pair!==s||s.conn)return
   const c=s.conn=peer.connect('synth-live-'+code,{reliable:true})
   if(!c)return fail()
   c.on('close',fail);c.on('error',fail)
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
  const status=await (await fetch('/status')).json()
  el('build').textContent='LOCAL '+status.build
  if(revision&&status.updated!==revision&&el('auto').checked&&!el('sim').hidden)preview()
  revision=status.updated
 }catch{el('build').textContent='OFFLINE'}
}
check();setInterval(check,1700)
