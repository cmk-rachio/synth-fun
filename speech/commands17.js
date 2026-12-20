// Local 16 kHz command decoder. Only the recognized label leaves this worker.
importScripts((self.speechRoot||'')+'phrases.js');
var Module={print:()=>{},printErr:()=>{},onRuntimeInitialized:setup};
let decoder,pcmBuffer,grammar;
function setup(){
 self.onmessage=async({data})=>{
  try{if(data.labels.length)await addLabels(data.labels)}catch{} // Base commands work offline.
  buildDecoder()
 };
 postMessage({needWords:true})
}
async function addLabels(labels){
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),6000);
 let dict;
 try{
  const res=await fetch((self.speechRoot||'')+'words17.txt',{signal:ctl.signal,credentials:'omit'});
  if(!res.ok)return;
  dict='\n'+await res.text()
 }finally{clearTimeout(timer)}
 const used=new Set(phrases.map(p=>p[0].toLowerCase()));
 function pronunciation(word){
  const pos=dict.indexOf('\n'+word+' ');
  return pos<0?'':dict.slice(pos+word.length+2,dict.indexOf('\n',pos+1))
 }
 for(const label of [...new Set(labels)].slice(0,100)){
  if(!label||label.length>80||used.has(label.toLowerCase()))continue;
  const name=label.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' and ').replace(/['’]/g,'');
  if(/[^a-z\s.,!?-]/.test(name))continue;
  const sounds=(name.match(/[a-z]+/g)||[]).map(pronunciation);
  if(!sounds.length||!sounds.every(Boolean))continue;
  phrases.splice(phrases.findIndex(p=>p[0]==='Play'),0,[label,sounds.join(' ')]);
  used.add(label.toLowerCase())
 }
}
function buildDecoder(){
 const M=Module,c=new M.Config();
 decoder=new M.Recognizer(c);c.delete();
 const words=new M.VectorWords();
 phrases.forEach(([label,phones],i)=>words.push_back(['W'+i,phones]));
 function check(result){if(result!==M.ReturnType.SUCCESS)throw Error('Decoder failed')}
 check(decoder.addWords(words));words.delete();
 const edges=new M.VectorTransitions(),ids=new M.Integers();
 function add(from,to,label){edges.push_back({from,to,word:'W'+phrases.findIndex(p=>p[0]===label),logp:0})}
 add(0,1,'Play');
 for(const name of ['The Album','Album','Artist','Playlist','The Song'])add(1,2,name);
 for(const [label] of phrases.slice(0,phrases.findIndex(p=>p[0]==='Play'))){
  add(1,3,label);add(2,3,label)
 }
 check(decoder.addGrammar(ids,{start:0,end:3,numStates:4,transitions:edges}));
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
  postMessage({text:tokens.length>=2&&tokens[0]==='Play'?tokens.join(' '):''})
 };
 postMessage({ready:true})
}
if(self.speechRoot)Module.locateFile=name=>self.speechRoot+name;
importScripts((self.speechRoot||'')+'pocketsphinx.js');
