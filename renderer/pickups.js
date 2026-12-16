const Pickups=(()=>{
 const {bitmap,rect,poly,sprite,glow}=Pixels;
 const icons=[null,
  bitmap(24,24,()=>{
   for(let [r,col] of [[12,'#632635'],[11,'#ff9b1d'],[10,'#fff37c'],[8,'#ca600d'],[7,'#ffbe23']]){
    for(let j=-r;j<r;j++){
     let x=Math.round(Math.sqrt(r*r-(j+.5)**2));
     rect(12-x,j+12,2*x,1,col);
    }
   }
   rect(10,6,5,12,'#d46c00');rect(9,6,4,11,'#fff89c');rect(4,4,4,2,'white');
  }),
  bitmap(24,24,()=>{
   rect(1,1,22,22,'#531f64');rect(2,2,20,20,'#ff68c2');rect(4,4,16,16,'#94286b');
   rect(6,6,4,11,'white');rect(14,6,4,11,'white');rect(8,15,8,4,'white');
   rect(6,6,4,4,'#63f3ff');rect(14,6,4,4,'#63f3ff');
  }),
  bitmap(24,24,()=>{
   poly('#113b43',0,4,12,0,24,4,22,16,12,24,2,16);
   poly('#62ffb5',2,5,12,2,22,5,20,15,12,21,4,15);
   poly('#128e85',5,7,12,5,19,7,17,14,12,18,7,14);
   poly('#defff4',12,5,19,7,17,14,12,18);
  })];
 function draw(s,items,z,x,y,w,t){
  if(z<=s[Race.distance]||z>s[Race.length]*2)return;
  const i=z%s[Race.length]*2,type=items[i];
  if(!type)return;
  const lane=items[i+1],gap=z-s[Race.distance];
  let pull=type===1&&s[Race.magnet]>0?Math.max(0,1-gap/48):0;
  let xx=x+w*(lane+(s[Race.x]-lane)*pull);
  const size=Math.max(2,w*(type===1?.147:.2));
  let bottom=y-w*(.058+.022*Math.sin(t*5+z));
  rect(xx-size*.48,y,size,.03*w,'#100923aa');
  if(w>16)glow(xx,bottom-size*.5,size,type===1?'#ffc5317e':type===2?'#ff3bac8f':'#13ffbc8f');
  sprite(icons[type],xx,bottom,type===1?size*(.35+.65*Math.abs(Math.cos(t*3+z*.02))):size,size);
 }
 return {draw,icons};
})();
