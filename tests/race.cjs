// Run with Node.js. The module under test is the same one Chrome opens.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=file=>fs.readFileSync(require.resolve('../'+file),'utf8');
const {Engine,Race}=vm.runInThisContext(source('tracks/catalog.js')+'\n'+source('engine/engine.js')+'\n'+source('engine/bridge.js')+'\n;({Engine,Race})');
const left=1,right=2,gas=4,brake=8,nitro=16;
function ticks(mask,n){for(let i=0;i<n;i++)Engine.step(mask)}
const state=Race.reset(0);
ticks(gas,150);
const speed=state[Race.speed];
assert(speed>0);
ticks(brake,20);
assert(state[Race.speed]<speed);
ticks(gas|left,90);
assert(state[Race.x]<-.5);
ticks(gas|right,180);
assert(state[Race.x]>.5);
Race.reset(0);
ticks(gas|nitro,120);
assert(state[Race.nitro]<1 && state[Race.boost]);
assert.equal(state[Race.clock],1);

function race(track,center){
 const s=Race.reset(track);
 let pads=0;
 assert.equal(s[Race.place],8);
 assert.equal(s[Race.lap],1);
 while(!s[Race.done]&&s[Race.clock]<130){
  let x=s[Race.x],input=gas;
  if(center){
   let target=s[Race.curve]*.55*(s[Race.speed]/72)**2 - x*2;
   input|=target>.12?right:target<-.12?left:0;
   if(Math.abs(s[Race.curve])<.4&&s[Race.nitro]>.01)input|=nitro;
  }else{
   if(Math.abs(x)>.42)input|=x<0?right:left;
   if(Math.abs(s[Race.curve])<.35)input|=nitro;
  }
  const last=s[Race.charge];
  ticks(input,center?12:21);
  if(s[Race.charge]>last)pads++;
  assert(s[Race.nitro]>=0 && s[Race.nitro]<=1);
  assert(s[Race.place]>=1 && s[Race.place]<=8);
  assert(s.every(Number.isFinite));
  const rows=new Float32Array(Engine.memory.buffer,Engine.project(.84),365*5);
  assert(rows.every(Number.isFinite));
 }
 assert(s[Race.done]&&s[Race.lap]===2&&s[Race.bestLap]>0);
 const time=s[Race.clock];ticks(gas,120);
 assert.equal(s[Race.clock],time);
 console.log('Track',track+1,center?'center':'wide','time',time.toFixed(2),'place',s[Race.place],'pads',pads);
 return {time,place:s[Race.place],pads};
}
for(let track=0;track<3;track++){
 const result=race(track,false);
 assert.equal(result.place,1);
 assert(result.pads>0);
}
const center=race(2,true);
assert.deepEqual(center,race(2,true));
