const assert=require('node:assert/strict');
const {Engine,Race:R,Tracks,createFlyer}=require('./fixtures.cjs');

function approach(wide,fuel,lap=1){
 const s=R.reset(0),flyer=createFlyer(Tracks[0]);
 const base=(lap-1)*s[R.length];
 s[R.lap]=lap;
 s[R.distance]=base+500;
 s[R.speed]=54;s[R.nitro]=fuel;
 // Start a slower rival 30 m ahead on the inside.
 s[R.cars]=base+530;s[R.cars+1]=-.45;s[R.cars+2]=49;
 let off=false,passes=0,armed=false;
 // Make a steering decision every tenth of a second, as in race.cjs.
 while(s[R.distance]<base+1100&&s[R.clock]<20){
  const z=s[R.distance]-base,v=s[R.speed];
  const lane=wide&&z>550&&z<665?.4:0;
  const steer=s[R.curve]*1.39*v*v/5540/(1.56+.38*v/72)+(lane-s[R.x])*2.35;
  let input=s[R.braking]?8:4;
  if(!s[R.braking]&&z>670&&s[R.nitro]>.01&&Math.abs(s[R.curve])<.78)input|=16;
  input|=steer>.12?2:steer<-.12?1:0;
  for(let i=0;i<12;i++){
   const place=s[R.place];
   Engine.step(input);
   if(s[R.off])off=true;
   if(s[R.place]<place&&s[R.hit]===0&&s[R.clock]>.1)passes++;
  }
  if(flyer.update(s)==='armed')armed=true;
 }
 return {wide,fuel,lap,time:s[R.clock],passes,off,hits:s[R.hits],pads:s[R.pads],landed:s[R.sticks],armed,complete:flyer.complete};
}
for(const lap of [1,2])for(const fuel of [1,.03]){
 const center=approach(false,fuel,lap),outside=approach(true,fuel,lap);
 for(const run of [center,outside]){
  assert.equal(run.off,false);
  assert.equal(run.hits,0);
  assert.equal(run.passes,1);
  assert.equal(run.landed,1);
  assert.equal(run.pads,Number(run.wide));
  assert.equal(run.armed,run.wide);
  assert.equal(run.complete,run.wide);
 }
 if(fuel<.1)assert(outside.time<center.time);
 console.log('Lap',lap,'nitro',fuel,'center',center.time.toFixed(1),'wide',outside.time.toFixed(1));
}

// Missing the first landing disarms the attempt until the next lap.
const flyer=createFlyer(Tracks[0]),s=R.reset(0);
s[R.distance]=658;s[R.pads]=1;
assert.equal(flyer.update(s),'armed');
s[R.distance]=1050;
flyer.update(s);
s[R.distance]=2300;s[R.sticks]=1;
flyer.update(s);
assert.equal(flyer.complete,false);
s[R.lap]=2;s[R.distance]=s[R.length]+10;
flyer.update(s);
s[R.distance]=s[R.length]+660;s[R.pads]++;
assert.equal(flyer.update(s),'armed');
s[R.distance]=s[R.length]+1050;s[R.sticks]++;
assert.equal(flyer.update(s),'complete');
