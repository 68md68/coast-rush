#include "race.h"

// Find the next limiting bend using braking distance, not just a fixed lookahead.
static void coDriver(int z){
 s.grade=road[z].grade*tuning.elevation;
 s.rampAhead=0;
 s.advice=s.warning=s.braking=0;
 float lowest=1e6f;
 for(int d=0;d<=156;d+=4){
  auto &sample=road[wrap(z+d)];
  float c=absf(sample.curve)*tuning.bends;
  if(c<.8f)continue;
  float squared=5540.f*vehicle.grip*tuning.grip/c;
  // Allow for a short reaction time before full braking.
  float envelope=squared+(tuning.brake*2-6)*clamp(d-s.speed*.16f,0,156);
  if(envelope<lowest){
   lowest=envelope;
   s.warning=sample.curve*tuning.bends;
   s.advice=__builtin_sqrtf(squared);
  }
 }
 for(int d=1;d<=116;d++)if(launchAt(z+d)){s.rampAhead=d;break;}
 s.braking=s.speed*s.speed>lowest*1.12f+50;
}
float movePlayer(int keys,int z){
 s.curve=road[z].curve*tuning.bends;
 coDriver(z);
 bool airborne=s.height>0;
 float target=float(!!(keys&2)-!!(keys&1));
 s.brake=!!(keys&8);
 s.steer=approach(s.steer,target,dt*(target?7.5f:10.f));

 if(!(keys&16))locked=false;
 s.boost=(keys&16)&&!locked&&!s.brake&&s.nitro>0&&!s.off&&!airborne;
 if(s.boost){
  s.nitro=clamp(s.nitro-dt*.242f/(vehicle.tank*tuning.tank),0,1);
  if(!s.nitro)locked=true;
  refill=1.35f;
 }else if(refill>0)refill-=dt;
 else if(!s.off&&s.speed>22)s.nitro=clamp(s.nitro+dt*.036f,0,1);

 float accel=s.brake?-tuning.brake:s.boost?19.f+13.f*clamp((s.speed-17)/50,0,1):(keys&4)?(19.f-.17f*s.speed):-8.f;
 if(accel>0)accel*=s.boost?tuning.boost:tuning.acceleration;
 if(!s.boost && s.speed>vehicle.topSpeed*tuning.speed)accel=s.brake?-tuning.brake:-15;
 if(s.off)accel=s.speed>32?-41:(s.brake?-23:((keys&4)?6:-6));
 // Excess corner load washes the front tires out and scrubs speed.
 float load=s.curve*s.speed*s.speed/(5540*vehicle.grip*tuning.grip);
 s.slide=approach(s.slide,0,dt*1.01f);
 if(absf(load)>1.30f && !s.brake && s.slide<=0)s.slide=1;
 if(s.slide>.06f)accel=clamp(accel,-12,0)-s.slide*67.f;
 accel-=s.grade*13.f*tuning.slopes;
 if(airborne)accel=-1.4f;
 s.speed=clamp(s.speed+accel*dt,0,vehicle.topSpeed*tuning.speed+24);
 float grip=clamp(s.speed*.08f,0,1)*(1.56f+.38f*s.speed/72.f);
 float push=load*1.39f;
 s.drift=absf(push)>.83f && s.steer*push>.35f;
 s.x+=(s.steer*grip*tuning.steering*(airborne?.24f:1.f-.26f*s.slide)-push)*dt;
 s.x=clamp(s.x,-1.09f,1.09f);
 s.off=absf(s.x)>1;
 s.charge=approach(s.charge,0,dt);
 if(!airborne && road[z].pad && absf(s.x-road[z].pad)<.25f && s.distance-lastPad>30){
  s.nitro=clamp(s.nitro+.24f,0,1);
  if(!s.brake)s.speed=clamp(s.speed+9,0,vehicle.topSpeed*tuning.speed+24);
  s.pads++;
  s.charge=.65f;lastPad=int(s.distance);
 }
 float dz=s.speed*dt;
 s.distance+=dz;
 s.heading+=s.curve*.0048f*dz;
 s.hit=approach(s.hit,0,dt*3);
 cool-=dt;
 return dz;
}
