// Low-resolution pixel renderer. Scenery and vehicle paint are cached at load.
const Renderer=(()=>{
 const canvas=document.getElementById('world'), screen=canvas.getContext('2d',{alpha:false});
 const {sin,cos,abs,min,max,round,floor,PI}=Math;
 let c=screen,W,H,theme,seed=1,scene,props,rows,zoom=0,previousTime=0;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function bitmap(w,h,draw){
  const before=c,b=document.createElement('canvas');b.width=w;b.height=h;
  c=b.getContext('2d');c.imageSmoothingEnabled=false;draw();c=before;return b;
 }
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))}
 function poly(color,...p){
  c.fillStyle=color;c.beginPath();c.moveTo(round(p[0]),round(p[1]));
  for(let i=2;i<p.length;i+=2)c.lineTo(round(p[i]),round(p[i+1]));
  c.closePath();c.fill();
 }
 function glow(x,y,r,color){
  let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  rect(x-r,y-r,2*r,2*r,g);
 }
 function gradient(top,bottom,...colors){
  const g=c.createLinearGradient(0,top,0,bottom);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
 }
 function sprite(b,x,y,w,h=w*b.height/b.width){c.drawImage(b,round(x-w/2),round(y-h),round(w),round(h))}
 function backdrop(){
  const night=theme===2,day=theme===1;
  return bitmap(1536,432,()=>{
   rect(0,0,1536,432,gradient(0,183,...[
    ['#180f48','#6731a2','#f44497','#ff8664','#ffd473'],
    ['#264ba4','#518beb','#7dd5fa','#ffdeac','#fc926c'],
    ['#050521','#150e50','#282684','#6548d1','#ed49bf']][theme]));
   for(let i=0;i<600&&!day;i++)rect(rand()*1536,rand()*105,rand()<.1?2:1,1,'#ffecffad');
   for(let i=0;i<48;i++){
    let x=rand()*1536,y=30+rand()*112;
    for(let n=0;n<12;n++){
     let h=1+rand()*6;
     let r=x+rand()*90;
     rect(r,y-h,8+rand()*34,h,night?'#44268866':day?'#fff5df55':'#f56c8b77');
     rect(r,y,5+rand()*24,1,night?'#aa4fd4':day?'#fffdeb':'#ffb068');
    }
   }
   for(let x=208;x<1536;x+=768){
    let r=night?33:51;
    glow(x,110,142,night?'#1feaff91':'#ffb34ccb');
    let g=gradient(110-r,110+r,night?'#edffff':'#ffffb3',night?'#60dffd':'#ffae41');
    for(let y=-r;y<=r;y++){
     if(!night&&y>0&&y%7<y/14+1)continue;
     let ww=Math.sqrt(r*r-y*y);rect(x-ww,110+y,2*ww,1,g);
    }
   }
   for(let l=0;l<3;l++){
    let noise=0;
    for(let x=0;x<1536;x+=2){
     noise=noise*.91+(rand()-.5)*5;
     let v=sin(x*.013+2*l)+.55*sin(x*.032+4*l)+.21*sin(x*.09);
     let y=round((day?118:147)+l*13+(day?23:12)*v+noise);
     rect(x,y,2,190-y,[['#be527d','#803673','#4b2766'],['#ba7784','#914967','#692f5b'],['#4c369e','#342575','#25175d']][theme][l]);
     if(day)rect(x,y,2,rand()*10,['#ffd093','#f88867','#be5161'][l]);
    }
   }
   if(!day) for(let i=0;i<215;i++){
    let x=rand()*1536;
    let city=(1+cos((x-655)*PI/192))*.5;
    let h=round((9+rand()**3*77)*city*(night?1.36:.81)),w=round(6+rand()*16);
    let col=night?(i%2?'#14113b':'#251557'):(i%2?'#36195d':'#612270');
    rect(x,180-h,w,h,col);rect(x+2,176-h,w-4,5,col);
    if(h>44){
     rect(x+w/2,165-h,1,12,col);rect(x+w/2,165-h,1,2,'#ff646d');
     rect(x+2,176-h,2,h,night?'#00ceff':'#fe9a83');
    }
    for(let j=4;j<h;j+=4)for(let k=3;k<w-2;k+=4)
     if(rand()>.36)rect(x+k,180-j,2,2,rand()>.5?(night?'#30deff':'#ffce88'):'#fa518c');
   }
   rect(0,180,1536,252,gradient(180,338,day?'#fa9769':night?'#513ca6':'#be508d',night?'#151040':'#412961'));
   for(let i=0;i<5800;i++){
    let x=rand()*1536,y=rand()**2*250;
    let hot=abs((x%768)-208)<rand()*(40+y);
    rect(x,180+y,rand()*(15+y*.14)+1,1,hot?(night?'#66ddffaa':'#ffdf89dd'):rand()>.5?'#ff8baf66':'#351a6d66');
   }
  });
 }
 function palm(flip){
  return bitmap(144,184,()=>{
   const base=theme===1?'#402242':'#160f34',lit=theme===2?'#33569b':'#883060';
   if(flip){c.translate(144,0);c.scale(-1,1)}
   for(let j=0;j<133;j++){
    let x=69+j*.26-j*j*.00072,w=4+floor(j/20);
    rect(x,52+j,w,2,base);rect(x,52+j,j%7===0?w:1,1,lit);
   }
   for(let k=0;k<12;k++){
    let dir=k%2?-1:1,span=30+rand()*38,rise=rand()*37+9,fall=rand()*42;
    for(let i=0;i<span;i++){
     let t=i/span;
     let y=53-sin(t*PI*.88)*rise+fall*t*t;
     let x=71+i*dir,h=(1-t)*10+rand()*6;
     rect(x,y,2,3,lit);rect(x,y+1,2,h*.65,base);
     if(i%3)for(let j=0;j<h;j++)rect(x+j*dir*.45,y+j,2,2,base);
    }
   }
  });
 }
 function makeProps(){
  let tree=[palm(0),palm(1)];
  let signs=[-1,1].map(side=>bitmap(52,56,()=>{
   rect(22,25,6,31,'#1c1533');rect(0,0,52,30,'#1b1330');rect(2,2,48,26,'#ffdc50');
   rect(4,4,44,22,'#251637');
   if(side<0){c.translate(52,0);c.scale(-1,1)}
   for(let x=8;x<39;x+=16)for(let y=6;y<24;y++)rect(x+9-abs(y-15),y,8,1,'#ffdb3d');
  }));
  let lamp=bitmap(72,156,()=>{
   rect(48,22,6,134,'#180f36');rect(49,22,1,134,'#d2609a');
   poly('#200e37',48,22,28,5,34,5,54,22);
   rect(2,3,34,6,'#200e37');rect(3,8,29,3,'#ffdbb0');glow(14,9,24,'#ff867693');
  });
  let tower=bitmap(100,190,()=>{
   rect(0,0,100,190,'#140c2e');rect(3,2,94,186,'#442454');rect(7,6,86,184,'#211334');
   for(let y=9;y<190;y+=9)for(let x=10;x<90;x+=9)rect(x,y,6,5,rand()<.4?'#461f5d':rand()<.5?'#67c7eb':'#ef499d');
   rect(3,2,3,190,'#ff51c9');rect(94,2,3,190,'#51eeef');
  });
  let rock=bitmap(132,180,()=>{
   poly('#622442',0,180,8,64,32,55,40,9,78,4,100,30,125,36,132,180);
   poly('#be5051',4,127,8,64,32,55,40,9,78,4,66,100,56,70,37,93,30,125);
   poly('#f3965e',13,102,17,68,33,57,44,11,69,6,48,17,36,66);
   for(let i=0;i<14;i++)rect(40,40+rand()*130,rand()*52,2,'#963441');
  });
  let arch=bitmap(354,115,()=>{
   for(let x of [2,337]){
    rect(x,0,15,115,'#110e2a');rect(x+3,0,3,115,'#ec4597');rect(x+10,0,2,115,'#7cf7ff');
   }
   rect(0,0,354,39,'#17102c');rect(0,1,354,2,'#ff5081');rect(0,35,354,2,'#ffca65');
   for(let y=0;y<4;y++)for(let x=0;x<10;x++)if((x+y)%2){
    rect(8+x*7,5+y*7,7,7,'white');rect(276+x*7,5+y*7,7,7,'white')
   }
   c.textAlign='center';c.font='20px Arcade,monospace';c.fillStyle='#ffdc5d';c.fillText('COAST RUSH',177,27);
  });
  return {tree,signs,lamp,tower,rock,arch};
 }
 // Layered rear bodywork. Shifting the cabin relative to the rear axle
 // gives each steering frame a different three-quarter silhouette.
 function car(paint,turn){
  return bitmap(164,78,()=>{
   let [light,main,shade,deep]=paint,black='#100b20',glass='#1a1135';
   for(let x of [11,122]){
    rect(x,46,31,31,black);rect(x+2,71,26,4,'#21172c');
    for(let k=4;k<30;k+=5)rect(x+k,65,2,11,'#090717');
   }
   c.save();c.translate(turn*7,0);
   poly(black,18,33,38,5,47,1,117,1,126,5,146,33);
   poly(main,21,32,40,6,47,3,117,3,124,6,143,32);
   rect(47,3,68,2,light);
   poly(glass,31,30,46,7,118,7,133,30);
   for(let j=0;j<5;j++){
    rect(45-j*3,8+4*j,74+j*6,2,'#624073');
    rect(48-j*3,8+4*j,16+j*4,1,'#e98887');
   }
   rect(0,22,16,6,deep);rect(2,21,12,3,light);rect(13,25,10,4,shade);
   rect(148,22,16,6,deep);rect(150,21,12,3,light);rect(141,25,10,4,shade);c.restore();
   poly(black,6,38,18+turn*6,26,144+turn*6,26,158,38,156,67,140,71,24,71,8,67);
   poly(main,7,39,20+turn*6,27,142+turn*6,27,157,39,153,62,11,62);
   rect(15,31,134,3,light);rect(31,27,103,4,deep);rect(35,28,94,1,shade);
   rect(8,36,148,5,shade);rect(10,38,144,2,light);
   rect(12,40,140,17,black);rect(14,41,136,14,'#400f28');
   rect(51,41,62,14,'#110d24');
   for(let j=0;j<4;j++)rect(54,42+j*3,56,1,'#46283e');
   rect(78,45,8,5,'#ffca48');rect(80,46,4,3,black);
   for(let x of [23,40,124,141]){
    for(let r=8;r>0;r-=2){
     c.fillStyle=['','#fff2ab','#ff9e59','#ff2342','#af092f'][r/2];c.beginPath();c.arc(x,48,r,0,7);c.fill();
    }
    rect(x-3,46,6,2,'#ffe2ac');glow(x,48,15,'#ff342a80');
   }
   rect(9,57,146,7,shade);rect(9,57,146,2,main);
   rect(10,60,144,2,deep);rect(16,63,132,4,deep);
   rect(38,64,88,7,black);rect(56,67,52,2,'#432338');
   rect(65,55,34,12,black);rect(67,56,30,10,'#ffe396');
   c.font='8px Arcade,monospace';c.fillStyle=black;c.fillText('RUSH',69,64);
   for(let x of [25,35,119,129]){
    rect(x,64,9,8,'#91809f');rect(x,64,9,2,'#ffddac');rect(x+1,66,7,5,black);
   }
   for(let x of [22,133]){rect(x,18,9,16,black);rect(x,19,3,14,shade)}
   rect(6,13,152,8,black);rect(7,13,150,6,shade);rect(7,13,150,2,light);
   rect(5,11,6,11,main);rect(153,11,6,11,main);rect(12,16,140,2,main);
  });
 }
 const paints=[
  ['#fff19c','#ffbe1d','#ce6021','#93304b'],['#d7faff','#38dcff','#1373de','#343192'],
  ['#fff','#e1e4ff','#868baf','#484574'],['#ffe8fe','#ff4ab0','#b41c77','#771561'],
  ['#efffa8','#70ed74','#239784','#175674'],['#fff','#a170ff','#6547cd','#382a76'],
  ['#ffef9f','#ff8137','#c52b42','#781739'],['#ffae6c','#ff282b','#c60e32','#720b2c']];
 let cars;
 function load(track){
  seed=185;theme=track;zoom=previousTime=0;scene=backdrop();props=makeProps();
  if(!cars)cars=paints.map((p,i)=>i===7?[-1,-.5,0,.5,1].map(t=>car(p,t)):car(p,0));
  resize();
 }
 function resize(){
  H=432;W=round(H*innerWidth/innerHeight);canvas.width=W;canvas.height=H;
  screen.imageSmoothingEnabled=false;
 }
 function road(s,center){
  let asphalt=theme===2?'#1f183d':'#37244f',alt=theme===2?'#201a42':'#3b2854';
  let last=0;
  // Render back to front so a crest hides the road beyond it.
  for(let i=1820;i>=5;i-=5){
   let y=round(H*rows[i+1]),x=center+rows[i]*H,w=rows[i+2]*H;
   let b=round(H*rows[i-4]),a=center+rows[i-5]*H,v=rows[i-3]*H,z=rows[i+3];
   if(y>H||y>=b)continue;
   if(theme===1 || z%560>335)rect(0,y,W,b-y+1,theme===1?(z&8?'#d16151':'#e07252'):(z&8?'#442059':'#49245b'));
   const section=(l,r,col)=>poly(col,x+w*l,y,x+w*r,y,a+v*r,b+1,a+v*l,b+1);
   section(-1.16,1.16,'#1c1236');
   section(-1.95,-1.16,theme===1?'#ba564b':'#381b49');
   section(1.16,1.95,theme===1?'#ba564b':'#381b49');
   section(-1,1,(z%12+12)%12<6?asphalt:alt);
   for(let side of [-1,1]){
    if(w>26){
     for(let q=0;q<4;q++){
      let r=((z*71+q*19)*(z+q*13)&255)/281;
      section(side*r,side*(r+.012),q%2?'#e782aa19':'#13071b27');
     }
    }
    section(side*.80,side*.95,'#11092d30');
    section(side*.97,side*1.04,z&4?(theme===2?'#ed3bd4':'#fb4966'):'#ffe3c3');
    section(side*.947,side*.963,'#ffb161');
    if((z%16+16)%16<7)section(side*.316,side*.342,'#ffe9c3');
    if(z%5===0)section(side*.58,side*.585,'#fff2d526');
    if(z%4===0) section(side*1.04,side*1.11,'#eb79ad');
   }
   let pad=rows[i+4];
   if(pad){
    section(pad-.22,pad+.22,'#1579bc');
    section(pad-.20,pad+.20,'#124086');
    section(pad-.22,pad-.19,'#6fffff');
    section(pad+.19,pad+.22,'#6fffff');
    if(z%4===0){
     poly('#7fffff',x+pad*w,y,a+(pad-.18)*v,b,a+(pad+.18)*v,b);
    }
   }
   if((z%s[Race.length]+s[Race.length])%s[Race.length]<3){
    for(let n=0;n<16;n++)section((n-8)*.119,(n-7)*.119,(n+z)%2?'#fff9e6':'#231439');
   }
   last=y;
  }
  // Fade the far ribbon into atmospheric haze.
  if(last>0)rect(0,H*.39,W,H*.115,gradient(H*.39,H*.505,'#ff82a000',theme===1?'#ffcd926b':'#b96dc248','#da6ad500'));
 }
 function scenery(s,center,t){
  let origin=floor(s[Race.distance]);
  for(let d=354;d>=-3;d--){
   let i=(d+4)*5,x=center+H*rows[i],y=H*rows[i+1],w=H*rows[i+2],z=origin+d;
   if(y>H*1.5)continue;
   let b=H*rows[i-4],a=center+H*rows[i-5],v=H*rows[i-3];
   for(let side of [-1,1]){
    let pos=x+w*1.15*side,next=a+v*1.15*side;
    if((pos<-w*1.7||pos>W+w*1.7)&&d>1)continue;
    let k=z+(side===1?0:12);
    if(k%24===0 && (theme===0 || k%120!==24)){
     let tree=theme===0?props.tree[side>0?0:1]:theme===1?props.rock:props.tower;
     let size=.87+.18*sin(k*7.7);
     sprite(tree,x+side*w*(theme===0?1.58:1.94),y,w*(theme===0?1.32:1.55)*size);
    }
    if(z%40===0&&theme!==1){
     c.save();c.translate(pos,y);c.scale(side,1);sprite(props.lamp,-w*.082,0,w*.35);c.restore();
    }
    if(z%3===0)rect(pos-w*.025,y-w*.15,w*.05,w*.15,'#20122f');
    function rail(h,l,col){poly(col,pos,y-w*h,next,b-v*h,next,b-v*l+1,pos,y-w*l+1)}
    rail(.152,.078,'#170f32');rail(.154,.136,theme===2?'#68efff':'#ffb780');rail(.124,.107,z%4===0?'#fff5b1':'#a44a8c');
    if(z%5===0)rect(pos-w*.026,y-w*.178,w*.052,w*.034,'#ff3351');
    // Reflective chevrons face the upcoming turn.
    let j=i+20;
    if(z%12===0&&d>4){
     // Recover signed curvature from the lateral world-space offsets.
     let bend=rows[j]/rows[j+2]-2*rows[i]/rows[i+2]+rows[i-20]/rows[i-18];
     if(side*bend<-.004)sprite(props.signs[side<0?1:0],pos,y,w*.395);
    }
   }
   if(z%s[Race.length]===0&&z>0)sprite(props.arch,x,y,w*2.35);
   for(let n=Race.cars;n<Race.charge;n+=4){
    const gap=s[n]-s[Race.distance];
    if(floor(s[n])!==z||gap<-3)continue;
    let f=s[n]-z;
    let xx=x+f*(center+H*rows[i+5]-x),ww=w+f*(H*rows[i+7]-w),yy=y+f*(H*rows[i+6]-y);
    xx+=s[n+1]*ww;
    rect(xx-.232*ww,yy-.05*ww,.464*ww,.058*ww,'#100923c9');
    sprite(cars[s[n+3]],xx,yy,.445*ww);
   }
  }
 }
 function player(s,center,t,focal){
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
  rect(x-w*.48,y-w*.064,w*.96,w*.08,'#0f0924aa');
  if(s[Race.off]||s[Race.drift]||s[Race.hit]>.1||s[Race.brake]&&s[Race.speed]>15){
   for(let j=0;j<24;j++){
    let p=(j*.139+t*2.8)%1;
    let dx=(j%2?1:-1)*(.33+p*(.08+j%5*.03));
    rect(x+w*(dx-p*steer*.21),y+w*p*(j%3-.6)*.17,w*.10*p,w*.08*p,s[Race.off]?'#ffaf7577':'#eadbff5e');
   }
  }
  c.save();c.translate(x,y);c.rotate(steer*.028);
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
 function standings(s){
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
 function draw(s,t){
  const dt=max(0,t-previousTime);
  previousTime=t;
  zoom+=(s[Race.boost]-zoom)*(1-Math.exp(-dt*8));
  const focal=.84-zoom*.064;
  const ptr=Engine.project(focal);
  if(!rows||rows.byteOffset!==ptr)rows=new Float32Array(Engine.memory.buffer,ptr,365*5);
  let center=W*.5+(rand()-.5)*s[Race.hit]*H*.054;
  let offset=(center-(s[Race.heading]*240+78)*H/432)%(1536*H/432);
  for(let x=offset-1536;x<W;x+=1536)c.drawImage(scene,round(x),0);
  road(s,center);scenery(s,center,t);player(s,center,t,focal);standings(s);
  if(s[Race.hit]>.5)rect(0,0,W,H,'#ff42341c');
 }
 return {load,draw,resize}
})();
