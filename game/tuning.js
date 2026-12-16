// Names and bounds follow Tuning in engine/race.h. Read defaults from the
// compiled engine and commit the edited values together while time is frozen.
const Tuning=(()=>{
 const fields=[
  ['Top speed',60,135],['Acceleration',50,200],
  ['Braking',15,60,'m/s²'],['Steering',50,180],
  ['Tire grip',50,180],['Rival pace',60,140],
  ['Nitro power',50,220],['Nitro duration',25,300],
  ['Jump lift',50,180],['Gravity',7,24,'m/s²'],
  ['Hill resistance',0,200],['Crash penalty',0,200],
  ['Corner strength',0,150],['Elevation',0,140]
 ];
 const live=new Float32Array(Engine.memory.buffer,Engine.tuningBuffer(),fields.length);
 const defaults=live.slice();
 const factor=i=>fields[i][3]?1:100;
 const key='coast-rush-tuning-1';
 const panel=document.getElementById('tuner');
 const form=panel.querySelector('form');
 const remember=document.getElementById('remember');
 const custom=()=>live.some((value,i)=>value!==defaults[i]);
 let callback;
 function valid(values){
  return Array.isArray(values)&&values.length===fields.length&&
   values.every((v,i)=>Number.isInteger(v)&&v>=fields[i][1]&&v<=fields[i][2]);
 }
 function apply(values){live.set(values.map((v,i)=>v/factor(i)))}
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(valid(saved)){apply(saved);remember.checked=true}
 }catch{}
 const controls=fields.map(([name,min,max,unit='%'],i)=>{
  const row=document.createElement('div');
  row.className='setting';
  row.innerHTML=`<label for="slider-${i}">${name}</label>
    <input required type="number" aria-label="${name} value" min="${min}" max="${max}" step="1">
    <span>${unit}</span>
    <input id="slider-${i}" type="range" min="${min}" max="${max}" step="1">`;
  const [number,slider]=row.querySelectorAll('input');
  function paint(){
   const value=slider.valueAsNumber;
   row.classList.toggle('changed',value!==Math.round(defaults[i]*factor(i)));
   slider.style.setProperty('--progress',100*(value-min)/(max-min)+'%');
  }
  function set(v){number.value=slider.value=v;paint()}
  slider.oninput=()=>set(slider.value);
  number.oninput=()=>{if(number.validity.valid){slider.value=number.value;paint()}};
  document.getElementById('settings').append(row);
  return {set,number};
 });
 function sync(values){
  controls.forEach(({set},i)=>set(Math.round(values[i]*factor(i))));
 }
 let savedChoice=false;
 function open(onApply){
  callback=onApply;
  remember.checked=savedChoice;
  sync(live);
  panel.showModal();
  panel.scrollTop=0;
 }
 savedChoice=remember.checked;
 document.getElementById('defaults').onclick=()=>sync(defaults);
 document.getElementById('discard').onclick=()=>panel.close();
 form.onsubmit=e=>{
  e.preventDefault();
  const values=controls.map(({number})=>number.valueAsNumber);
  if(!valid(values))return;
  apply(values);
  savedChoice=remember.checked;
  try{
   if(savedChoice)localStorage.setItem(key,JSON.stringify(values));
   else localStorage.removeItem(key);
  }catch{savedChoice=false}
  panel.close();
  Sound.tone(650,.13);
  callback();
 };
 return {custom,open};
})();
