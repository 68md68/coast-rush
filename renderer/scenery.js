const Scenery=(()=>{
 const {sin,cos,abs,min,max,round,floor,PI}=Math;
 const {bitmap,rect,poly,glow,gradient,sprite,rand}=Pixels;
 function backdrop(theme){
  if(theme>=3)return Biomes.panorama(theme);
  const night=theme===2,day=theme===1;
  return bitmap(1536,432,c=>{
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
 function palm(flip,theme){
  return bitmap(144,184,c=>{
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
 function makeProps(theme){
  let tree=[palm(0,theme),palm(1,theme)];
  let signs=[-1,1].map(side=>bitmap(52,56,c=>{
   rect(22,25,6,31,'#1c1533');rect(0,0,52,30,'#1b1330');rect(2,2,48,26,'#ffdc50');
   rect(4,4,44,22,'#251637');
   if(side<0){c.translate(52,0);c.scale(-1,1)}
   for(let x=8;x<39;x+=16)for(let y=6;y<24;y++)rect(x+9-abs(y-15),y,8,1,'#ffdb3d');
  }));
  let lamp=bitmap(72,156,c=>{
   rect(48,22,6,134,'#180f36');rect(49,22,1,134,'#d2609a');
   poly('#200e37',48,22,28,5,34,5,54,22);
   rect(2,3,34,6,'#200e37');rect(3,8,29,3,'#ffdbb0');glow(14,9,24,'#ff867693');
  });
  let tower=bitmap(100,190,c=>{
   rect(0,0,100,190,'#140c2e');rect(3,2,94,186,'#442454');rect(7,6,86,184,'#211334');
   for(let y=9;y<190;y+=9)for(let x=10;x<90;x+=9)rect(x,y,6,5,rand()<.4?'#461f5d':rand()<.5?'#67c7eb':'#ef499d');
   rect(3,2,3,190,'#ff51c9');rect(94,2,3,190,'#51eeef');
  });
  let rock=bitmap(132,180,c=>{
   poly('#622442',0,180,8,64,32,55,40,9,78,4,100,30,125,36,132,180);
   poly('#be5051',4,127,8,64,32,55,40,9,78,4,66,100,56,70,37,93,30,125);
   poly('#f3965e',13,102,17,68,33,57,44,11,69,6,48,17,36,66);
   for(let i=0;i<14;i++)rect(40,40+rand()*130,rand()*52,2,'#963441');
  });
  let arch=bitmap(354,115,c=>{
   for(let x of [2,337]){
    rect(x,0,15,115,'#110e2a');rect(x+3,0,3,115,'#ec4597');rect(x+10,0,2,115,'#7cf7ff');
   }
   rect(0,0,354,39,'#17102c');rect(0,1,354,2,'#ff5081');rect(0,35,354,2,'#ffca65');
   for(let y=0;y<4;y++)for(let x=0;x<10;x++)if((x+y)%2){
    rect(8+x*7,5+y*7,7,7,'white');rect(276+x*7,5+y*7,7,7,'white')
   }
   c.textAlign='center';c.font='20px Arcade,monospace';c.fillStyle='#ffdc5d';c.fillText('COAST RUSH',177,27);
  });
  const ramp=bitmap(68,86,c=>{
   rect(28,38,10,48,'#150c2c');rect(31,38,3,44,'#76476e');
   rect(0,0,68,43,'#160d2b');rect(3,3,62,37,'#ffb229');rect(6,6,56,31,'#4e1834');
   poly('#ffda47',12,24,34,10,56,24,56,32,34,19,12,32);
  });
  const pennants=['#ff496e','#65f7ff','#ffd64e'].map(tint=>bitmap(30,100,()=>{
   rect(2,0,4,100,'#23122c');rect(2,0,1,100,'#fff2c2');
   poly(tint,6,0,29,9,29,66,6,76);
   for(let y=14;y<54;y+=13)poly('#281139',9,y,25,y+8,25,y+14,9,y+6);
  }));
  return {tree,signs,lamp,tower,rock,arch,ramp,pennants,extra:theme>=3?Biomes.prop(theme):null};
 }
 function scenery(s,center,t,view){
  const {rows,H,W,theme,props,cars}=view,c=Pixels.screen;
  let origin=floor(s[Race.distance]);
  for(let d=354;d>=-3;d--){
   let i=(d+4)*5,x=center+H*rows[i],y=H*rows[i+1],w=H*rows[i+2],z=origin+d;
   if(y>H*1.5)continue;
   let b=H*rows[i-4],a=center+H*rows[i-5],v=H*rows[i-3];
   const crest=view.clip[d+4];
   if(y-w*3>crest)continue;
   const hidden=y>crest+.5;
   if(hidden){c.save();c.beginPath();c.rect(0,0,W,crest);c.clip()}
   const lip=view.ramps[(z+s[Race.length])%s[Race.length]];
   for(let side of [-1,1]){
    let pos=x+w*1.15*side,next=a+v*1.15*side;
    if((pos<-w*1.7||pos>W+w*1.7)&&d>1)continue;
    let k=z+(side===1?0:12);
    if(k%24===0 && (theme===0 || k%120!==24)){
     let tree=props.extra || (theme===0?props.tree[side>0?0:1]:theme===1?props.rock:props.tower);
     let size=.87+.18*sin(k*7.7);
     sprite(tree,x+side*w*(theme===0?1.58:theme===5?1.63:1.94),y,w*(theme===0?1.32:theme===3?1:1.55)*size);
    }
    if(z%40===0&&[0,2,5].includes(theme)){
     c.save();c.translate(pos,y);c.scale(side,1);sprite(props.lamp,-w*.082,0,w*.35);c.restore();
    }
    if(z%3===0)rect(pos-w*.025,y-w*.15,w*.05,w*.15,'#20122f');
    function rail(h,l,col){poly(col,pos,y-w*h,next,b-v*h,next,b-v*l+1,pos,y-w*l+1)}
    rail(.152,.078,'#170f32');rail(.154,.136,theme===2?'#68efff':'#ffb780');rail(.124,.107,z%4===0?'#fff5b1':'#a44a8c');
    if(z%5===0)rect(pos-w*.026,y-w*.178,w*.052,w*.034,'#ff3351');
    if(lip===-42||lip===-20||lip===0)sprite(props.ramp,pos,y,w*.39);
    if((z%310+310)%310<42 && z%10===0 && lip===-1000){
     const banner=props.pennants[abs(z/10)%3];
     sprite(banner,x+side*w*1.29,y,w*.29);
    }
    // Reflective chevrons face the upcoming turn.
    let j=i+20;
    if(z%12===0&&d>4){
     // Recover signed curvature from the lateral world-space offsets.
     let bend=rows[j]/rows[j+2]-2*rows[i]/rows[i+2]+rows[i-20]/rows[i-18];
     if(side*bend<-.004)sprite(props.signs[side<0?1:0],pos,y,w*.395);
    }
   }
   Pickups.draw(s,view.items,z,x,y,w,t);
   if(z%s[Race.length]===0&&z>0)sprite(props.arch,x,y,w*2.35);
   for(let n=Race.cars;n<Race.charge;n+=4){
    const gap=s[n]-s[Race.distance];
    if(floor(s[n])!==z||gap<-3)continue;
    let f=s[n]-z;
    let xx=x+f*(center+H*rows[i+5]-x),ww=w+f*(H*rows[i+7]-w),yy=y+f*(H*rows[i+6]-y);
    xx+=s[n+1]*ww;
    const height=s[Race.rivalHeight+s[n+3]];
    rect(xx-.232*ww,yy-.05*ww,.464*ww,.058*ww,'#100923c9');
    sprite(cars[s[n+3]],xx,yy-height*ww/7.6,.445*ww);
   }
   if(hidden)c.restore();
  }
 }
 return {backdrop,makeProps,draw:scenery};
})();
