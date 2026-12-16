#include "race.h"

Sample road[limit];
int length,track;
static Course sectors[128];
extern "C" Course* courseBuffer(){return sectors;}

void loadTrack(int count,int difficulty,int padSide){
 track=difficulty;
 length=0;
 float angle=0,grade=0;
 for(int index=0;index<count && index<128;index++){
  auto a=sectors+index;
  for(int j=0;j<a->length && length<limit;j++){
   float blend=clamp(float(j)/70.f,0,1);
   blend=blend*blend*(3-2*blend);
   road[length++]={angle+(a->curve-angle)*blend,grade+(a->grade-grade)*blend,0};
  }
  angle=a->curve;grade=a->grade;
 }
 // Pads sit on alternating sides of the road, clear of the finish line.
 for(int p=285,n=0;p<length-80;p+=365,n++)
  for(int j=p;j<p+12;j++)road[j].pad=(n+padSide)%2?.57f:-.57f;
}
