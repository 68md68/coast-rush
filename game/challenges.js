// Each goal pays once, when a completed race advances the saved profile.
const Challenges=[
 {id:'start',name:'First run',goal:'Finish a race',max:1,reward:30,value:p=>p.races},
 {id:'trail',name:'Gold rush',goal:'Collect 25 coins in one race',max:25,reward:35,value:p=>p.mostCoins},
 {id:'win',name:'Top step',goal:'Win a race',max:1,reward:40,value:p=>p.wins},
 {id:'pads',name:'Boost hunter',goal:'Hit 12 blue pads in total',max:12,reward:45,value:p=>p.pads},
 {id:'powers',name:'Supercharged',goal:'Grab 20 power-ups in total',max:20,reward:50,value:p=>p.powers},
 {id:'clean',name:'Untouchable',goal:'Finish without taking a hit',max:1,reward:65,value:p=>p.clean},
 {id:'flyer',name:'Bay Flyer',goal:'Sunset Bay / Hit the second blue pad and land the first jump in the center on the same lap',max:1,reward:55,value:p=>p.flyer},
 {id:'tour',name:'World tour',goal:'Finish all six tracks',max:6,reward:95,value:p=>p.visited.length},
 {id:'crown',name:'Coast king',goal:'Win on all six tracks',max:6,reward:150,value:p=>p.conquered.length}
];

// Compare successive frames so a fast car cannot skip the end of the pad.
function createFlyer(course){
 const route=course.flyer;
 let armed=false,complete=false,last=0,pads=0,sticks=0;
 return {
  get complete(){return complete},
  update(s){
   if(!route||complete)return;
   const z=s[Race.distance]-(s[Race.lap]-1)*s[Race.length];
   if(z<last)armed=false;
   let event;
   if(s[Race.pads]>pads&&last<route.pad+12&&z>=route.pad){
    armed=true;
    event='armed';
   }
   if(armed&&z>=route.lip&&!s[Race.height]){
    armed=false;
    complete=s[Race.sticks]>sticks;
    if(complete)event='complete';
   }
   last=z;pads=s[Race.pads];sticks=s[Race.sticks];
   return event;
  }
 };
}
