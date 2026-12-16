const Effects=(()=>{
 const {sin,cos,abs,min,max,round,floor,PI}=Math;
 const {rect,poly,glow,sprite,rand}=Pixels;
 function player(s,center,t,focal,view){
  const {cars,H,W}=view,c=Pixels.screen;
  let steer=s[Race.steer],w=H*focal*.352,x=center+s[Race.x]*H*focal*.152;
  let y=H*(.425+focal*.52)+(s[Race.off]?rand()*4:s[Race.speed]>10?sin(t*39)*.65:0);
  let frame=round(2+steer*2);
  if(s[Race.boost]){
   for(let j=0;j<52;j++){
    let p=(j*.157+t*1.45)%1,dir=j%2?1:-1;
    let dx=dir*(.36+j%8/17)*W,dy=(j%11-3)*H*.083;
    poly(j%3?'#7defff88':'#fff3c377',x+dx*p,H*.43+dy*p,x+dx*(p+.19),H*.43+dy*(p+.19),x+dx*p+2,H*.43+dy*p+1);
   }
  }
  const altitude=s[Race.height],landing=abs(s[Race.landing]);
  const ground=y+altitude*H*focal*.032;
  const shadow=w*(.98-.09*altitude);
  rect(x-shadow/2,ground-w*.064,shadow,w*.08,'#0f0924aa');
  y=ground-altitude*H*focal*.1+landing*3;
  if(landing){
   for(let j=0;j<20;j++){
    const side=j%2?1:-1,progress=1-landing;
    rect(x+side*w*(.36+progress*(.22+j*.018)),y-w*.05+w*.22*progress*sin(j),5*landing+1,2,
     s[Race.landing]>0?'#99ffdb':'#ffb657');
   }
  }
  if(!altitude&&(s[Race.off]||s[Race.drift]||s[Race.slide]||s[Race.hit]>.1||s[Race.brake]&&s[Race.speed]>15)){
   for(let side of [-1,1]){
    const start=x+side*w*.32;
    poly('#0c071874',start-w*.06,y,start+w*.06,y,start+side*w*.22-steer*w*.42+w*.08,H,start+side*w*.22-steer*w*.42-w*.08,H);
   }
   for(let j=0;j<24;j++){
    let p=(j*.139+t*2.8)%1;
    let dx=(j%2?1:-1)*(.33+p*(.08+j%5*.03));
    rect(x+w*(dx-p*steer*.21),y+w*p*(j%3-.6)*.17,w*.10*p,w*.08*p,s[Race.off]?'#ffaf7577':'#eadbff5e');
   }
  }
  c.save();c.translate(x,y);c.rotate(steer*(altitude?.085:.028));
  if(altitude)c.scale(1,1-s[Race.vertical]*.009);
  if(s[Race.shield]){
   c.beginPath();c.ellipse(0,-w*.22,w*.56,w*.32,0,0,PI*2);
   c.fillStyle='#39ffbb28';c.fill();c.lineWidth=2;c.strokeStyle='#7affa9';c.stroke();
  }
  sprite(cars[7][frame],0,0,w);
  for(let side of [-1,1]){
   glow(side*w*.31,-w*.18,w*.17,s[Race.brake]?'#ff1000':'#ff1a225e');
   if(s[Race.boost]){
    let p=side*w*.287;
    glow(p,0,w*.28,'#20bfffec');
    poly('#27eaff',p-w*.063,-w*.06,p+w*.063,-w*.06,p+side*w*.05,w*(.17+rand()*.16));
    poly('#fff',p-w*.038,-w*.055,p+w*.038,-w*.055,p,w*(.08+rand()*.11));
   }
  }
  c.restore();
 }
 function standings(s,W){
  const {paints}=CarArt;
  if(W<430)return;
  const width=round(W*.24),x=round(W*.54-width/2),y=32;
  const position=distance=>x+round(width*min(distance/(2*s[Race.length]),1));
  rect(x-2,y-3,width+4,7,'#170c35');rect(x,y-1,width,3,'#76518a');
  rect(x,y-1,position(s[Race.distance])-x,3,'#ffb13a');rect(x+width/2,y-3,1,7,'white');
  for(let n=Race.cars;n<Race.charge;n+=4){
   rect(position(s[n])-3,y-3,6,7,'#170c35');
   rect(position(s[n])-2,y-2,4,5,paints[s[n+3]][1]);
  }
  const px=position(s[Race.distance]);
  poly('#170c35',px-6,y-9,px+6,y-9,px,y+3);
  poly('#ffeb69',px-4,y-8,px+4,y-8,px,y);
  for(let j=0;j<4;j++)for(let n=0;n<3;n++)rect(x+width+4+j*3,y-5+n*3,3,3,(j+n)%2?'#160a32':'white');
 }
 return {player,standings};
})();
