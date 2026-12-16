#include "race.h"

// Each driver has a straight-line pace and a cornering/braking envelope.
// Their target times do not depend on the player's lead.
static float targetSpeed(int z,int i){
 float skill=i/6.f;
 float top=58+18*skill+2.3f*track+pace*10;
 float corner=.78f+.169f*skill+.002f*track+.238f*pace;
 float acceleration=20+8*skill;
 float limit=top*top;
 if(i>=3 && absf(road[z].curve)*tuning.bends<.34f)limit=(top+9)*(top+9);
 for(int j=0;j<=138;j+=6){
  const float curve=absf(road[wrap(z+j)].curve)*tuning.bends;
  if(curve<.58f)continue;
  float allowed=5540*corner*corner/curve + 2*acceleration*j;
  if(allowed<limit)limit=allowed;
 }
 return __builtin_sqrtf(limit)*tuning.rivals;
}
void moveOpponents(float dz){
 int place=1;
 for(int i=0;i<grid;i++){
  Car& car=s.cars[i];
  int before=int(car.distance);
  int z=wrap(before);
  float previous=car.distance-s.distance+dz;
  float curve=road[wrap(z+32)].curve*tuning.bends;
  float ideal=targetSpeed(z,i);
  float lane=clamp(((i*3)%7-3)*.153f+.25f*curve,-.74f,.74f);
  if(car.distance<110)lane=car.x;
  if(previous<0 && previous>-24 && absf(lane-s.x)<.45f)
   lane=clamp(s.x+(s.x>0?-.54f:.54f),-.84f,.84f);
  for(auto &other:s.cars){
   float gap=other.distance-car.distance;
   if(gap>0&&gap<17&&absf(other.x-lane)<.39f){
    lane=other.x+(other.x>0?-.5f:.5f);
    if(gap<6 && absf(other.x-car.x)<.36f && ideal>other.speed)ideal=other.speed;
   }
  }
  if(!s.rivalHeight[i]){
   float throttle=car.speed<40?14+i*.95f:9+i*1.25f;
   car.speed=approach(car.speed,ideal,dt*(car.speed>ideal?32:throttle-road[z].grade*13*tuning.elevation));
   car.x=approach(car.x,lane,dt*.57f);
  }
  car.distance+=car.speed*dt;
  jumpRival(i,before);
  float gap=car.distance-s.distance;
  if(absf(s.height-s.rivalHeight[i])<1.25f)resolveContact(car,previous,gap);
  if(gap>0)place++;
 }
 s.place=place;
}
