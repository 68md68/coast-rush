const assert=require('node:assert/strict');
const {Engine,Race,Tracks,Garage,Challenges,createProfile}=require('./fixtures.cjs');
const storage={
 getItem(key){return this[key]},
 setItem(key,value){this[key]=value}
};
const p=createProfile(storage);
const s=Race.reset(0);
assert.equal(p.finish(0,s),null);
assert(!p.select('wave'));
assert(!p.upgrade('rush',0));
assert.equal(p.driver().car.id,'rush');

function cross(z,x){
 s[Race.x]=x;s[Race.distance]=z-.1;s[Race.speed]=50;
 Engine.step(4);
}
cross(40,0);
assert.equal(s[Race.coins],1);
Engine.step(4);
assert.equal(s[Race.coins],1);
cross(55,-.7);
assert.equal(s[Race.coins],1);
cross(275,0);
assert.equal(s[Race.magnet],6);
cross(340,-.75);
assert.equal(s[Race.coins],2);
for(let i=0;i<722;i++)Engine.step(0);
assert.equal(s[Race.magnet],0);
cross(575,0);
assert.equal(s[Race.shield],1);
s[Race.cars]=s[Race.distance]+2;
s[Race.cars+1]=0;
s[Race.cars+2]=35; // Approach a slower car from behind.
Engine.step(4);
assert.equal(s[Race.shield],0);
assert.equal(s[Race.hits],0);
assert(s[Race.speed]>49);

// Compare identical straight-line starts with different tuning.
function start(setup){
 Race.reset(5,setup);
 s[Race.distance]=150; // Clear the grid so overtakes cannot refill the tank.
 s[Race.speed]=95;
 for(let i=0;i<96;i++)Engine.step(20);
 return [s[Race.speed],s[Race.nitro]];
}
const [normalSpeed,normalFuel]=start({});
const [fastSpeed,moreFuel]=start(Garage.setup(Garage.cars[3],[3,3,3]));
assert(fastSpeed>normalSpeed && moreFuel>normalFuel);
Race.reset(0);
const result={...s,[Race.done]:1,[Race.place]:1,[Race.coins]:45,[Race.pads]:4,[Race.powers]:3};
let prize=p.finish(0,result);
assert.equal(prize.total,45+40+30+35+40+65);
assert.equal(p.data.balance,prize.total);
assert(p.select('wave'));
assert.equal(p.data.balance,prize.total-95);
assert(p.upgrade('wave',1));
assert.equal(p.data.balance,prize.total-120);
const after=createProfile(storage);
assert.equal(after.driver().car.id,'wave');
assert(Math.abs(after.driver().setup.grip-1.38)<.001);
assert(after.select('rush'));
assert.equal(after.driver().setup.grip,1);
assert(after.select('wave'));
assert.equal(after.data.balance,p.data.balance);
assert.equal(after.finish(0,result).rewards,0);
const flyerResult={...result,[Race.pads]:1,[Race.powers]:0};
assert.equal(after.finish(1,flyerResult,true).rewards,0);
assert.equal(after.finish(0,flyerResult,true).rewards,55);
assert.equal(createProfile(storage).finish(0,flyerResult,true).rewards,0);
assert(after.upgrade('wave',1));
assert(after.upgrade('wave',1));
assert(!after.upgrade('wave',1));
assert(!after.upgrade('wave',10));
assert(!after.select('fake'));
for(let i=0;i<Tracks.length;i++)after.finish(i,result);
assert.equal(after.data.claimed.length,Challenges.length);
assert.equal(after.finish(0,result).rewards,0);
assert(after.select('comet'));
assert.equal(createProfile(storage).data.equipped,'comet');
const offline=createProfile(null);
offline.finish(0,result);
assert.equal(offline.persistent,false);
assert(offline.data.balance>0);
console.log('Pickups, shield, tuning, purchases, saved progress and all challenges passed.');
