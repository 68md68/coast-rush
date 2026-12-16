// Run with Node.js. The module under test is the same one Chrome opens.
const assert=require('node:assert/strict');
const {Engine,Race,Tracks,Garage}=require("./fixtures.cjs");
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

function race(track,braking,pro=false){
 const car=pro?Garage.setup(Garage.cars[1],[3,3,3]):undefined;
 const s=Race.reset(track,car,pro);
 const grip=(Tracks[track].traction||1)*(car?.grip||1);
 let pads=0;
 assert.equal(s[Race.place],8);
 assert.equal(s[Race.lap],1);
 while(!s[Race.done]&&s[Race.clock]<130){
  let x=s[Race.x],input=gas;
  if(braking){
   // Counter the lateral load and obey the same brake cue shown to the player.
   const v=s[Race.speed];
   const target=s[Race.curve]*1.39*v*v/(5540*grip)/(1.56+.38*v/72)-x*2.35;
   const slow=s[Race.braking]&&!s[Race.height];
   if(slow)input=brake;
   input|=target>.12?right:target<-.12?left:0;
   if(!slow&&Math.abs(s[Race.curve])<.78&&s[Race.nitro]>.01&&
      (!s[Race.advice]||v<s[Race.advice]+5||s[Race.rampAhead]))input|=nitro;
  }else{
   if(Math.abs(x)>.42)input|=x<0?right:left;
   if(Math.abs(s[Race.curve])<.35)input|=nitro;
  }
  const last=s[Race.charge];
  ticks(input,braking?12:21);
  if(s[Race.charge]>last)pads++;
  assert(s[Race.nitro]>=0 && s[Race.nitro]<=1);
  assert(s[Race.place]>=1 && s[Race.place]<=8);
  assert(s.every(Number.isFinite));
  const rows=new Float32Array(Engine.memory.buffer,Engine.project(.84),365*5);
  assert(rows.every(Number.isFinite));
 }
 assert(s[Race.done]&&s[Race.lap]===2&&s[Race.bestLap]>0);
 assert(s[Race.coins]>0 && s[Race.powers]>0);
 assert.equal(s[Race.pads],pads);
 const time=s[Race.clock];ticks(gas,120);
 assert.equal(s[Race.clock],time);
 console.log('Track',track+1,pro?'Pro':braking?'braking':'no brakes','time',time.toFixed(2),'place',s[Race.place],'pads',pads);
 return {time,place:s[Race.place],pads,jumps:s[Race.jumps],sticks:s[Race.sticks]};
}
for(let track=0;track<Tracks.length;track++){
 const previous=race(track,false);
 const skilled=race(track,true);
 const pro=race(track,true,true);
 assert(previous.place>1,'The old full-throttle strategy should lose');
 assert(skilled.time<previous.time && skilled.place===1);
 assert.equal(skilled.jumps,Tracks[track].sectors.filter(a=>a[3]).length*2);
 assert.equal(skilled.sticks,skilled.jumps);
 assert.equal(pro.place,1,'A tuned car can win on Pro');
}
assert.deepEqual(race(2,true),race(2,true));
