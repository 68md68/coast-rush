#include "race.h"

State s;
float rivalLift[grid];
int pace;
Setup vehicle;
float cool,lapStart,refill;
bool locked;
int ticks,lastPad;
extern "C" {
State* reset(int count,int difficulty,int variant,int padSide,float topSpeed,float grip,float tank,int pro){
 pace=pro;
 for(float &v:rivalLift)v=0;
 loadTrack(count,difficulty,padSide);
 placeItems(variant);
 vehicle={topSpeed,grip,tank};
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
 int before=int(s.distance);
 int z=wrap(before);
 float dz=movePlayer(keys,z);
 jump(before);
 collectItems(before);
 moveOpponents(dz);
 if(s.distance>=s.lap*length){
  s.lapTime=s.clock-lapStart;
  lapStart=s.clock;
  if(!s.bestLap||s.lapTime<s.bestLap)s.bestLap=s.lapTime;
  if(s.lap==2)s.done=1;
  else s.lap++;
 }
}
}
