// Local 16 kHz command decoder. Only the recognized label leaves this worker.
importScripts((self.speechRoot||'')+'phrases.js');
var Module={print:()=>{},printErr:()=>{},onRuntimeInitialized:setup};
let decoder,pcmBuffer,grammar;
function setup(){
 self.onmessage=async({data})=>{
  try{if(data.songs.length)await addLabels(data.songs)}catch{} // Base commands work offline.
  buildDecoder()
 };
 postMessage({needWords:true})
}
async function addLabels(songs){
 // Keep these pronunciations available even if the large dictionary times out.
 const special=new Map([
  ['ac/dc','EY S IY D IY S IY'],
  ['thunderstruck','TH AH N D ER S T R AH K'],
  ['queen','K W IY N'],
  ['bohemian rhapsody','B OW HH IY M IY AH N R AE P S AH D IY']
 ]);
 const key=s=>s.trim().toLowerCase();
 const used=new Map(phrases.map(([label,phones])=>[key(label),phones]));
 const labels=[...new Set(songs.flat())].slice(0,100);
 let dict='';
 if(labels.some(label=>!special.has(key(label))&&!used.has(key(label)))){
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),6000);
  try{
   const res=await fetch((self.speechRoot||'')+'words17.txt',{signal:ctl.signal,credentials:'omit'});
   if(res.ok)dict='\n'+await res.text()
  }catch{}finally{clearTimeout(timer)}
 }
 function pronunciation(word){
  const pos=dict.indexOf('\n'+word+' ');
  return pos<0?'':dict.slice(pos+word.length+2,dict.indexOf('\n',pos+1))
 }
 function insert(label,phones){
  if(used.has(key(label)))return;
  phrases.splice(phrases.findIndex(p=>p[0]==='Play'),0,[label,phones]);
  used.set(key(label),phones)
 }
 for(const label of labels){
  if(!label||label.length>80||used.has(key(label)))continue;
  if(special.has(key(label))){insert(label,special.get(key(label)));continue}
  const name=label.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' and ').replace(/['’]/g,'');
  if(/[^a-z\s.,!?-]/.test(name))continue;
  const sounds=(name.match(/[a-z]+/g)||[]).map(pronunciation);
  if(sounds.length&&sounds.every(Boolean))insert(label,sounds.join(' '))
 }
 // In connected speech the d can disappear and the str cluster can sound like sh-tr.
 const thunder=labels.find(label=>key(label)==='thunderstruck');
 if(thunder)phrases.splice(phrases.findIndex(p=>p[0]==='Play'),0,
  [thunder,'TH AH N ER S T R AH K'],[thunder,'TH AH N D ER SH T R AH K']);
 // Only approved title/artist pairs may become compound commands.
 for(const [title,artist] of songs.slice(0,50)){
  const t=used.get(key(title)),a=used.get(key(artist));
  if(t&&a)insert(title+' by '+artist,t+' B AY '+a)
 }
}
function buildDecoder(){
 const M=Module,c=new M.Config();
 decoder=new M.Recognizer(c);c.delete();
 // Separate tokens let the decoder accept a pause between the two pairs.
 const band=phrases.findIndex(([name])=>name.toLowerCase()==='ac/dc');
 const split=phrases.length;
 if(band>=0)phrases.push(['AC','EY S IY'],['DC','D IY S IY'],['Play AC','P L EY S IY'],['AC','AY S IY']);
 const words=new M.VectorWords();
 phrases.forEach(([label,phones],i)=>words.push_back(['W'+i,phones]));
 function check(result){if(result!==M.ReturnType.SUCCESS)throw Error('Decoder failed')}
 check(decoder.addWords(words));words.delete();
 const edges=new M.VectorTransitions(),ids=new M.Integers();
 function add(from,to,index){edges.push_back({from,to,word:'W'+index,logp:0})}
 const play=phrases.findIndex(p=>p[0]==='Play');
 add(0,1,play);
 for(const name of ['The Album','Album','Artist','Playlist','The Song'])add(1,2,phrases.findIndex(p=>p[0]===name));
 for(let i=0;i<play;i++){
  add(1,3,i);add(2,3,i)
 }
 if(band>=0){
  add(1,4,split+3);add(1,4,split);add(2,4,split);add(0,4,split+2);add(4,3,split+1)
 }
 check(decoder.addGrammar(ids,{start:0,end:3,numStates:band>=0?5:4,transitions:edges}));
 grammar=ids.get(0);ids.delete();edges.delete();
 pcmBuffer=new M.AudioBuffer();
 for(let i=0;i<2048;i++)pcmBuffer.push_back(0);
 self.onmessage=({data})=>{
  check(decoder.switchSearch(grammar));check(decoder.start());
  for(let k=0;k<data.length+4096;k+=2048){
   for(let i=0;i<2048;i++)pcmBuffer.set(i,data[k+i]||0);
   check(decoder.process(pcmBuffer))
  }
  check(decoder.stop());
  const tokens=decoder.getHyp().trim().split(/\s+/).filter(t=>/^W\d+$/.test(t)).map(t=>phrases[+t.slice(1)][0]);
  if(band>=0&&tokens[tokens.length-1]==='DC'){
   if(tokens[0]==='Play AC')tokens.splice(0,2,'Play',phrases[band][0]);
   else if(tokens[tokens.length-2]==='AC')tokens.splice(-2,2,phrases[band][0])
  }
  postMessage({text:tokens.length>=2&&tokens[0]==='Play'?tokens.join(' '):''})
 };
 postMessage({ready:true})
}
if(self.speechRoot)Module.locateFile=name=>self.speechRoot+name;
importScripts((self.speechRoot||'')+'pocketsphinx.js');
