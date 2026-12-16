// Cars use metres per second, a grip multiplier and a nitro duration multiplier.
// Stable IDs are persisted, so the showroom can be rearranged safely.
const Garage=(()=>{
 const cars=[
  {id:'rush',name:'Rush GT',price:0,tag:'All-rounder',speed:72,grip:1,tank:1,
   paint:['#ffae6c','#ff282b','#c60e32','#720b2c']},
  {id:'wave',name:'Wave RS',price:95,tag:'Cornering',speed:73,grip:1.28,tank:1.05,
   paint:['#e4fffc','#34f6cd','#0ca1c7','#15447e']},
  {id:'nova',name:'Nova Z',price:245,tag:'Nitro',speed:75,grip:1.08,tank:1.55,
   paint:['#ffeaed','#ff64dd','#9f38e7','#461885']},
  {id:'comet',name:'Comet V8',price:450,tag:'Top speed',speed:81,grip:1.03,tank:1.14,
   paint:['#fffac4','#ffcb37','#ee7415','#92263e']}
 ];
 const parts=[
  {key:'speed',name:'Engine',step:2,unit:v=>Math.round(v*3.6)+' km/h'},
  {key:'grip',name:'Grip',step:.1,unit:v=>Math.round(v*100)+'%'},
  {key:'tank',name:'Nitro',step:.15,unit:v=>(v/.242).toFixed(1)+' s'}
 ];
 const prices=[25,60,110];
 function setup(car,levels){
  return Object.fromEntries(parts.map(({key,step},i)=>[key,car[key]+step*(levels?.[i]||0)]));
 }
 return {cars,parts,prices,setup};
})();
