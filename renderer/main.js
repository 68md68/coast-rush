const Renderer=(()=>{
 const {sin,cos,abs,min,max,round,floor,PI}=Math;
 const {canvas,screen,rand,rect}=Pixels;
 const view={H:432};
 let scene,zoom=0,previousTime=0;
 function load(track){
  Pixels.reseed(185);
  zoom=previousTime=0;
  view.theme=Tracks[track].theme;
  scene=Scenery.backdrop(view.theme);
  view.props=Scenery.makeProps(view.theme);
  view.cars=CarArt.create();
  resize();
 }
 function resize(){
  canvas.height=view.H;
  canvas.width=view.W=round(view.H*innerWidth/innerHeight);
  screen.imageSmoothingEnabled=false;
 }
 function draw(s,t){
  const {W,H}=view;
  const dt=max(0,t-previousTime);
  previousTime=t;
  zoom+=(s[Race.boost]-zoom)*(1-Math.exp(-dt*8));
  const focal=.84-zoom*.064;
  const ptr=Engine.project(focal);
  if(!view.rows||view.rows.byteOffset!==ptr)view.rows=new Float32Array(Engine.memory.buffer,ptr,365*5);
  let center=W*.5+(rand()-.5)*s[Race.hit]*H*.054;
  let offset=(center-(s[Race.heading]*240+78)*H/432)%(1536*H/432);
  for(let x=offset-1536;x<W;x+=1536)screen.drawImage(scene,round(x),0);
  Road.draw(s,center,view);
  Scenery.draw(s,center,t,view);
  Effects.player(s,center,t,focal,view);
  Effects.standings(s,W);
  if(s[Race.hit]>.5)rect(0,0,W,H,'#ff42341c');
 }
 return {load,draw,resize};
})();
