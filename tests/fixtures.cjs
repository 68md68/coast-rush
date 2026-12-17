const fs=require('node:fs');
const vm=require('node:vm');
const modules=['tracks/catalog','engine/engine','engine/bridge','game/garage','game/challenges','game/profile'];
const scripts=modules.map(file=>fs.readFileSync(require.resolve('../'+file+'.js'),'utf8')).join('\n');
module.exports=vm.runInThisContext('(()=>{'+scripts+'\n;return ({Engine,Race,Tracks,Garage,Challenges,createProfile,createFlyer})})()');
