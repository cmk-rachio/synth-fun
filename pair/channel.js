// The shared random key stays in the scanned fragment. No playlist data in signaling.
async function synthPair(secret){
 const raw=Uint8Array.from(atob(secret.replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0));
 if(raw.length!==16)throw Error('Invalid pairing');
 const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',raw));
 const id='synth-'+Array.from(digest.slice(0,16),n=>n.toString(16).padStart(2,'0')).join('');
 const encode=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes)));
 const decode=str=>Uint8Array.from(atob(str),x=>x.charCodeAt(0));
 return {id,async seal(value){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const data=new TextEncoder().encode(JSON.stringify(value));
  if(data.length>40000)throw Error('Oversize');
  return [encode(iv),encode(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,data))]
 },async read(packet){
  if(!Array.isArray(packet)||packet.length!==2||!packet.every(x=>typeof x==='string'&&x.length<55000))throw Error('Invalid');
  const body=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(packet[0])},key,decode(packet[1]));
  return JSON.parse(new TextDecoder().decode(body))
 }}
}
