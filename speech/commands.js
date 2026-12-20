// Local 16 kHz command decoder. Only the recognized label leaves this worker.
importScripts((self.speechRoot||'')+'phrases.js');
var Module={print:()=>{},printErr:()=>{},onRuntimeInitialized:setup};
let decoder,pcmBuffer,grammar;
function setup(){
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
