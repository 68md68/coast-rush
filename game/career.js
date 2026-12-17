const Career=(()=>{
 let storage;
 try{storage=window.localStorage}catch{}
 const profile=createProfile(storage);
 const {data}=profile;
 const {cars,parts,prices,setup}=Garage;
 const node=id=>document.getElementById(id);
 const panel=node('careerPanel'),body=node('careerBody');
 const money=n=>'<span class="money"><svg><use href="#coin"/></svg>'+n+'</span>';
 let selected=0;
 function refresh(){
  node('balance').textContent=node('funds').textContent=data.balance;
  node('saveWarning').hidden=profile.persistent;
  node('wallet').setAttribute('aria-label','Open shop, '+data.balance+' coins');
 }
 function open(title){
  Sound.init();Sound.tone(585);
  node('careerTitle').textContent=title;
  refresh();
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
 }
 function changed(focus){
  Sound.tone(640,.16,'triangle',.5,0,1100);
  refresh();showCar();
  const next=body.querySelector(focus);
  if(next&&!next.disabled)next.focus({preventScroll:true});
 }
 function showCar(){
  const car=cars[selected],levels=data.owned[car.id],active=car.id===data.equipped;
  const stats=setup(car,levels);
  const title=active?'Equipped':levels?'Equip car':'Buy + equip '+money(car.price);
  body.innerHTML=`
   <div class="fleet">${cars.map((c,i)=>`<button data-car="${i}" aria-pressed="${selected===i}">
    <span class="vehicle"></span>${c.name}
    <span class="ownership">${data.equipped===c.id?'Equipped':data.owned[c.id]?'Owned':money(c.price)}</span>
   </button>`).join('')}</div>
   <div class="showroom">
    <div class="platform">
     <strong>${car.name}</strong><small>${car.tag}</small>
     <div id="showcar"></div>
     <button id="equip" class="primary" ${active||(!levels&&data.balance<car.price)?'disabled':''}>${title}</button>
    </div>
    <div class="parts"><h3>Upgrades</h3>${parts.map(({name,key,unit},i)=>{
     const level=levels?.[i]||0,cost=prices[level];
     return `<div class="part">
      <div>${name} <span>${unit(stats[key])}</span>
       <div class="levels">${prices.map((_,j)=>'<i class="'+(level>j?'on':'')+'"></i>').join('')}</div>
      </div>
      <button class="secondary" data-part="${i}" aria-label="Upgrade ${name} ${cost??'max'}" ${!levels||!cost||data.balance<cost?'disabled':''}>
       ${!levels?'Locked':!cost?'Max':'+ '+money(cost)}
      </button></div>`;
    }).join('')}</div>
   </div>
   <p>${!levels&&car.price>data.balance?'Earn '+(car.price-data.balance)+' more coins to buy this car.':levels?'Upgrades apply to this car only. Finish races to bank coins.':'Buying this car also equips it for your next race.'}</p>`;
  for(const button of body.querySelectorAll('[data-car]')){
   const index=Number(button.dataset.car);
   button.querySelector('.vehicle').append(CarArt.preview(cars[index]));
   button.onclick=()=>{selected=index;Sound.tone(440+index*75);showCar();body.querySelector('[aria-pressed=true]').focus({preventScroll:true})};
  }
  node('showcar').append(CarArt.preview(car));
  node('equip').onclick=()=>{if(profile.select(car.id))changed('[aria-pressed=true]')};
  for(const button of body.querySelectorAll('[data-part]')){
   const i=Number(button.dataset.part);
   button.onclick=()=>{if(profile.upgrade(car.id,i))changed('[data-part="'+i+'"]')};
  }
 }
 function shop(){
  selected=cars.findIndex(c=>c.id===data.equipped);
  open('Shop');showCar();
 }
 function challenges(){
  open('Challenges');
  body.innerHTML='<div class="goals">'+Challenges.map(c=>{
   const done=data.claimed.includes(c.id),progress=Math.min(c.max,c.value(data));
   return `<article class="${done?'complete':''}">
     <h3>${c.name} ${done?'<span>Done</span>':money('+'+c.reward)}</h3>
     <p>${c.goal}</p>
     <div class="progress"><div><i style="width:${100*progress/c.max}%"></i></div>${progress} / ${c.max}</div>
    </article>`;
  }).join('')+'</div><p>Each reward is paid once, automatically at the finish line.</p>';
 }
 function finish(track,s,flyer){
  const summary=profile.finish(track,s,flyer);
  refresh();
  return summary;
 }
 node('shop').onclick=node('wallet').onclick=shop;
 node('goals').onclick=challenges;
 node('exitCareer').onclick=()=>panel.close();
 panel.onclose=()=>document.activeElement?.blur();
 panel.addEventListener('keydown',e=>{
  if(!body.querySelector('.fleet')||!['ArrowLeft','ArrowRight'].includes(e.code))return;
  e.preventDefault();
  body.querySelector('[data-car="'+((selected+(e.code==='ArrowRight'?1:-1)+cars.length)%cars.length)+'"]').click();
 });
 refresh();
 return {shop,finish,driver:profile.driver,money};
})();
