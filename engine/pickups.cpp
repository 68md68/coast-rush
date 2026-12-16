#include "race.h"

// A sparse lookup by metre. The same layout repeats on the second lap.
struct Item { float type,lane; };
static Item items[limit];
extern "C" const Item* itemBuffer(){return items;}

void placeItems(int variant){
 for(int i=0;i<length;i++)items[i]={};
 constexpr float lanes[]={0,-.57f,.57f,0,.57f,-.57f,0,.57f};
 for(int z=40,n=0;z<length-100;z+=150,n++){
  float lane=n==0?0:lanes[(n+variant)%8];
  for(int j=0;j<4;j++)items[z+j*15]={1,lane};
  if(n%4==1)items[z+85]={2,n%8==1?0.f:lane};
  if(n%4==3)items[z+85]={3,-lane};
 }
}

void collectItems(int before){
 s.magnet=approach(s.magnet,0,dt);
 // Crossing a metre marker triggers a pickup exactly once, even at low speed.
 for(int i=before+1;i<=int(s.distance);i++){
  auto item=items[wrap(i)];
  if(!item.type)continue;
  if(absf(item.lane-s.x)>.27f && !(item.type==1 && s.magnet>0))continue;
  if(item.type==1)s.coins++;
  if(item.type==2)s.magnet=6;
  if(item.type==3)s.shield=1;
  if(item.type>1)s.powers++;
 }
}
