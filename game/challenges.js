// Each goal pays once, when a completed race advances the saved profile.
const Challenges=[
 {id:'start',name:'First run',goal:'Finish a race',max:1,reward:30,value:p=>p.races},
 {id:'trail',name:'Gold rush',goal:'Collect 25 coins in one race',max:25,reward:35,value:p=>p.mostCoins},
 {id:'win',name:'Top step',goal:'Win a race',max:1,reward:40,value:p=>p.wins},
 {id:'pads',name:'Boost hunter',goal:'Hit 12 blue pads in total',max:12,reward:45,value:p=>p.pads},
 {id:'powers',name:'Supercharged',goal:'Grab 20 power-ups in total',max:20,reward:50,value:p=>p.powers},
 {id:'clean',name:'Untouchable',goal:'Finish without taking a hit',max:1,reward:65,value:p=>p.clean},
 {id:'tour',name:'World tour',goal:'Finish all six tracks',max:6,reward:95,value:p=>p.visited.length},
 {id:'crown',name:'Coast king',goal:'Win on all six tracks',max:6,reward:150,value:p=>p.conquered.length}
];
