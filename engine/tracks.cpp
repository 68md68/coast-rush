#include "race.h"

Sample road[limit];
int length,track;
static Course sectors[128];
static float ramps[limit];
extern "C" Course* courseBuffer(){return sectors;}
extern "C" const float* rampBuffer(){return ramps;}

void loadTrack(int count,int difficulty,int padSide){
 track=difficulty;
 length=0;
 float angle=0,grade=0,totalRise=0;
 for(int index=0;index<count && index<128;index++){
  auto a=sectors+index;
  for(int j=0;j<a->length && length<limit;j++){
   float blend=clamp(float(j)/48.f,0,1);
   blend=blend*blend*(3-2*blend);
   int offset=j-int(a->lip);
   ramps[length]=a->lip && offset>=-44 && offset<=172 ? float(offset) : -1000.f;
   auto &p=road[length++];
   p={angle+(a->curve-angle)*blend,grade+(a->grade-grade)*blend,0};
   totalRise+=p.grade;
  }
  angle=a->curve;grade=a->grade;
 }
 for(int z=0;z<length;z++)road[z].grade-=totalRise/length;
 for(int p=285,n=0;p<length-80;p+=365,n++){
  // Keep the blue pads out of ramp markings and the immediate braking zone.
  while(p<length-80 && ramps[p]>=-44 && ramps[p]<140)p+=15;
  if(p>=length-80)break;
  for(int j=p;j<p+12;j++)road[j].pad=(n+padSide)%2?.57f:-.57f;
 }
}
bool launchAt(int z){return ramps[wrap(z)]==0;}
