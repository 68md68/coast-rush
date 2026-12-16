const Renderer=(()=>{
 const {sin,cos,abs,min,max,round,floor,PI}=Math;
 const {canvas,screen,rand,rect}=Pixels;
 const view={H:432,clip:new Float32Array(365)};
 let scene,zoom=0,previousTime=0;
 function load(track,driver){
  Pixels.reseed(185);
  zoom=previousTime=0;
  view.theme=Tracks[track].theme;
  view.items=Race.items();
  view.ramps=Race.ramps();
  scene=Scenery.backdrop(view.theme);
  view.props=Scenery.makeProps(view.theme);
  view.cars=CarArt.create(driver);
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
  const pitch=round(s[Race.grade]*.7*focal*H);
  for(let x=offset-1536;x<W;x+=1536){
   if(pitch>0){
    screen.save();
    screen.scale(1,-1);
    screen.drawImage(scene,0,0,1536,pitch,round(x),-pitch,1536,pitch);
    screen.restore();
   }
   if(pitch<0)screen.drawImage(scene,0,H+pitch,1536,-pitch,round(x),H+pitch,1536,-pitch);
   screen.drawImage(scene,round(x),pitch);
  }
  // The nearest crest obscures lower road surfaces, cars and scenery behind it.
  let crest=H+1;
  for(let i=0;i<view.clip.length;i++){
   view.clip[i]=crest;
   crest=min(crest,round(view.rows[i*5+1]*H));
  }
  Road.draw(s,center,view);
  Scenery.draw(s,center,t,view);
  Biomes.weather(view.theme,t,W,H);
  Effects.player(s,center,t,focal,view);
  Effects.standings(s,W);
  if(s[Race.hit]>.5)rect(0,0,W,H,'#ff42341c');
 }
 // Draw a small preview for each course without resetting the active simulation.
 const postcards=new Map();
 function preview(theme){
  if(postcards.has(theme))return postcards.get(theme);
  const sky=Scenery.backdrop(theme);
  const props=Scenery.makeProps(theme);
  const image=Pixels.bitmap(284,68,c=>{
   c.drawImage(sky,0,48,580,164,0,0,284,68);
   const prop=props.extra||[props.tree[0],props.rock,props.tower][theme];
   for(const [x,w] of [[12,54],[46,27],[243,33],[275,58]])Pixels.sprite(prop,x,68,w);
  });
  postcards.set(theme,image);
  return image;
 }
 return {load,draw,resize,preview};
})();
