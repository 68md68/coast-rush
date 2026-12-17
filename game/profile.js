const createProfile=storage=>{
 const key='coast-rush-career-v1';
 const {cars,prices,setup}=Garage;
 const count=v=>Number.isSafeInteger(v)&&v>=0?v:0;
 const known=(list,ids)=>ids.filter(id=>Array.isArray(list)&&list.includes(id));
 let saved={},persistent=true;
 try{saved=JSON.parse(storage.getItem(key))||{}}catch{persistent=false}
 const courses=Tracks.map(t=>t.name);
 const data={
  owned:{rush:[0,0,0]},equipped:'rush',
  visited:known(saved.visited,courses),conquered:known(saved.conquered,courses),
  claimed:known(saved.claimed,Challenges.map(c=>c.id))
 };
 for(const stat of ['balance','races','wins','mostCoins','powers','pads','clean','flyer'])data[stat]=count(saved[stat]);
 for(const {id} of cars){
  const levels=saved.owned?.[id];
  if(Array.isArray(levels))data.owned[id]=Garage.parts.map((_,i)=>Math.min(prices.length,count(levels[i])));
 }
 if(cars.some(c=>c.id===saved.equipped&&data.owned[c.id]))data.equipped=saved.equipped;
 function commit(){
  try{storage.setItem(key,JSON.stringify(data));persistent=true}catch{persistent=false}
  return true;
 }
 function select(id){
  const car=cars.find(c=>c.id===id);
  if(!car)return false;
  if(!data.owned[id]){
   if(data.balance<car.price)return false;
   data.balance-=car.price;
   data.owned[id]=Garage.parts.map(()=>0);
  }
  data.equipped=id;
  return commit();
 }
 function upgrade(id,index){
  if(!cars.some(c=>c.id===id)||!Number.isInteger(index))return false;
  const levels=data.owned[id],cost=prices[levels?.[index]];
  if(!levels||cost===undefined||data.balance<cost)return false;
  data.balance-=cost;
  levels[index]++;
  return commit();
 }
 function driver(){
  const car=cars.find(c=>c.id===data.equipped);
  return {car,setup:setup(car,data.owned[car.id])};
 }
 function finish(track,s,flyer=false){
  if(!s[Race.done])return null;
  const name=Tracks[track].name,place=s[Race.place],coins=s[Race.coins];
  data.races++;
  if(Tracks[track].flyer&&flyer)data.flyer=1;
  data.pads+=s[Race.pads];data.powers+=s[Race.powers];
  data.mostCoins=Math.max(coins,data.mostCoins);
  if(!s[Race.hits])data.clean++;
  if(!data.visited.includes(name))data.visited.push(name);
  if(place===1){
   data.wins++;
   if(!data.conquered.includes(name))data.conquered.push(name);
  }
  const bonus=[0,40,30,25][place]||20;
  const earned=Challenges.filter(c=>!data.claimed.includes(c.id)&&c.value(data)>=c.max);
  const rewards=earned.reduce((sum,c)=>sum+c.reward,0);
  data.claimed.push(...earned.map(c=>c.id));
  const total=coins+bonus+rewards;
  data.balance+=total;
  commit();
  return {total,coins,bonus,earned,rewards};
 }
 return {data,select,upgrade,driver,finish,get persistent(){return persistent}};
};
