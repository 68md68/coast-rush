// All sounds are synthesized locally. Start only after a user gesture.
const Sound=(()=>{
 let ac,out,motor,amp,filter,wind,air,beat=0,next=0,muted=false;
 function init(){
  if(!window.AudioContext)return;
  if(!ac){
   ac=new AudioContext();
   out=ac.createGain();out.gain.value=muted?0:.45;out.connect(ac.destination);
   motor=ac.createOscillator();motor.type='sawtooth';
   filter=ac.createBiquadFilter();filter.frequency.value=300;
   amp=ac.createGain();amp.gain.value=0;
   motor.connect(filter).connect(amp).connect(out);motor.start();
   const noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
   let samples=noise.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
   wind=ac.createBufferSource();wind.buffer=noise;wind.loop=true;
   let high=ac.createBiquadFilter();high.type='bandpass';high.frequency.value=1700;
   air=ac.createGain();air.gain.value=0;wind.connect(high).connect(air).connect(out);wind.start();
  }
  if(ac.state==='suspended')ac.resume().catch(()=>{});
 }
 function mute(value){
  muted=value;
  if(out)out.gain.setTargetAtTime(muted?0:.45,ac.currentTime,.015);
 }
 function tone(f,d=.1,type='square',vol=.12,delay=0,end=f){
  if(!ac||muted)return;
  let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.006);
  g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g).connect(out);o.start(t);o.stop(t+d+.02);
 }
 function quiet(){
  if(!ac)return;
  amp.gain.setTargetAtTime(0,ac.currentTime,.025);
  air.gain.setTargetAtTime(0,ac.currentTime,.025);
  next=beat=0;
 }
 function drive(s){
  if(!ac||muted)return;
  let v=s[Race.speed],t=ac.currentTime;
  motor.frequency.setTargetAtTime(39+v*1.35+(v%19)*2.1+s[Race.boost]*26,t,.055);
  filter.frequency.setTargetAtTime(180+v*6,t,.08);
  amp.gain.setTargetAtTime(.095+v*.00058,t,.06);
  air.gain.setTargetAtTime(.001*v+(s[Race.off]||s[Race.boost]?.22:0)+s[Race.hit]*.45+s[Race.slide]*.35+s[Race.height]*.07,t,.04);
  // A short synthwave sequencer, scheduled ahead of the visual frame.
  if(next<t)next=t;
  while(next<t+.1){
   let wait=next-t,n=beat%16,root=[55,43.654,65.406,49][Math.floor(beat/16)%4];
   if(n%4===0)tone(134,.21,'sine',.42,wait,39);
   if(n%2===0)tone(root*(n===10?2:1),.22,'triangle',.38,wait);
   if(n%4===2)tone(4000,.055,'triangle',.065,wait,900);
   if(n%2===1)tone(root*[4,6,8,12,8,6,12,8][n>>1],.21,'triangle',.093,wait);
   beat++;next+=.122;
  }
 }
 return {init,tone,drive,quiet,mute}
})();
