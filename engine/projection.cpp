#include "race.h"

static Row rows[farZ-nearZ+1];
// Camera tracks a fraction of the road pitch. Keep the remaining slope visible,
// especially when a descent opens up beyond a summit.
extern "C" Row* project(float focal){
 int origin=int(s.distance);
 float frac=s.distance-origin;
 auto &a=road[wrap(origin)];
 auto &b=road[wrap(origin+1)];
 float pitch=(a.grade+(b.grade-a.grade)*frac)*.70f*tuning.elevation;
 float x=0,dy=0,yaw=0;
 float eye=5.2f+.32f*s.height;
 for(int d=nearZ;d<=farZ;d++){
  Sample p=road[wrap(origin+d)];
  float distance=d-frac;
  if(d>0){
   float step=d==1?1-frac:1;
   yaw+=p.curve*.0048f*tuning.bends*step;
   x+=yaw*step;
   dy+=(p.grade*tuning.elevation-pitch)*step;
  }
  float k=focal/(10+distance);
  rows[d-nearZ]={k*(x-s.x*halfWidth*.8f),.425f+k*(eye-dy),k*halfWidth,float(origin+d),p.pad};
 }
 return rows;
}
