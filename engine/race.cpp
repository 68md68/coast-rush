// Fixed 120 Hz simulation. All distances in metres, except lateral positions
// which are expressed in road half-widths. The browser reads the buffers in place.
namespace {
constexpr int grid=7, limit=4096, nearZ=-4, farZ=360;
constexpr float dt=1.f/120, halfWidth=7.6f;
float clamp(float x,float a,float b){return x<a?a:x>b?b:x;}
float absf(float x){return x<0?-x:x;}
float approach(float x,float target,float step){return x+clamp(target-x,-step,step);}
struct Course { int length; float curve, grade; };
// Each sector smoothly blends towards its target curvature and incline.
constexpr Course bay[]={
 {180,0,0},{220,.68f,.033f},{150,0,0},{245,-.82f,-.044f},{100,0,0},
 {180,.72f,.06f},{190,-.65f,-.052f},{170,0,0},{250,.91f,.02f},
 {140,0,-.03f},{210,-.8f,0},{190,0,0},{0,0,0}};
constexpr Course ridge[]={
 {135,0,.03f},{150,-.87f,.095f},{180,.95f,-.05f},{140,0,-.1f},
 {230,-1.02f,.025f},{170,.45f,.085f},{110,0,0},{260,.97f,-.09f},
 {195,-.98f,-.02f},{130,0,.07f},{145,-.8f,.06f},{150,.96f,-.08f},
 {200,0,-.02f},{210,.95f,0},{170,-.7f,0},{120,0,0},{0,0,0}};
constexpr Course neon[]={
 {115,0,0},{235,1.08f,.022f},{125,-.86f,-.02f},{110,.7f,0},
 {180,-1.15f,-.025f},{140,0,0},{260,.98f,.055f},{120,0,-.04f},
 {220,-1.08f,0},{155,1.13f,.01f},{120,-.76f,0},{115,0,0},
 {185,.96f,.03f},{185,-1.22f,-.05f},{240,0,0},{150,-.8f,.04f},
 {180,1.05f,-.04f},{150,0,0},{0,0,0}};
template<int N> constexpr bool fits(const Course (&track)[N]){
 int total=0;
 for(auto sector:track)total+=sector.length;
 return total>0 && total<=limit && track[N-1].length==0;
}
static_assert(fits(bay) && fits(ridge) && fits(neon), "Invalid course length");
struct Sample{float curve,grade,pad;};
Sample road[limit];
int length,track;
int wrap(int z){return (z%length+length)%length;}
struct Car{float distance,x,speed,id;};
struct State{
 float distance,x,speed,steer,nitro,boost,off,hit,clock,place,lap,done,
       length,heading,curve,brake,warning,lapTime,bestLap,drift;
 Car cars[grid];
 float charge;
} s;
struct Row{float x,y,w,z,pad;};
static_assert(sizeof(State)==49*sizeof(float) && sizeof(Row)==5*sizeof(float),
              "Update the browser's shared memory views when changing these buffers");
Row rows[farZ-nearZ+1];
float cool,lapStart,refill;
bool locked;
int ticks,lastPad;
}
extern "C" {
State* reset(int circuit){
 track=circuit<0||circuit>2?0:circuit;
 const Course* sectors=track==0?bay:track==1?ridge:neon;
 length=0;
 float angle=0,grade=0;
 for(auto a=sectors;a->length;++a){
  for(int j=0;j<a->length;j++){
   float blend=clamp(float(j)/70.f,0,1);
   blend=blend*blend*(3-2*blend);
   road[length++]={angle+(a->curve-angle)*blend,grade+(a->grade-grade)*blend,0};
  }
  angle=a->curve;grade=a->grade;
 }
 // Pads sit on alternating sides of the road, clear of the finish line.
 for(int p=285,n=0;p<length-80;p+=365,n++)
  for(int j=p;j<p+12;j++)road[j].pad=(n+track)%2?.57f:-.57f;
 s={};cool=lapStart=refill=0;locked=false;ticks=0;lastPad=-100;
 s.length=length;s.lap=1;s.nitro=1;s.place=grid+1;
 for(int i=0;i<grid;i++)
  s.cars[i]={12.f+9*i,(i%2?.46f:-.46f),0,float(i)};
 return &s;
}
// Bitmask: left, right, throttle, brake, nitro.
void step(int keys){
 if(s.done)return;
 s.clock=++ticks*dt;
 int z=wrap(int(s.distance));
 s.curve=road[z].curve;
 float ahead=road[wrap(z+78)].curve;
 s.warning=absf(ahead)>.62f && ahead*s.curve<.26f?ahead:0;
 float target=float(!!(keys&2)-!!(keys&1));
 s.brake=!!(keys&8);
 s.steer=approach(s.steer,target,dt*(target?6.6f:9.f));
 if(!(keys&16))locked=false;
 s.boost=(keys&16)&&!locked&&!s.brake&&s.nitro>0&&!s.off;
 if(s.boost){
  s.nitro=clamp(s.nitro-dt*.242f,0,1);
  if(!s.nitro)locked=true;
  refill=1.35f;
 }else if(refill>0)refill-=dt;
 else if(!s.off&&s.speed>22)s.nitro=clamp(s.nitro+dt*.036f,0,1);
 float accel=s.brake?-31:s.boost?19.f+13.f*clamp((s.speed-17)/50,0,1):(keys&4)?(19.f-.17f*s.speed):-8.f;
 if(!s.boost && s.speed>72)accel=s.brake?-34:-15;
 if(s.off)accel=s.speed>32?-34:(s.brake?-23:((keys&4)?6:-6));
 s.speed=clamp(s.speed+accel*dt,0,96);
 float ratio=s.speed/72.f;
 float grip=clamp(s.speed*.08f,0,1)*(1.36f+.38f*ratio);
 float push=s.curve*ratio*ratio*1.12f;
 s.drift=absf(push)>.7f && s.steer*push>.35f;
 s.x+=(s.steer*grip-push)*dt;
 s.x=clamp(s.x,-1.09f,1.09f);
 s.off=absf(s.x)>1;
 s.charge=approach(s.charge,0,dt);
 if(road[z].pad && absf(s.x-road[z].pad)<.25f && s.distance-lastPad>30){
  s.nitro=clamp(s.nitro+.24f,0,1);
  if(!s.brake)s.speed=clamp(s.speed+9,0,96);
  s.charge=.65f;lastPad=int(s.distance);
 }
 float dz=s.speed*dt;
 s.distance+=dz;
 s.heading+=s.curve*.0038f*dz;
 s.hit=approach(s.hit,0,dt*3);
 cool-=dt;
 int place=1;
 for(int i=0;i<grid;i++){
  Car& car=s.cars[i];
  float previous=car.distance-s.distance+dz;
  float curve=road[wrap(int(car.distance+26))].curve;
  float ideal=52.f+i*2.65f+track*5.25f-absf(curve)*(5.7f+track);
  if(i>=4 && car.distance<390)ideal+=10;
  // The leading drivers save their boost for straights and close gaps.
  if(i>=4 && car.distance>100 && absf(curve)<.6f)
   ideal+=clamp((s.distance-car.distance+15.f)*.17f,0,17.f);
  float lane=((i*3)%7-3)*.217f+.12f*curve;
  if(car.distance<155)lane=car.x;
  if(previous<0 && previous>-24 && absf(lane-s.x)<.45f)
   lane=clamp(s.x+(s.x>0?-.54f:.54f),-.84f,.84f);
  // Look ahead for slower traffic before changing lanes.
  for(int j=0;j<grid;j++){
   auto &other=s.cars[j];
   float gap=other.distance-car.distance;
   if(gap>0&&gap<14&&absf(other.x-lane)<.37f){
    lane=other.x+(other.x>0?-.47f:.47f);
    if(gap<6 && absf(other.x-car.x)<.36f)ideal=other.speed;
   }
  }
  car.speed=approach(car.speed,ideal,dt*(car.speed>ideal?12:14+i*1.35f));
  car.x=approach(car.x,lane,dt*.285f);
  car.distance+=car.speed*dt;
  float gap=car.distance-s.distance;
  if(absf(gap)<4.4f&&absf(car.x-s.x)<.36f&&cool<=0){
   float side=s.x<car.x?-1:1;
   if(gap>=0 && previous>=0 && s.speed>car.speed){
    s.speed*=s.boost?.91f:.75f;s.hit=1;cool=.68f;
    s.x=clamp(s.x+side*.115f,-1.09f,1.09f);
   }
   car.x=clamp(car.x-side*.32f,-.88f,.88f);
  }
  if(previous>=0&&gap<0 && cool<=0)s.nitro=clamp(s.nitro+.12f,0,1);
  if(gap>0)place++;
 }
 s.place=place;
 if(s.distance>=s.lap*length){
  s.lapTime=s.clock-lapStart;
  lapStart=s.clock;
  if(!s.bestLap||s.lapTime<s.bestLap)s.bestLap=s.lapTime;
  if(s.lap==2)s.done=1;
  else s.lap++;
 }
}
// Project a curved ribbon into screen space, using the local tangent as
// the camera basis. Screen coordinates are in units of viewport height.
Row* project(float focal){
 int origin=int(s.distance);
 float frac=s.distance-origin;
 float grade=road[wrap(origin)].grade;
 float x=0,dy=0,yaw=0;
 for(int d=nearZ;d<=farZ;d++){
  Sample a=road[wrap(origin+d)];
  if(d>0){
   yaw+=a.curve*.0038f;
   x+=yaw;
   dy+=a.grade-grade;
  }
  float k=focal/(10+d-frac);
  rows[d-nearZ]={k*(x-s.x*halfWidth*.8f),.425f+k*(5.2f-dy),k*halfWidth,float(origin+d),a.pad};
 }
 return rows;
}
}
