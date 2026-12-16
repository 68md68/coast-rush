#include "race.h"

float movePlayer(int keys,int z){
 s.curve=road[z].curve;
 float ahead=road[wrap(z+78)].curve;
 s.warning=absf(ahead)>.62f && ahead*s.curve<.26f?ahead:0;
 float target=float(!!(keys&2)-!!(keys&1));
 s.brake=!!(keys&8);
 s.steer=approach(s.steer,target,dt*(target?6.6f:9.f));
 if(!(keys&16))locked=false;
 s.boost=(keys&16)&&!locked&&!s.brake&&s.nitro>0&&!s.off;
 if(s.boost){
  s.nitro=clamp(s.nitro-dt*.242f/vehicle.tank,0,1);
  if(!s.nitro)locked=true;
  refill=1.35f;
 }else if(refill>0)refill-=dt;
 else if(!s.off&&s.speed>22)s.nitro=clamp(s.nitro+dt*.036f,0,1);
 float accel=s.brake?-31:s.boost?19.f+13.f*clamp((s.speed-17)/50,0,1):(keys&4)?(19.f-.17f*s.speed):-8.f;
 if(!s.boost && s.speed>vehicle.topSpeed)accel=s.brake?-34:-15;
 if(s.off)accel=s.speed>32?-34:(s.brake?-23:((keys&4)?6:-6));
 s.speed=clamp(s.speed+accel*dt,0,vehicle.topSpeed+24);
 float ratio=s.speed/72.f;
 float grip=clamp(s.speed*.08f,0,1)*(1.36f+.38f*ratio);
 float push=s.curve*ratio*ratio*1.12f/vehicle.grip;
 s.drift=absf(push)>.7f && s.steer*push>.35f;
 s.x+=(s.steer*grip-push)*dt;
 s.x=clamp(s.x,-1.09f,1.09f);
 s.off=absf(s.x)>1;
 s.charge=approach(s.charge,0,dt);
 if(road[z].pad && absf(s.x-road[z].pad)<.25f && s.distance-lastPad>30){
  s.nitro=clamp(s.nitro+.24f,0,1);
  if(!s.brake)s.speed=clamp(s.speed+9,0,vehicle.topSpeed+24);
  s.pads++;
  s.charge=.65f;lastPad=int(s.distance);
 }
 float dz=s.speed*dt;
 s.distance+=dz;
 s.heading+=s.curve*.0038f*dz;
 s.hit=approach(s.hit,0,dt*3);
 cool-=dt;
 return dz;
}
