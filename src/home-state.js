export const devicesSeed=[
 ['ac','Climate AC','Living room',1350,'ac',true,24,7],
 ['lume','Living smart lights','Living room',28,'light',true,70,6],
 ['tv','Television','Living room',95,'tv',false,50,3],
 ['curtains','Motorized curtains','Living room',13,'curtain',false,55,.1],
 ['fan','Ceiling fan','Master bedroom',68,'fan',true,2,8],
 ['master','Bedside smart lights','Master bedroom',16,'light',false,45,4],
 ['roomfan','Secondary bedroom fan','Secondary bedroom',62,'fan',false,2,4],
 ['secondary','Bedroom lights','Secondary bedroom',18,'light',false,42,3],
 ['fridge','Refrigerator','Kitchen',165,'monitor',true,100,8],
 ['kitchen','Kitchen lights','Kitchen',20,'light',true,80,5],
 ['dining','Dining lights','Dining room',20,'light',false,65,4],
 ['plug','Office smart plug','Home office',115,'plug',false,100,6],
 ['purifier','Air purifier','Home office',47,'purifier',true,55,6],
 ['heater','Water heater','Bathroom',1500,'heater',false,100,.8],
 ['lock','Smart door lock','Entrance',3,'lock',true,100,24],
 ['camera','Security camera','Outdoor area',8,'camera',true,100,24],
 ['solar','Solar array','Solar rooftop',0,'solar',true,100,0],
 ['battery','Battery backup','Solar rooftop',0,'battery',true,100,0],
 ['blinds','Bedroom blinds','Master bedroom',11,'curtain',false,100,.1],
 ['bed-ac','Bedroom climate','Master bedroom',900,'ac',false,25,2],
 ['garden-light','Garden lighting','Outdoor area',34,'light',false,68,4],
 ['irrigation','Garden irrigation','Outdoor area',56,'irrigation',false,100,.2],
 ['washer','Washing machine','Garage',530,'washer',false,100,.75],
 ['fridge-door','Refrigerator door','Kitchen',0,'door',false,100,0],
 ['cabinet','Island cabinet','Kitchen',0,'door',false,100,0],
 ['mirror','Smart mirror','Bathroom',12,'light',false,78,1],
 ['office-light','Desk lighting','Home office',22,'light',false,75,5],
 ['office-display','Workstation displays','Home office',85,'tv',false,100,5],
 ['office-ac','Office climate','Home office',900,'ac',false,25,2]
].map(([id,name,room,watts,kind,on,level,hours])=>({id,name,room,watts,kind,on,level,hours,start:'18:00',end:'22:00',scheduled:false}));
const essentials=['fridge','lock','camera','solar','battery'];
const presets={
  Home:{on:['ac','lume','fan','kitchen','purifier']},
  Morning:{on:['curtains','blinds','ac','fan','kitchen','purifier','irrigation'],climate:25,light:74,night:false},
  Night:{on:['garden-light','lume','master','fan','mirror'],climate:25,light:45,night:true},
  Movie:{on:['ac','lume','tv'],climate:24,light:18,night:true},
  Sleep:{on:['fan','master','bed-ac','garden-light'],climate:26,light:25,night:true},
  Away:{on:[],climate:28},
  'Energy saving':{on:['ac','fan','lume'],climate:27,light:36},
  Productivity:{on:['office-light','office-display','office-ac','purifier','plug'],climate:24,light:85,night:false}
};
export const modes=Object.keys(presets);
export const modeNight=mode=>presets[mode]?.night;
export function modeDevices(devices,mode){
  const preset=presets[mode];
  if(!preset)return devices;
  const enabled=new Set([...essentials,...preset.on]);
  return devices.map(d=>({...d,on:enabled.has(d.id),level:d.kind==='ac'?(preset.climate??24):d.kind==='light'?(preset.light??68):d.level}));
}
export function migrateDevices(stored){
  const byId=new Map((Array.isArray(stored)?stored:[]).map(d=>[d.id,d]));
  return devicesSeed.map(d=>({...d,...byId.get(d.id)}));
}
export const devicePower=d=>{
  if(!d.on)return 0;
  if(d.kind==='light')return d.watts*d.level/100;
  if(d.kind==='fan')return d.watts*(.36+.64*d.level/5);
  if(d.kind==='purifier')return d.watts*(.28+.72*d.level/100);
  if(d.kind==='curtain')return 0; // Motor is idle until movement. Its rating is used for daily run-time estimates.
  if(d.kind==='ac')return d.watts*Math.max(.32,Math.min(1,(33-d.level)/10));
  return d.watts;
};
export const dailyDevice=d=>d.kind==='curtain'?d.watts*d.hours/1000:devicePower({...d,on:true})*d.hours/1000;
export const totalPower=devices=>devices.reduce((s,d)=>s+devicePower(d),0);
export const rateCost=(kWh,tariff)=>kWh*tariff;
export function inSchedule(time,start,end){
  if(start===end)return false;
  return start<end?time>=start&&time<end:time>=start||time<end;
}
export function multanScenario({temp,humidity,outage,tariff,sun,people,budget,battery,solarSize}){
  const cooling=Math.max(0,Math.min(20,1.1+(temp-22)*.42+(humidity-35)*.022+(people-2)*.32));
  const kwh=4.7+people*.63+1.34*cooling;
  const solar=solarSize*sun*.79,grid=Math.max(0,kwh-solar);
  const essential=.145+people*.028;
  return {cooling,kwh,solar,grid,bill:grid*tariff*30, backup:battery*.8*.9/essential,needed:sun?kwh/(sun*.79):null,backupEnough:battery*.8*.9>=essential*outage,
    rec:budget<35000?'NEXORA Lume and a smart plug':budget<95000?'NEXORA Climate and NEXORA Volt':'NEXORA Climate, Volt and Reserve'};
}
