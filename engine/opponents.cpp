#include "race.h"

void moveOpponents(float dz){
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
  resolveContact(car,previous,gap);
  if(gap>0)place++;
 }
 s.place=place;
}
