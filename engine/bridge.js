// Float offsets in engine/race.cpp's State. Each rival occupies four slots
// (distance, lateral position, speed, paint ID), beginning at index 20.
const Race=Object.freeze({
 distance:0, x:1, speed:2, steer:3, nitro:4, boost:5, off:6, hit:7,
 clock:8, place:9, lap:10, done:11, length:12, heading:13, curve:14,
 brake:15, warning:16, lapTime:17, bestLap:18, drift:19, cars:20, charge:48,
 coins:49,magnet:50,shield:51,powers:52,pads:53,hits:54,
 height:55,vertical:56,landing:57,jumps:58,sticks:59,grade:60,advice:61,braking:62,rampAhead:63,slide:64,rivalHeight:65,
 ramps(){return new Float32Array(Engine.memory.buffer,Engine.rampBuffer(),4096)},
 items(){return new Float32Array(Engine.memory.buffer,Engine.itemBuffer(),4096*2)},
 reset(track,{speed=72,grip=1,tank=1}={},pro=false){
  const {sectors,level,coinTrails=[]}=Tracks[track];
  if(!sectors.length || sectors.length>128 || sectors.reduce((n,a)=>n+a[0],0)>4096)throw Error("Invalid track length");
  for(const [len,bend,grade,lip=0] of sectors){
   if(!Number.isInteger(len)||len<1||!Number.isFinite(bend)||!Number.isFinite(grade))throw Error("Invalid sector");
   if(lip!==0&&(!Number.isInteger(lip)||lip<48||len-lip<172||bend!==0))throw Error("Jump needs a straight landing");
  }
  new Float32Array(Engine.memory.buffer,Engine.courseBuffer(),sectors.length*4).set(sectors.flatMap(([n,c,g,lip=0])=>[n,c,g,lip]));
  const ptr=Engine.reset(sectors.length,level,track,Tracks[track].padSide??level,speed,grip*(Tracks[track].traction??1),tank,+pro);
  const state=new Float32Array(Engine.memory.buffer,ptr,72);
  // Both collection and drawing use this table. Relocate existing coin rows
  // once at reset so authored lines repeat every lap without adding currency.
  const items=Race.items();
  for(const {from,start,spacing,lanes} of coinTrails){
   for(let j=0;j<lanes.length;j++){
    const i=2*(from+j*15);
    if(items[i]!==1)throw Error('Missing source coin');
    items[i]=items[i+1]=0;
   }
   lanes.forEach((lane,j)=>{
    const z=start+j*spacing;
    if(!Number.isInteger(z)||z<0||z>=state[Race.length]||items[z*2]||
       !Number.isFinite(lane)||Math.abs(lane)>1)throw Error('Invalid coin trail');
    items[z*2]=1;
    items[z*2+1]=lane;
   });
  }
  return state;
 }
});
