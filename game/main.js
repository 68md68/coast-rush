'use strict';
const $=id=>document.getElementById(id);
const tracks=Tracks.map(t=>t.name);
let state='menu',track=0,s,held=new Set(),pressed=new Map(),count,accum=0,stamp=0;
let message='',until=0,muted=false;
const keys={ArrowLeft:1,KeyA:1,ArrowRight:2,KeyD:2,ArrowUp:4,KeyW:4,ArrowDown:8,KeyS:8,Space:16,ShiftLeft:16,ShiftRight:16};
const stored=k=>{try{return localStorage.getItem('coast-rush-'+k)}catch{return null}};
function save(k,v){try{localStorage.setItem('coast-rush-'+k,v)}catch{}}
let pro=stored('pace')==='pro';
// Keep the previous layouts' records intact and time the revised routes separately.
let customRun=false,flyer;
function bestKey(){
 const custom=state==='menu'?Tuning.custom():customRun;
 return 'layout'+(Tracks[track].layout??2)+'-'+track+'-'+(pro?'pro':'sport')+(custom?'-custom':'');
}
function showPace(){
 $('pace').setAttribute('aria-pressed',String(pro));label('paceName',(pro?'Pro':'Sport')+(Tuning.custom()?' +':''));
}
$('pace').onclick=()=>{
 pro=!pro;save('pace',pro?'pro':'sport');showPace();
 Sound.init();choose(track);$('pace').blur();
};
showPace();
function timer(seconds){
 let ms=Math.floor(seconds*100);
 const two=n=>String(n).padStart(2,'0');
 return two(Math.floor(ms/6000))+':'+two(Math.floor(ms/100)%60)+'.'+two(ms%100);
}
function label(id,str){const node=$(id);if(node.textContent!==String(str))node.textContent=str}
function choose(next,beep=true){
 track=(next+tracks.length)%tracks.length;
 label('trackName',tracks[track]);
 let best=Number(stored(bestKey()));label('record',best?timer(best):'--:--.--');
 if(beep)Sound.tone(330+track*110);
}
function clear(){
 held.clear();pressed.clear();
 document.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'));
}
function close(){if($('panel').open)$('panel').close();document.activeElement?.blur()}
function dialog(title,content,items,variant=''){
 close();$('panel').className=variant;label('heading',title);$('content').innerHTML=content;
 const buttons=$('actions');buttons.replaceChildren();
 for(const [name,fn,style] of items){
  const b=document.createElement('button');b.textContent=name;
  b.className=style||(!buttons.childElementCount?'primary':'secondary');
  b.onclick=()=>{Sound.tone(520);fn()};buttons.append(b);
 }
 $('panel').showModal();(buttons.querySelector('.selected')||buttons.firstChild).focus({preventScroll:true});
}
function line(a,b){return '<div class="row"><span>'+a+'</span><span>'+b+'</span></div>'}
function controls(){
 Sound.init();Sound.tone(610);
 const touch=matchMedia('(pointer:coarse)').matches;
 dialog('Controls',touch?
 '<p>Hold GAS to accelerate. Steer with the arrows and hold the lightning bolt for nitro. Use BRAKE to slow down.</p>':
 line('Accelerate','W / Up')+line('Steer','A D / Left Right')+line('Brake','S / Down')+line('Nitro','Space / Shift')+line('Pause','Esc / P')+line('Restart','R')+line('Sound / Fullscreen','M / F'),
 [['Got it',close]]);
 $('content').innerHTML+='<p>Brake when the turn sign turns red. Yellow ramps launch you above 130 km/h. Land in the green lane for speed and nitro.</p><p>Blue pads recharge nitro. Magnets collect coins and shields absorb a hit. Finish to bank your coins. Pro rivals are tuned for upgraded cars.</p>';
}
function circuits(){
 Sound.init();Sound.tone(610);
 dialog('Select track','',tracks.map((title,i)=>[title,()=>{choose(i);close()},'secondary'+(track===i?' selected':'')]),'circuits');
 Tracks.forEach((course,i)=>{
  const distance=course.sectors.reduce((n,a)=>n+a[0],0);
  const info=document.createElement('small');
  info.textContent=course.difficulty+' / '+(distance*2/1000).toFixed(2)+' km / '+course.sectors.filter(sec=>sec[3]).length*2+' jumps';
  const button=$('actions').children[i];
  button.prepend(Renderer.preview(course.theme));
  button.append(info);
 });
}
function home(){
 close();clear();Sound.quiet();state='menu';
 $('hud').hidden=$('world').hidden=$('stop').hidden=true;
 $('menu').hidden=$('full').hidden=$('wallet').hidden=false;choose(track,false);
}
function start(){
 close();clear();Sound.init();Sound.quiet();
 const {car,setup}=Career.driver();
 customRun=Tuning.custom();
 state='count';s=Race.reset(track,setup,pro);
 flyer=createFlyer(Tracks[track]);
 Renderer.load(track,car);
 $('menu').hidden=$('full').hidden=$('wallet').hidden=true;
 $('hud').hidden=$('world').hidden=$('stop').hidden=false;
 accum=0;stamp=performance.now();count=3;message='';until=0;
 Sound.tone(440,.23);draw();
}
function pause(){
 if(!['count','race'].includes(state))return;
 state='pause';clear();Sound.quiet();
 pauseMenu();
}
function pauseMenu(){
 dialog('Paused',line(tracks[track],timer(s[Race.clock]))+
  line('Rivals',(pro?'Pro':'Sport')+(customRun?' / Custom':'')),
  [['Resume',resume],['Edit constants',()=>Tuning.open(()=>{
   customRun=Tuning.custom()||(customRun&&s[Race.clock]>0);
   showPace();pauseMenu();
  })],['Restart race',start],['Main menu',home]]);
}
function resume(){
 close();Sound.init();state=count>0?'count':'race';stamp=performance.now();
}
function finish(){
 if(state!=='race'||!s[Race.done])return;
 state='finish';clear();Sound.quiet();
 const prize=Career.finish(track,s,flyer.complete);
 let best=Number(stored(bestKey())),record=!best||s[Race.clock]<best;
 if(record)save(bestKey(),s[Race.clock]);
 [392,494,587,784].forEach((f,i)=>Sound.tone(f,.4,'triangle',.42,i*.11));
 let place=s[Race.place]+(['','st','nd','rd'][s[Race.place]]||'th');
 dialog(s[Race.place]===1?'Victory!':'Finish',line(tracks[track]+(customRun?' / Custom':''),place+' / 8')+
 line(record?'New best time':'Race time',timer(s[Race.clock]))+line('Fastest lap',timer(s[Race.bestLap]))+line('Personal best',timer(record?s[Race.clock]:best))+
 line('Center landings',s[Race.sticks]+' / '+s[Race.jumps])+line('Coins collected',prize.coins)+line('Finish bonus','+'+prize.bonus)+
 (prize.earned.length?line('Challenges','+'+prize.rewards)+'<div class="award">'+prize.earned.map(c=>c.name).join(' / ')+'</div>':'')+
 line('Banked',Career.money('+'+prize.total)),
 [['Race again',start],['Next track',()=>{choose(track+1);start()}],['Shop',()=>{home();Career.shop()}],['Main menu',home]],'results');
}
function notice(text,duration){message=text;until=s[Race.clock]+duration}
function update(dt){
 if(state==='count'){
  let before=Math.ceil(count);count-=dt;
  if(count<=0){state='race';Sound.tone(880,.45);count=0}
  else if(Math.ceil(count)!==before)Sound.tone(440,.22);
  return;
 }
 let mask=0;for(let key of held)mask|=keys[key];for(let key of pressed.values())mask|=keys[key];
 let lap=s[Race.lap],hit=s[Race.hit],boost=s[Race.boost],place=s[Race.place],pad=s[Race.charge];
 const coins=s[Race.coins],powers=s[Race.powers],shield=s[Race.shield],magnet=s[Race.magnet];
 const flying=s[Race.height],slip=s[Race.slide];
 accum+=dt;
 while(accum>=1/120){Engine.step(mask);accum-=1/120}
 if(s[Race.hit]>hit)Sound.tone(120,.23,'sawtooth',.26,0,29);
 if(!flying&&s[Race.height])Sound.tone(180,.5,'triangle',.28,0,740);
 if(flying&&!s[Race.height]){
  Sound.tone(117,.24,'sine',.68,0,38);
  if(s[Race.landing]>0){notice('Perfect landing',.85);Sound.tone(760,.26,'triangle',.25,0,1240)}
 }
 if(!slip&&s[Race.slide])Sound.tone(800,.36,'triangle',.12,0,320);
 if(s[Race.boost]>boost)Sound.tone(105,.35,'triangle',.3,0,670);
 if(s[Race.charge]>pad){notice('Nitro +',.65);Sound.tone(475,.25,'triangle',.4,0,1240)}
 if(s[Race.coins]>coins){
  Sound.tone(820+s[Race.coins]%4*115,.17,'sine',.25,0,1560);
  $('coins').animate([{transform:'scale(1.45)',color:'#fff'},{transform:'scale(1)'}],180);
 }
 if(s[Race.powers]>powers){
  notice(s[Race.magnet]>magnet?'Magnet':'Shield',.85);
  Sound.tone(440,.36,'triangle',.48,0,1320);
 }
 if(shield&&!s[Race.shield])notice('Shield saved you',.8);
 const event=flyer.update(s);
 if(event==='armed')notice('Bay Flyer / Land center',1.25);
 if(event==='complete'){
  notice('Bay Flyer!',1.3);
  Sound.tone(1046,.25,'triangle',.3,.14,1568);
 }
 if(s[Race.place]<place&&s[Race.hit]<=0)Sound.tone(690,.13,'triangle',.17,0,1040);
 if(s[Race.lap]>lap){notice('Final lap',1.45);Sound.tone(825,.28)}
 Sound.drive(s);
}
function guidance(){
 const turn=s[Race.warning],jump=s[Race.rampAhead],inAir=s[Race.height];
 let cue='',target='',mode='';
 if(count<=0){
  if(inAir){
   const centered=Math.abs(s[Race.x])<.34;
   cue=centered?'Centered':s[Race.x]<0?'Right >>':'<< Left';
   target=inAir.toFixed(1)+' m';mode=centered?'good':'';
  }else if(jump){
   cue='Jump';target=Math.ceil(jump/5)*5+' m';
  }else if(s[Race.slide]>.3){
   cue='Skid';target='Lift off';mode='danger';
  }else if(turn&&s[Race.speed]>24){
   cue=turn<0?'<< Left':'Right >>';
   target=(s[Race.braking]?'Brake ':'')+Math.round(s[Race.advice]*3.6)+' km/h';
   mode=s[Race.braking]?'danger':'';
  }
 }
 $('guide').hidden=!cue;
 if($('guide').className!==mode)$('guide').className=mode;
 label('cue',cue);label('target',target);
}
function draw(){
 Renderer.draw(s,s[Race.clock]-count);
 guidance();
 label('coins',s[Race.coins]);
 label('power',[s[Race.magnet]?'Magnet '+Math.ceil(s[Race.magnet])+'s':'',s[Race.shield]?'Shield':''].filter(Boolean).join(' / '));
 label('speed',Math.round(s[Race.speed]*3.6));label('time',timer(s[Race.clock]));
 if($('pos').dataset.val!=s[Race.place]){$('pos').innerHTML=s[Race.place]+'<small> / 8</small>';$('pos').dataset.val=s[Race.place]}
 if($('lap').dataset.val!=s[Race.lap]){$('lap').innerHTML=s[Race.lap]+'<small> / 2</small>';$('lap').dataset.val=s[Race.lap]}
 $('fill').style.transform='scaleX('+s[Race.nitro]+')';
 label('callout',count>0?Math.ceil(count):s[Race.clock]<.7?'Go!':'');
 label('notice',count>0?tracks[track]+(pro?' / Pro':''):until>s[Race.clock]?message:s[Race.off]?'Off road':s[Race.speed]===0&&s[Race.clock]>1?'Hold '+(matchMedia('(pointer:coarse)').matches?'gas':'W or Up')+' to accelerate':'');
}
function animate(now){
 let dt=Math.min(.1,Math.max(0,(now-stamp)*.001));stamp=now;
 if(state==='race'||state==='count'){
  update(dt);draw();if(s[Race.done])finish();
 }
 requestAnimationFrame(animate);
}
function sound(value){
 muted=value;Sound.mute(muted);save('mute',+muted);
 $('sound').querySelector('use').setAttribute('href',muted?'#muted':'#volume');
 $('sound').setAttribute('aria-label',muted?'Enable sound':'Mute sound');
}
function full(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 else document.documentElement.requestFullscreen?.().catch(()=>{});
}
$('sound').onclick=()=>{Sound.init();sound(!muted);Sound.tone(730)};
$('full').onclick=full;$('help').onclick=controls;$('start').onclick=start;$('stop').onclick=pause;
$('choose').onclick=circuits;
$('previous').onclick=()=>{Sound.init();choose(track-1)};
$('next').onclick=()=>{Sound.init();choose(track+1)};
$('panel').oncancel=e=>{e.preventDefault();if(state==='pause')resume();else if(state==='finish')home();else close()};
$('panel').onclick=e=>{if(e.target===$('panel')&&state==='menu')close()};
window.addEventListener('keydown',e=>{
 const k=e.code;
 if(e.ctrlKey||e.altKey||e.metaKey||$('careerPanel').open||$('tuner').open)return;
 if($('panel').open){
  if(k==='KeyP'&&state==='pause'&&!e.repeat)resume();
  if(k==='KeyR'&&state!=='menu'&&!e.repeat)start();
  const grid=$('panel').matches('.circuits,.results');
  if(k==='ArrowUp'||k==='ArrowDown'||grid&&(k==='ArrowLeft'||k==='ArrowRight')){
   e.preventDefault();let list=[...$('actions').children];
   const columns=list[0].offsetTop===list[1]?.offsetTop?2:1;
   const jump={ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns}[k];
   list[(list.indexOf(document.activeElement)+jump+list.length)%list.length].focus();
  }
  return;
 }
 if(k==='KeyM'&&!e.repeat)$('sound').click();
 if(k==='KeyF'&&!e.repeat)full();
 if(state==='menu'){
  if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();choose(track+(k==='ArrowLeft'?-1:1))}
  if((k==='Enter'||k==='Space')&&document.activeElement.tagName!=='BUTTON'&&!e.repeat){e.preventDefault();start()}
 }else{
  if(keys[k]){e.preventDefault();held.add(k)}
  if((k==='KeyP'||k==='Escape')&&!e.repeat){e.preventDefault();pause()}
  if(k==='KeyR'&&!e.repeat)start();
 }
});
window.addEventListener('keyup',e=>held.delete(e.code));
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{
  e.preventDefault();b.setPointerCapture(e.pointerId);
  let key=b.dataset.key;
  pressed.set(e.pointerId,key==='Space'?key:'Arrow'+key);b.classList.add('pressed');
 };
 b.onlostpointercapture=e=>{pressed.delete(e.pointerId);b.classList.remove('pressed')};
 b.oncontextmenu=e=>e.preventDefault();
}
window.addEventListener('resize',()=>{if(state!=='menu'){Renderer.resize();draw()}});
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
choose(0,false);sound(stored('mute')==='1');requestAnimationFrame(animate);
