#include "race.h"

void resolveContact(Car& car,float previous,float gap){
  if(absf(gap)<4.4f&&absf(car.x-s.x)<.36f&&cool<=0){
   float side=s.x<car.x?-1:1;
   if(gap>=0 && previous>=0 && s.speed>car.speed){
    if(s.shield){
     s.shield=0;
     cool=1.5f;
    }else{
     s.speed*=1-(s.boost?.09f:.25f)*tuning.damage;s.hit=1;cool=.68f;
     s.hits++;
     s.x=clamp(s.x+side*.115f,-1.09f,1.09f);
    }
   }
   car.x=clamp(car.x-side*.32f,-.88f,.88f);
  }
  if(previous>=0&&gap<0 && cool<=0)s.nitro=clamp(s.nitro+.12f,0,1);
}
