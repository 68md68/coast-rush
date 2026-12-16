#include "race.h"

// Vertical motion relative to the constant-grade landing straight.
// Takeoff speed sets both flight time and horizontal range.
// Cap the range at 160 m so even extreme settings land before the next bend.
// Snapshot gravity at launch so a mid-jump edit only affects the next flight.
static float lift(float speed,float gravity){
 return clamp(speed*.093f*tuning.launch,0,clamp(gravity*80.f/speed,0,10.5f));
}
static float gravity,rivalGravity[grid];

void jump(int before){
 s.landing=approach(s.landing,0,dt*2);
 if(s.height>0){
  s.height+=s.vertical*dt-.5f*gravity*dt*dt;
  s.vertical-=gravity*dt;
  if(s.height<=0){
   s.height=s.vertical=0;
   bool clean=absf(s.x)<.34f;
   s.landing=clean?1:-1;
   if(clean){
    s.sticks++;
    s.nitro=clamp(s.nitro+.16f,0,1);
    s.speed=clamp(s.speed+6,0,vehicle.topSpeed*tuning.speed+24);
   }else if(absf(s.x)>.82f)s.speed*=.8f;
  }
 }
 for(int z=before+1;z<=int(s.distance);z++){
  if(launchAt(z) && s.speed>=36 && !s.off){
   gravity=tuning.gravity;
   s.vertical=lift(s.speed,gravity);
   s.height=.001f;
   s.jumps++;
  }
 }
}
void jumpRival(int i,int before){
 auto &car=s.cars[i];
 auto &h=s.rivalHeight[i];
 float &gravity=rivalGravity[i];
 for(int z=before+1;z<=int(car.distance);z++){
  if(launchAt(z)&&car.speed>=36){
   gravity=tuning.gravity;
   rivalLift[i]=lift(car.speed,gravity);
  }
 }
 if(rivalLift[i]>0||h>0){
  h+=rivalLift[i]*dt-.5f*gravity*dt*dt;
  rivalLift[i]-=gravity*dt;
  if(h<0)h=rivalLift[i]=0;
 }
}
