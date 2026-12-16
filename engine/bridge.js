// Float offsets in engine/race.cpp's State. Each rival occupies four slots
// (distance, lateral position, speed, paint ID), beginning at index 20.
const Race=Object.freeze({
 distance:0, x:1, speed:2, steer:3, nitro:4, boost:5, off:6, hit:7,
 clock:8, place:9, lap:10, done:11, length:12, heading:13, curve:14,
 brake:15, warning:16, lapTime:17, bestLap:18, drift:19, cars:20, charge:48,
 reset(track){
  const {sectors,level}=Tracks[track];
  if(!sectors.length || sectors.length>128 || sectors.some(([len])=>!Number.isInteger(len) || len<1) || sectors.reduce((n,a)=>n+a[0],0)>4096)throw Error("Invalid track length");
  new Float32Array(Engine.memory.buffer,Engine.courseBuffer(),sectors.length*3).set(sectors.flat());
  const ptr=Engine.reset(sectors.length,level);
  return new Float32Array(Engine.memory.buffer,ptr,49);
 }
});
