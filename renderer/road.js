const Road=(()=>{
 const {sin,cos,abs,min,max,round,floor,PI}=Math;
 const {rect,poly,gradient}=Pixels;
 function road(s,center,view){
  const {rows,H,W,theme}=view;
  let asphalt=theme===2?'#1f183d':'#37244f',alt=theme===2?'#201a42':'#3b2854';
  const style=Biomes.themes[theme];
  if(style)[asphalt,alt]=style.pavement;
  const shoulder=style?.shoulder??(theme===1?"#ba564b":"#381b49");
  let last=0;
  // Render back to front so a crest hides the road beyond it.
  for(let i=1820;i>=5;i-=5){
   let y=round(H*rows[i+1]),x=center+rows[i]*H,w=rows[i+2]*H;
   let b=round(H*rows[i-4]),a=center+rows[i-5]*H,v=rows[i-3]*H,z=rows[i+3];
   if(y>H||y>=b||y>=view.clip[i/5])continue;
   b=min(b,view.clip[i/5]);
   if(style?.ground)rect(0,y,W,b-y+1,style.ground[(z>>3)&1]);
   else if(theme===1 || (!style && z%560>335))rect(0,y,W,b-y+1,theme===1?(z&8?'#d16151':'#e07252'):(z&8?'#442059':'#49245b'));
   const section=(l,r,col)=>poly(col,x+w*l,y,x+w*r,y,a+v*r,b+1,a+v*l,b+1);
   section(-1.16,1.16,'#1c1236');
   section(-1.95,-1.16,shoulder);
   section(1.16,1.95,shoulder);
   section(-1,1,(z%12+12)%12<6?asphalt:alt);
   for(let side of [-1,1]){
    if(w>26){
     for(let q=0;q<4;q++){
      let r=((z*71+q*19)*(z+q*13)&255)/281;
      section(side*r,side*(r+.012),q%2?'#e782aa19':'#13071b27');
     }
    }
    section(side*.80,side*.95,'#11092d30');
    section(side*.97,side*1.04,z&4?(style?.edge??(theme===2?'#ed3bd4':'#fb4966')):'#ffe3c3');
    section(side*.947,side*.963,'#ffb161');
    if((z%16+16)%16<7)section(side*.316,side*.342,'#ffe9c3');
    if(z%5===0)section(side*.58,side*.585,'#fff2d526');
    if(z%4===0) section(side*1.04,side*1.11,'#eb79ad');
   }
   // Amber chevrons lead up the ramp. The striped green box is the landing lane.
   const lip=view.ramps[(z+s[Race.length])%s[Race.length]];
   if(lip>=-44 && lip<=0){
    section(-.94,.94,lip>-18?'#a23b38':'#59304a');
    for(let side of [-1,1]){
     section(side*.86,side*.95,lip&2?'#ff8b23':'#fff18b');
     const point=abs(lip%8)/8;
     section(side*point*.6,side*(point*.6+.22),'#ffd140');
    }
    if(lip===0)section(-.95,.95,'#fffbbb');
   }else if(lip>=18 && lip<164){
    section(-.34,.34,'#1ad9ae42');
    if(lip%8<5)for(let side of [-1,1])section(side*.316,side*.35,'#70ffcf');
    if(lip%24<2)section(-.31,.31,'#70ffcf');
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
  const horizon=view.clip[view.clip.length-1];
  if(last>0)rect(0,horizon-12,W,42,gradient(horizon-12,horizon+30,'#ff82a000',theme===1?'#ffcd926b':'#b96dc248','#da6ad500'));
 }
 return {draw:road};
})();
