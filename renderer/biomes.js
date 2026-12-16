// Alternate environments. Panoramas and roadside sprites render once per start.
const Biomes=(()=>{
 const {bitmap,rect,poly,gradient,glow,rand}=Pixels;
 const {abs,sin,cos,round}=Math;
 const themes={
  3:{sky:['#091744','#21609d','#5adde3','#e5fcff'],hills:['#8388c6','#516db8','#244784'],
     ground:['#d9faff','#b5deff'],shoulder:'#749bd8',pavement:['#384575','#374273'],edge:'#4cdbfa'},
  4:{sky:['#8553c4','#f084bc','#ffc6b3','#ffefb0'],hills:['#df80a3','#a6538e','#633879'],
     ground:['#a64473','#a94778'],shoulder:'#571e56',pavement:['#422453','#452758'],edge:'#fd67a1'},
  5:{sky:['#090e27','#24285b','#744391','#e48eae'],hills:['#56447a','#363567','#201f47'],
     ground:null,shoulder:'#242349',pavement:['#212343','#282948'],edge:'#00cddf'}
 };
 function panorama(theme){
  const style=themes[theme],ice=theme===3,bloom=theme===4;
  return bitmap(1536,432,()=>{
   rect(0,0,1536,432,gradient(0,182,...style.sky));
   if(ice){
    for(let i=0;i<640;i++)rect(rand()*1536,rand()*115,1,1,'#cfffff');
    for(let x=0;x<1536;x+=2){
     const y=70+24*sin(x*Math.PI/128)+12*sin(x*Math.PI/64);
     rect(x,y-48,2,55,gradient(y-48,y+7,'#77ffc500','#5cffbb66','#abfcff00'));
    }
   }
   for(let x=197;x<1536;x+=768){
    let r=bloom?45:24;
    glow(x,86,r*2.35,bloom?'#ffe89bcd':'#9ce7ffa6');
    for(let y=-r;y<=r;y++){
     const w=Math.sqrt(r*r-y*y);rect(x-w,86+y,2*w,1,bloom?'#fff5b4':'#dcffff');
    }
   }
   for(let i=0;i<82;i++){
    const x=rand()*1536,y=rand()*118;
    for(let k=0;k<8;k++)rect(x+rand()*86,y+rand()*11,rand()*55,2+rand()*8,ice?'#c5edff16':bloom?'#ffeccc42':'#1513386c');
   }
   for(let l=0;l<3;l++){
    for(let x=0;x<1536;x+=2){
     let angle=x*2*Math.PI/1536;
     let peak=abs(sin(angle*3+l*1.3))+.29*sin(angle*8+l)+.085*cos(angle*42);
     let y=round((ice?77:111)+l*20+peak*(ice?43:23)+rand()*3);
     rect(x,y,2,195-y,style.hills[l]);
     if(ice&&l<2&&peak<.85)rect(x,y,2,6+12*abs(cos(x*.06))+rand()*6,l?'#a7c7f7':'#effaff');
    }
   }
   if(bloom){
    for(let x=10;x<1536;x+=224){
     let h=40+rand()*24;
     rect(x-1,177-h,3,h,'#321a4e');
     for(let i=0;i<4;i++){
      let w=12+i*4,y=190-h+i*10;
      rect(x-w*.5,y,w,11,'#3c194d');rect(x-w*.39,y+4,w*.78,3,'#ffb76d');
      poly('#321744',x-w,y,x,y-10,x+w,y,x+w-5,y+3,x-w+5,y+3);
     }
    }
   }
   rect(0,180,1536,252,gradient(180,300,ice?'#9ccffe':bloom?'#e684a7':'#73487c',ice?'#2d6c9a':'#171b3b'));
   for(let n=0;n<3400;n++)rect(rand()*1536,180+rand()**2*240,rand()*24,1,'#dbcaff38');
  });
 }
 function prop(theme){
  return bitmap(128,176,()=>{
   if(theme===3){
    rect(59,130,10,46,'#232040');
    for(let j=0;j<5;j++){
     let w=29+j*8,y=54+j*25;
     poly('#143563',64,y-54,64-w,y,64+w,y);
     poly('#257096',64,y-54,64-w,y,58,y);
     for(let x=-w;x<=w;x+=2){
      let h=abs(x/w)*53;
      rect(64+x,y-54+h,2,Math.min(54-h,8+rand()*12),x>0?'#99cbf9':'#efffff');
     }
    }
   }else if(theme===4){
    poly('#451b43',56,176,60,106,20,45,66,85,99,57,76,103,71,176);
    rect(57,148,3,28,'#a34660');
    for(let i=0;i<45;i++){
     let x=17+rand()*93,y=33+rand()*54-18*sin(x/128*Math.PI);
     for(let n=0;n<13;n++)rect(x-18+rand()*25,y+rand()*24,12,10,['#9b2864','#ef5699','#ff82aa','#ffbed4'][round(n/4)]);
    }
   }else{
    rect(0,0,48,176,'#14112e');rect(4,4,36,172,'#543677');
    for(let j=10;j<165;j+=38){
     rect(7,j,31,32,'#140c2e');
     poly('#38245a',7,j,13,j,38,j+28,38,j+32,32,j+32,7,j+4);
     rect(6,j-2,33,2,'#ef5f91');
    }
    rect(42,0,4,176,'#ff5a9c');rect(3,0,2,176,'#52d4ff');
    for(let x=48;x<128;x++)rect(x,5+2.13*(x-48),2,3,'#8086ca');
   }
  });
 }
 function weather(theme,t,W,H){
  if(theme<3)return;
  for(let i=0;i<100;i++){
   let x=((i*131+t*(theme===5?-96:28)+12*sin(i+t*2))%W+W)%W;
   let y=((i*43+t*(theme===5?480:40+i%37))%H+H)%H;
   if(theme===5)poly('#9aceff77',x,y,x+1,y,x-2,y+11);
   else rect(x,y,theme===3?2:4,2,theme===3?'#efffffbb':'#ffb7d2cb');
  }
  if(theme===5&&t>0&&t%11<.15)rect(0,0,W,H,'#aecfff26');
 }
 return {themes,prop,panorama,weather};
})();
