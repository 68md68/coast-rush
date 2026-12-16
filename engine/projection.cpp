#include "race.h"

static Row rows[farZ-nearZ+1];
// Project a curved ribbon into screen space, using the local tangent as
// the camera basis. Screen coordinates are in units of viewport height.
extern "C" Row* project(float focal){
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
