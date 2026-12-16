// Low-resolution pixel renderer. Scenery and vehicle paint are cached at load.
const Pixels=(()=>{
 const canvas=document.getElementById('world'), screen=canvas.getContext('2d',{alpha:false});
 const {sin,cos,abs,min,max,round,floor,PI}=Math;
 let c=screen,seed=1;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function bitmap(w,h,draw){
  const before=c,b=document.createElement('canvas');b.width=w;b.height=h;
  c=b.getContext('2d');c.imageSmoothingEnabled=false;draw(c);c=before;return b;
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
 return {canvas,screen,bitmap,rect,poly,glow,gradient,sprite,rand,reseed(value){seed=value}};
})();
