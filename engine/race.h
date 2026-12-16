#pragma once

// Fixed 120 Hz simulation. All distances in metres, except lateral positions
// which are expressed in road half-widths. The browser reads the buffers in place.
constexpr int grid=7, limit=4096, nearZ=-4, farZ=360;
constexpr float dt=1.f/120, halfWidth=7.6f;
inline float clamp(float x,float a,float b){return x<a?a:x>b?b:x;}
inline float absf(float x){return x<0?-x:x;}
inline float approach(float x,float target,float step){return x+clamp(target-x,-step,step);}
struct Course { float length,curve,grade,lip; };
struct Sample{float curve,grade,pad;};
extern Sample road[limit];
extern int length,track;
inline int wrap(int z){return (z%length+length)%length;}
struct Car{float distance,x,speed,id;};
struct State{
 float distance,x,speed,steer,nitro,boost,off,hit,clock,place,lap,done,
       length,heading,curve,brake,warning,lapTime,bestLap,drift;
 Car cars[grid];
 float charge,coins,magnet,shield,powers,pads,hits;
 float height,vertical,landing,jumps,sticks,grade,advice,braking,rampAhead,slide;
 float rivalHeight[grid];
};
extern State s;
struct Row{float x,y,w,z,pad;};
static_assert(sizeof(State)==72*sizeof(float) && sizeof(Row)==5*sizeof(float),
              "Update the browser's shared memory views when changing these buffers");
extern float cool,refill;
extern bool locked;
extern int lastPad;
struct Setup { float topSpeed,grip,tank; };
extern Setup vehicle;

void placeItems(int variant);
void collectItems(int before);
void loadTrack(int count,int difficulty,int padSide);
float movePlayer(int keys,int z);
void moveOpponents(float dz);
void resolveContact(Car& car,float previous,float gap);
extern float rivalLift[grid];
extern int pace;
bool launchAt(int z);
void jump(int before);
void jumpRival(int i,int before);

// This order is shared with the pause editor in game/tuning.js.
// All factors except braking and gravity are dimensionless.
struct Tuning {
 float speed,acceleration,brake,steering,grip,rivals;
 float boost,tank,launch,gravity,slopes,damage;
 float bends,elevation;
};
extern Tuning tuning;
