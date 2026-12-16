const assert=require('node:assert/strict');
const {Engine,Race:R,Tracks}=require('./fixtures.cjs');
const settings=new Float32Array(Engine.memory.buffer,Engine.tuningBuffer(),14);
const defaults=settings.slice();
assert.deepEqual([...defaults],[1,1,35,1,1,1,1,1,1,12,1,1,1,1]);

// Run individual inputs far from other cars and pads, once per setting.
function trial(index,value,field,keys,speed=40,distance=95,ticks=12){
 settings.set(defaults);
 if(index>=0)settings[index]=value;
 const state=R.reset(0);
 state[R.distance]=distance;
 state[R.speed]=speed;
 if(field===R.hits){
  state[R.cars]=distance+2;state[R.cars+1]=0;state[R.cars+2]=20;
 }
 for(let i=0;i<ticks;i++)Engine.step(keys);
 return state[field===R.hits?R.speed:field];
}
function compare(index,value,field,keys,...rest){
 const base=trial(-1,0,field,keys,...rest);
 const changed=trial(index,value,field,keys,...rest);
 return changed-base;
}
assert(compare(0,.7,R.speed,4,70)<0);
assert(compare(1,1.3,R.speed,4)>0);
assert(compare(2,50,R.speed,8)<0);
assert(compare(3,1.6,R.x,6)>0);
assert(compare(4,1.6,R.x,4,60,225)>0);
assert(compare(5,.6,R.cars,4,0,0,600)<0);
assert(compare(6,1.6,R.speed,20)>0);
assert(compare(7,2,R.nitro,20)>0);
assert(compare(10,2,R.speed,4,45,225)<0);
assert(compare(11,2,R.hits,4,60,95,1)<0);
assert(compare(12,0,R.curve,4,45,225)<0);
assert(compare(13,0,R.grade,4,45,225)<0);

let start=0;
for(const [length,,,lip] of Tracks[0].sectors){
 if(lip){start+=lip;break}
 start+=length;
}
function flight(speed,x,lift=1,g=12){
 settings.set(defaults);settings[8]=lift;settings[9]=g;
 const s=R.reset(0);
 s[R.distance]=start-.1;s[R.speed]=speed;s[R.x]=x;s[R.nitro]=0;
 let max=0;
 Engine.step(4);
 for(let i=0;s[R.height]>0 && i<600;i++){
  max=Math.max(s[R.height],max);
  Engine.step(4);
 }
 assert.equal(s[R.height],0);
 assert(s[R.distance]-start<164);
 return {max,sticks:s[R.sticks],speed:s[R.speed],nitro:s[R.nitro]};
}
const normal=flight(72,0);
assert.equal(flight(25,0).max,0);
assert.equal(normal.sticks,1);
assert(normal.nitro>.15);
assert(flight(72,.95).speed<normal.speed);
assert(flight(72,0,1.3).max>normal.max);
assert(flight(72,0,1,20).max<normal.max);
assert(flight(96,0,1.8,7).max>0);
settings.set(defaults);
console.log('All 14 constants, takeoff, flight limits and landing rewards passed.');
