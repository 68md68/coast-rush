const CarArt=(()=>{
 const {sin,cos,abs,min,max,round,floor,PI}=Math;
 const {bitmap,rect,poly,glow}=Pixels;
 // Layered rear bodywork. Shifting the cabin relative to the rear axle
 // gives each steering frame a different three-quarter silhouette.
 function car(paint,turn){
  return bitmap(164,78,c=>{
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
 function create(){return paints.map((p,i)=>i===7?[-1,-.5,0,.5,1].map(t=>car(p,t)):car(p,0))}
 return {create,paints};
})();
