import React,{lazy,Suspense,useEffect,useMemo,useState} from 'react';
import {AirVent,ArrowRight,AudioLines,BatteryCharging,Camera,ChartNoAxesCombined,Check,ChevronRight,CircuitBoard,DoorClosed,Fan,Flame,Home,Lightbulb,Lock,Monitor,Plug,Power,Refrigerator,ShoppingBag,Sofa,Sparkles,Sun,Thermometer,Timer,Wind,Zap} from 'lucide-react';
import {Card,Head,Metrics,NumberField,Plot,Select,Slider,Table,Tile,link,pk,pretty,useJson,useStored} from './ui.jsx';
import {dailyDevice,devicePower,modes,modeDevices,totalPower,devicesSeed,inSchedule,multanScenario} from './home-state.js';
import {EnergyPrediction} from './Applied.jsx';
import {mean} from './ml.js';

const HouseScene=lazy(()=>import('./Scene.jsx').then(m=>({default:m.HouseScene})));
const MathScene=lazy(()=>import('./Scene.jsx').then(m=>({default:m.MathScene})));
export const rooms=['Living room','Master bedroom','Secondary bedroom','Kitchen','Dining room','Home office','Bathroom','Entrance','Outdoor area','Solar rooftop'];
const original={wall:'#e7ddd0',fabric:'#d8c6af',floor:'#b59875',light:'#fff2d1',brightness:78,offset:0,rotation:0,plant:true,rug:true,art:true,mirror:false,curtains:true,material:'Linen',layout:'Low profile',pattern:'Plain',deviceOffset:0,finishes:{}};
const palettes={
 'Modern Minimalist':['#e8e4db','#b5c2c2','#b59875','#fff2d1','Linen','Low profile','Plain'],
 'Contemporary Luxury':['#d6cabf','#b39478','#88715d','#ffdeb7','Velvet','High back','Vertical slats'],
 'Scandinavian':['#f8f2e7','#aec4d0','#d1b899','#fff5de','Linen','Low profile','Plain'],
 'Modern Pakistani':['#ead7c4','#a66e53','#aa7558','#ffe2b8','Velvet','High back','Wide panels'],
 'Futuristic Smart Living':['#c3dce2','#658392','#b9d4da','#c8e8ff','Leather','Sectional','Vertical slats'],
 'Organic Japandi':['#e0d5c1','#b19e83','#ad8d70','#ffeacb','Linen','Low profile','Wide panels']
};
const kinds={ac:AirVent,light:Lightbulb,tv:Monitor,curtain:AudioLines,fan:Fan,monitor:Refrigerator,plug:Plug,purifier:Wind,heater:Flame,lock:Lock,camera:Camera,solar:Sun,battery:BatteryCharging};
export function useHome(){
  const [devices,setDevices]=useStored('devices-v1',devicesSeed),[styles,setStyles]=useStored('interior-v1',{}),[mode,setMode]=useStored('mode','Home'),[night,setNight]=useStored('night',false),[history,setHistory]=useStored('activity',[]),[tariff,setTariff]=useStored('tariff',46),[cart,setCart]=useStored('cart',{}),[room,setRoom]=useState('');
  const clock=()=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Asia/Karachi'}).format(new Date());
  const log=(text,watts)=>setHistory(h=>[{time:new Date().toISOString(),text,watts},...h].slice(0,100));
  function update(id,patch,record=true){
    const next=devices.map(d=>d.id===id?{...d,...patch}:d);
    setDevices(next);
    if(record){const d=next.find(x=>x.id===id);log(`${d.name}: ${Object.hasOwn(patch,'on')?(d.on?'enabled':'disabled'):'settings adjusted'}`,totalPower(next));}
  }
  function activate(m){const next=modeDevices(devices,m);setDevices(next);setMode(m);log(m+' mode activated',totalPower(next));}
  useEffect(()=>{
    const timer=setInterval(()=>{
      const time=clock(), last=window.sessionStorage.getItem('nexora-schedule-clock');
      if(last===time)return;
      window.sessionStorage.setItem('nexora-schedule-clock',time);
      const next=devices.map(d=>d.scheduled&&(time===d.start||time===d.end)?{...d,on:inSchedule(time,d.start,d.end)}:d);
      if(next.some((d,i)=>d.on!==devices[i].on)){setDevices(next);log('Device schedules applied',totalPower(next));}
    },1200);
    return()=>clearInterval(timer);
  },[devices,setDevices]);
  const toggle=id=>{const d=devices.find(d=>d.id===id);if(d)update(id,{on:!d.on});};
  const setStyle=(r,style)=>setStyles(a=>({...a,[r]:style}));
  return {devices,styles,mode,night,history,tariff,cart,room,setRoom,setNight,setTariff,update,toggle,activate,setStyle,setCart};
}
function RoomPicker({value,onChange,exterior=false}){
  return <div className="chips room-picker">{(exterior?['',...rooms]:rooms).map(r=><button key={r} aria-pressed={r===value} onClick={()=>onChange(r)}>{r||'Exterior'}</button>)}</div>;
}
function Devices({devices,home,schedules=false}){
  if(!devices.length)return <p className="micro">No virtual devices in this view.</p>;
  return <div className="device-grid">{devices.map(d=>{
    const Icon=kinds[d.kind]??Power;
    return <Card key={d.id} className="device"><div className="device-title"><span className="device-icon"><Icon size={20}/></span><div><h3>{d.name}</h3><span className="micro">{d.room}</span></div><button className="switch" role="switch" aria-checked={d.on} aria-label={d.name} onClick={()=>home.toggle(d.id)}><i/></button></div>
      <div className="device-meta"><span className={d.on?'state-on':'state-off'}>{d.kind==='lock'?(d.on?'Locked':'Unlocked'):d.kind==='curtain'?(d.on?'Open':'Closed'):(d.on?'Active':'Idle')}</span><span>{pretty(devicePower(d))} W</span><span>{pk(devicePower(d)/1000*home.tariff)}/h</span></div>
      {d.kind==='ac'&&<Slider label="Set temperature" value={d.level} min={16} max={31} onChange={v=>home.update(d.id,{level:v},false)} suffix=" °C"/>}
      {d.kind==='light'&&<Slider label="Brightness" value={d.level} min={5} max={100} onChange={v=>home.update(d.id,{level:v},false)} suffix="%"/>}
      {d.kind==='fan'&&<Slider label="Fan speed" value={d.level} min={1} max={5} onChange={v=>home.update(d.id,{level:v},false)}/>}
      {d.kind==='purifier'&&<Slider label="Purifier intensity" value={d.level} min={10} max={100} onChange={v=>home.update(d.id,{level:v},false)} suffix="%"/>}
      {d.kind==='monitor'&&<p className="micro">Simulated cabinet temperature {d.on?'4':'9'} °C</p>}
      {d.kind==='battery'&&<p className="micro">Simulated state of charge {d.on?'80%':'offline'}</p>}
      {schedules&&<details><summary><Timer size={14}/> Schedule</summary><div className="schedule"><label className="check"><input type="checkbox" checked={d.scheduled} onChange={e=>home.update(d.id,{scheduled:e.target.checked})}/> Apply local times while page is open</label><label>On <input type="time" value={d.start} onChange={e=>home.update(d.id,{start:e.target.value},false)}/></label><label>Off <input type="time" value={d.end} onChange={e=>home.update(d.id,{end:e.target.value},false)}/></label></div></details>}
    </Card>;
  })}</div>;
}
export function Habitat({home}){
  const [tour,setTour]=useState(false),[cut,setCut]=useState(false);
  useEffect(()=>{if(!tour)return;const ordered=['','Entrance','Living room','Kitchen','Dining room','Master bedroom','Home office','Outdoor area','Solar rooftop'];let i=0;home.setRoom(ordered[i]);const t=setInterval(()=>{i++;if(i===ordered.length){setTour(false);return;}home.setRoom(ordered[i]);},3300);return()=>clearInterval(t);},[tour]);
  const roomDevices=home.room?home.devices.filter(d=>d.room===home.room):[];
  return <><Head eyebrow="NEXORA Habitat" title="Explore the intelligent home" text="Orbit a fictional residence, step into ten rooms and see modeled appliances respond to your controls."/>
    <div className="wrap section-stack"><div className="house-layout"><div className="house-view"><Suspense fallback={<div className="empty-media">Opening the house…</div>}><HouseScene night={home.night} room={home.room} styles={home.styles} devices={home.devices} onRoom={home.setRoom} onDevice={home.toggle} progress={cut?1:0}/></Suspense><div className="house-caption"><span>{home.room||'Exterior'} · {home.night?'Night':'Day'}</span><span>Drag to orbit · scroll to zoom</span></div></div>
    <Card><span className="eyebrow">Room selection</span><h2>{home.room||'The NEXORA residence'}</h2><RoomPicker value={home.room} onChange={r=>{setTour(false);home.setRoom(r);}} exterior/><div className="actions"><button onClick={()=>home.setNight(v=>!v)}><Sun size={16}/>{home.night?'Day mode':'Night mode'}</button><button aria-pressed={cut} onClick={()=>setCut(v=>!v)}>Roof cutaway</button><button onClick={()=>setTour(v=>!v)}>{tour?'Stop walkthrough':'Play walkthrough'}</button></div>{home.room&&<><Metrics items={[[ 'Current room load',pretty(totalPower(roomDevices))+' W'],['Active virtual devices',roomDevices.filter(d=>d.on).length]]}/><a className="button primary" href={link('studio')}>Style this room <ArrowRight size={16}/></a></>}</Card></div>{home.room&&<Devices home={home} devices={roomDevices}/>}</div></>;
}
export function Command({home}){
  const [room,setRoom]=useState('All rooms');
  const current=home.devices.find(d=>d.kind==='ac');
  return <><Head eyebrow="NEXORA Command Centre" title="Your home at a glance" text="Manage virtual appliances, set schedules and inspect changes in estimated rated load."/>
    <div className="wrap section-stack"><Card><div className="section-title"><div><span className="eyebrow">Virtual smart home demonstration</span><h2>House mode</h2></div><div className="segmented">{modes.map(m=><button key={m} aria-pressed={home.mode===m} onClick={()=>home.activate(m)}>{m}</button>)}</div></div><Metrics items={[[ 'Current load',pretty(totalPower(home.devices))+' W'],['Virtual devices active',home.devices.filter(d=>d.on).length],['Living room sensor',current.on?current.level+1+' °C simulated':'32 °C simulated'],['Humidity','46% simulated']]}/>{totalPower(home.devices)>1800&&<p className="notice">Energy alert. The current rated-load estimate exceeds 1.8 kW.</p>}<p className="micro">Settings and schedules live in this browser. Schedules use Asia/Karachi time and run while the app is open.</p></Card>
    <div className="section-title"><h2>Device controls</h2><Select label="Room filter" value={room} options={['All rooms',...rooms]} onChange={setRoom}/></div><Devices schedules devices={home.devices.filter(d=>room==='All rooms'||room===d.room)} home={home}/>
    <Card><h2>Activity history</h2>{home.history.length?<Table heads={['Local time','Change','Estimated load']} rows={home.history.slice(0,18).map(item=>[new Date(item.time).toLocaleString('en-PK',{timeZone:'Asia/Karachi'}),item.text,pretty(item.watts)+' W'])}/>:<p>Toggle a device or select a house mode to record activity.</p>}</Card></div></>;
}
const compactRooms=['Living room','Master bedroom','Secondary bedroom','Kitchen','Dining room','Home office','Bathroom','Entrance','Outdoor area','Solar rooftop'];
export function Studio({home}){
  const room=home.room||'Living room', s=home.styles[room]??original;
  const [undo,setUndo]=useState({}), [saved,setSaved]=useStored('room-designs',{}), [look,setLook]=useState('Modern Minimalist'), [when,setWhen]=useState(100), [budget,setBudget]=useState(185000),[notice,setNotice]=useState('');
  const change=patch=>{setUndo(a=>({...a,[room]:[...(a[room]??[]),s].slice(-26)}));home.setStyle(room,{...s,...patch});};
  const applyStyle=style=>{const [wall,fabric,floor,light,material,layout,pattern]=palettes[style];change({wall,fabric,floor,light,material,layout,pattern});setLook(style);};
  const styleCost=85000+(s.material==='Leather'?39000:s.material==='Velvet'?26000:12000)+(s.layout==='Sectional'?38000:s.layout==='High back'?19000:0)+(s.pattern==='Plain'?0:18000)+Object.entries({plant:4800,rug:19600,art:8000,mirror:9300,curtains:14500}).reduce((t,[k,v])=>t+(s[k]?v:0),0)+Object.values(s.finishes??{}).filter(v=>v==='Accent finish').length*8500;
  const styleBlend=when===100?home.styles:{...home.styles,[room]:{
    ...(when<50?original:s),
    wall:blend(original.wall,s.wall,when),fabric:blend(original.fabric,s.fabric,when),floor:blend(original.floor,s.floor,when),light:blend(original.light,s.light,when),
    offset:s.offset*when/100,rotation:s.rotation*when/100,deviceOffset:s.deviceOffset*when/100,brightness:original.brightness+(s.brightness-original.brightness)*when/100
  }};
  const changeFin=(k,v)=>change({finishes:{...s.finishes,[k]:v}});
  return <><Head eyebrow="NEXORA Interior Styling Studio" title="Make the room yours" text="Restyle the existing residence using materials, colors, lighting and furniture placement."/><div className="wrap section-stack"><RoomPicker value={room} onChange={home.setRoom}/>
    <div className="house-layout studio-layout"><div className="house-view"><Suspense fallback={<div className="empty-media">Opening the room…</div>}><HouseScene room={room} night={home.night} styles={styleBlend} devices={home.devices} onDevice={home.toggle}/></Suspense><div className="house-caption"><span>{room}</span><button onClick={()=>home.setNight(v=>!v)}><Sun size={16}/>{home.night?'Preview daylight':'Preview night'}</button></div></div>
      <Card><span className="eyebrow">Room palette</span><h2>{room}</h2><Select label="Interior style" value={look} options={Object.keys(palettes)} onChange={applyStyle}/><button onClick={()=>applyStyle(look)}>Apply style</button><div className="color-controls">{[['wall','Wall color'],['fabric','Furniture color'],['floor','Floor finish'],['light','Light color']].map(([k,l])=><label className="field" key={k}><span>{l}</span><input type="color" aria-label={l} value={s[k]} onChange={e=>change({[k]:e.target.value})}/></label>)}</div><Select label="Wall treatment" options={['Plain','Vertical slats','Wide panels']} value={s.pattern} onChange={pattern=>change({pattern})}/><Select label="Furniture material" options={['Linen','Velvet','Leather']} value={s.material} onChange={material=>change({material})}/><Select label="Furniture design" options={['Low profile','High back','Sectional']} value={s.layout} onChange={layout=>change({layout})}/></Card>
    </div><div className="feature-grid"><Card><h2>Furniture, accessories and lighting</h2><div className="toggle-grid">{[['plant','Decorative plants'],['rug','Rugs and carpets'],['art','Paintings'],['mirror','Mirrors'],['curtains','Curtains']].map(([key,l])=><label className="check" key={key}><input type="checkbox" checked={s[key]} onChange={e=>change({[key]:e.target.checked})}/>{l}</label>)}</div>
      {['Sofa','Bed','Chairs','Tables','Cabinets','Accessories'].map(k=><Select key={k} label={k+' finish'} options={['Room palette','Accent finish']} value={s.finishes?.[k]??'Room palette'} onChange={v=>changeFin(k,v)}/>)}
      <Slider label="Furniture position" min={-.9} max={.9} step={.05} value={s.offset} onChange={offset=>change({offset})}/><Slider label="Furniture rotation" min={-80} max={80} step={5} value={s.rotation} onChange={rotation=>change({rotation})} suffix="°"/><Slider label="Smart appliance placement" min={-.6} max={.6} step={.05} value={s.deviceOffset} onChange={deviceOffset=>change({deviceOffset})}/><Slider label="Lighting intensity" min={15} max={100} value={s.brightness} onChange={brightness=>change({brightness})} suffix="%"/></Card>
      <Card><h2>Compare and save</h2><Slider label="Before / after room" value={when} min={0} max={100} onChange={setWhen} suffix="%"/><p className="micro">Slide between the original room and your styling. Colors and positions interpolate, and preset furniture and accessories switch at the midpoint.</p><div className="actions"><button onClick={()=>{const prev=undo[room]??[];if(prev.length){home.setStyle(room,prev.at(-1));setUndo(a=>({...a,[room]:prev.slice(0,-1)}));}}} disabled={!undo[room]?.length}>Undo</button><button onClick={()=>{change(original);setNotice('Room reset.');}}>Reset</button><button onClick={()=>{setSaved(a=>({...a,[room]:s}));setNotice(room+' saved locally.');}}>Save design</button><button disabled={!saved[room]} onClick={()=>{change(saved[room]);setNotice('Saved design loaded.');}}>Load saved design</button></div><p role="status">{notice}</p>
      <Slider label="Styling budget (PKR)" min={50000} max={400000} step={5000} value={budget} onChange={setBudget}/><Metrics items={[[ 'Illustrative styling estimate',pk(styleCost)],['Budget remaining',pk(budget-styleCost)]]}/><p>Suggested additions: {s.material==='Velvet'?'accent pendant and textured rug':'Linen lounge sofa and NEXORA Lume'}.</p><a href={link('store')} className="button">Browse products <ArrowRight size={16}/></a></Card>
    </div></div></>;
}
function blend(a,b,p){const q=p/100;return '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-q)+parseInt(b.slice(i,i+2),16)*q).toString(16).padStart(2,'0')).join('');}
const priceRef=[135000,278000,168000,206000,242000,192000];
const styles=Object.keys(palettes);
const colors=['Warm neutrals','Powder blue','Earth tones','Monochrome'];
const lighting=['Warm ambient','Bright daylight','Adjustable scenes'];
const furniture=['Compact','Statement pieces','Natural materials'];
const tech=['Basic controls','Lighting & climate','Full automation'];
const designExamples=styles.flatMap((style,i)=>[0,1,2,3,4].map(v=>({style,room:compactRooms[(i*2+v)%compactRooms.length],size:13+((i*11+v*7)%30),budget:priceRef[i]+(v-2)*16000,color:colors[(i+v%2)%4],light:lighting[(i+v)%3],furniture:furniture[(i+Math.floor(v/2))%3],tech:tech[(i+v)%3]})));
export function Stylist(){
  const [p,set]=useState({room:'Living room',style:styles[0],size:24,budget:175000,color:colors[0],light:lighting[0],furniture:furniture[0],tech:tech[1]}),[k,setK]=useState(5);
  const adjust=(k,v)=>set(p=>({...p,[k]:v}));
  const ranked=designExamples.map(d=>{
    const parts=[((d.size-p.size)/25)**2,((d.budget-p.budget)/160000)**2,.45*(d.room!==p.room),.65*(d.style!==p.style),.4*(d.color!==p.color),.24*(d.light!==p.light),.27*(d.furniture!==p.furniture),.32*(d.tech!==p.tech)];
    return {...d,dist:Math.sqrt(parts.reduce((a,b)=>a+b,0))};
  }).sort((a,b)=>a.dist-b.dist).slice(0,k);
  const picked=styles.map(s=>({s,score:ranked.filter(d=>d.style===s).reduce((a,d)=>a+1/(.1+d.dist),0)})).sort((a,b)=>b.score-a.score)[0].s;
  const est=mean(ranked.map(d=>d.budget));
  return <><Head eyebrow="NEXORA AI Interior Stylist" title="Find your interior direction" text="Match room requirements and aesthetic preferences against a documented synthetic design catalog."/><div className="wrap lab-grid"><Card><h2>Design brief</h2>{[['room','Room type',compactRooms],['style','Preferred interior style',styles],['color','Preferred colors',colors],['light','Lighting preferences',lighting],['furniture','Furniture preferences',furniture],['tech','Technology preferences',tech]].map(([k,l,options])=><Select key={k} label={l} options={options} value={p[k]} onChange={v=>adjust(k,v)}/>)}<Slider label="Room size" min={8} max={55} value={p.size} onChange={v=>adjust('size',v)} suffix=" m²"/><Slider label="Budget (PKR)" min={50000} max={400000} step={5000} value={p.budget} onChange={v=>adjust('budget',v)}/><Slider label="Nearest references" min={3} max={11} step={2} value={k} onChange={setK}/></Card><Card><span className="eyebrow">Similarity recommendation</span><h2>{picked}</h2><div className="swatch-row">{palettes[picked].slice(0,4).map((c,i)=><i key={i} style={{background:c}} title={c}/>)}</div><Metrics items={[[ 'Mean neighbor budget',pk(est)],['Difference to your budget',pk(p.budget-est)]]}/><p>Furniture direction: {p.furniture==='Compact'?'slim modular sofa and side tables':p.furniture==='Statement pieces'?'an upholstered focal piece and accent lighting':'woven fabrics and warm wood finishes'}. Suggested technology: {p.tech==='Basic controls'?'NEXORA Lume':'NEXORA Lume and Climate'}.</p><h3>Explain the recommendation</h3><Table heads={['Matched style','Area (m²)','Reference cost','Distance']} rows={ranked.map(d=>[d.style,d.size,pk(d.budget),pretty(d.dist,3)])}/><p>Thirty synthetic examples cover predefined styles. The distance combines normalized area and cost differences with weighted category mismatches. Each neighbor votes with weight 1 / (0.1 + distance). Displayed budget is the mean of selected references. These amounts are illustrative.</p><a className="button" href={link('studio')}>Open Styling Studio <ArrowRight size={16}/></a></Card></div></>;
}
export function Energy({home}){
  const [solar,setSolar]=useState(3),[sun,setSun]=useState(5),[capacity,setCapacity]=useState(3),[essential,setEssential]=useState(350),[days,setDays]=useState(30),[basis,setBasis]=useState('Room breakdown');
  const {data,error}=useJson('/data/energy-model.json');
  const total=totalPower(home.devices), residential=home.devices.map(d=>({...d,kwh:dailyDevice(d)})).filter(d=>d.watts>0), daily=residential.reduce((a,d)=>a+d.kwh,0);
  const solarOn=home.devices.find(d=>d.kind==='solar')?.on, batteryOn=home.devices.find(d=>d.kind==='battery')?.on;
  const production=solarOn?solar*sun*.79:0, grid=Math.max(0,daily-production), rough=home.tariff*grid*days;
  const conventional=residential.reduce((total,d)=>total+(d.watts*Math.min(24,d.hours+(d.kind==='ac'||d.kind==='light'?2:0))/1000),0);
  const highest=[...residential].sort((a,b)=>b.kwh-a.kwh)[0];
  const byRoom=rooms.map(r=>[r,residential.filter(d=>d.room===r).reduce((a,d)=>a+d.kwh,0)]);
  const hourly=Array.from({length:24},(_,h)=>residential.reduce((sum,d)=>{
    const [hour,minute]=(d.scheduled?d.start:(d.kind==='monitor'||d.kind==='lock'||d.kind==='camera'?'00:00':d.kind==='ac'?'12:00':'16:00')).split(':').map(Number);
    const start=hour+minute/60;
    const covered=[0,24].reduce((a,offset)=>a+Math.max(0,Math.min(h+1+offset,start+d.hours)-Math.max(h+offset,start)),0);
    return sum+(d.hours?(d.kwh/d.hours)*covered:0);
  },0));
  const peak=Math.max(...hourly), peakHour=hourly.indexOf(peak);
  return <><Head eyebrow="NEXORA Energy Intelligence" title="Understand your energy" text="See instantaneous power, model appliance hours and compare grid, solar and backup assumptions in PKR."/><div className="wrap section-stack">
    <Metrics items={[[ 'Current rated load',pretty(total)+' W'],['Current kW',pretty(total/1000,3)+' kW'],['One hour at current load',pretty(total/1000,3)+' kWh'],['Projected daily demand',pretty(daily,2)+' kWh'],['Projected period demand',pretty(days*daily,1)+' kWh'],['Estimated grid bill',pk(rough)]]}/>
    <div className="feature-grid"><Card><h2>Tariff, solar and backup</h2><Slider label="Assumed tariff (PKR/kWh)" min={5} max={125} value={home.tariff} onChange={home.setTariff}/><Slider label="Billing days" min={7} max={31} value={days} onChange={setDays}/><Slider label="Solar array capacity" min={0} max={10} step={.25} value={solar} suffix=" kW" onChange={setSolar}/><Slider label="Equivalent peak sun hours" min={0} max={9} step={.1} value={sun} suffix=" h" onChange={setSun}/><Slider label="Battery nominal capacity" min={.5} max={15} step={.5} value={capacity} suffix=" kWh" onChange={setCapacity}/><Slider label="Essential backup load" min={50} max={2000} step={10} value={essential} suffix=" W" onChange={setEssential}/></Card>
    <Card><h2>Energy balance</h2><Metrics items={[[ 'Solar production / day',pretty(production,2)+' kWh'],['Grid deficit / day',pretty(grid,2)+' kWh'],['Battery backup',batteryOn?pretty(capacity*.8*.9/(essential/1000),2)+' h':'Disabled'],['Illustrative conventional / day',pretty(conventional,2)+' kWh']]}/><p>Rated watts divided by 1,000 and multiplied by runtime gives kWh. Grid bill uses a flat assumed tariff. Solar uses a 79% aggregate efficiency and battery uses 80% usable capacity and 90% conversion efficiency.</p><p>Daily netting omits tariffs by time, exports, taxes, inverter limits and dispatch. In the conventional comparison, lights and AC run two additional hours at full rated power. Calculations use the selected operating assumptions.</p><p className="notice">Review {highest.name}, the largest modeled consumer at {pretty(highest.kwh,2)} kWh per day.</p></Card></div>
    <div className="feature-grid"><Card><h2>Projected hourly profile</h2><Plot axes={['Hour of day (PKT)','Energy (kWh)']} lines={[{points:hourly.map((v,h)=>[h,v])}]} points={hourly.map((y,x)=>({x,y,c:x===peakHour?1:0}))}/><p>Modeled peak {pretty(peak,2)} kWh in the hour beginning {String(peakHour).padStart(2,'0')}:00. Device runtime starts use schedules or a default illustrative start time; refrigerator, camera and lock use midnight.</p><div className="segmented">{['Room breakdown','Session history'].map(v=><button key={v} aria-pressed={basis===v} onClick={()=>setBasis(v)}>{v}</button>)}</div>{basis==='Room breakdown'?<Table heads={['Room','Current watts','Projected daily kWh']} rows={byRoom.map(([r,v])=>[r,pretty(totalPower(home.devices.filter(d=>d.room===r)),1),pretty(v,3)])}/>:home.history.length?<Plot axes={['Recorded change','Estimated watts']} bars={[...home.history.slice(0,15)].reverse().map(h=>h.watts)}/>:<p>Device and mode changes will appear here.</p>}</Card>
    <Card><h2>Appliance usage assumptions</h2>{residential.map(d=><Slider key={d.id} label={d.name+' · '+pretty(d.kwh,2)+' kWh/day'} min={0} max={24} step={.1} value={d.hours} onChange={hours=>home.update(d.id,{hours},false)} suffix=" h"/>)}</Card></div>
    <div className="section-title"><div><span className="eyebrow">Measured data → model prediction</span><h2>EnergyBrain forecast</h2></div><a className="button" href={link('energybrain')}>View semester project <ChevronRight size={16}/></a></div>{data?<EnergyPrediction data={data} compact/>:<Card>{error??'Loading the trained model…'}</Card>}
    </div></>;
}
const multanStart={temp:40,humidity:43,outage:3,tariff:46,sun:6,people:4,budget:95000,battery:3,solarSize:3};
const multanPresets={Summer:multanStart,Heatwave:{...multanStart,temp:47,outage:6,tariff:56,sun:6.5},Winter:{...multanStart,temp:19,humidity:61,outage:1,sun:3.8}};
export function Multan(){
  const [p,set]=useState({...multanStart}),[preset,setPreset]=useState('Summer');
  const {data}=useJson('/data/energy-model.json');
  const m=multanScenario(p),base=multanScenario(multanStart);
  const inputs=[['temp','Outdoor temperature',12,50,1,' °C'],['humidity','Relative humidity',15,90,1,'%'],['outage','Scheduled outage duration',0,12,.25,' h'],['tariff','Assumed tariff (PKR/kWh)',15,125,1,''],['sun','Peak sun availability',0,9,.1,' h'],['people','Household size',1,10,1,''],['budget','Technology budget (PKR)',10000,350000,5000,''],['battery','Battery capacity',.5,15,.5,' kWh'],['solarSize','Solar array capacity',0,10,.25,' kW']];
  return <><Head eyebrow="Multan, Pakistan" title="NEXORA Multan Mode" text="Test illustrative household assumptions across seasons, electricity rates and load shedding."/><div className="wrap section-stack"><div className="lab-grid"><Card><h2>Household scenario</h2><div className="segmented">{Object.keys(multanPresets).map(k=><button key={k} aria-pressed={k===preset} onClick={()=>{setPreset(k);set({...multanPresets[k]});}}>{k}</button>)}</div>{inputs.map(([k,l,min,max,step,suffix])=><Slider key={k} label={l} min={min} max={max} step={step} suffix={suffix} value={p[k]} onChange={v=>set(a=>({...a,[k]:v}))}/>)}</Card><Card><span className="eyebrow">Illustrative local simulation</span><h2>Compare scenario impacts</h2><Table heads={['Outcome','Typical summer','Current scenario']} rows={[
    ['AC hours/day',pretty(base.cooling,2),pretty(m.cooling,2)],['Demand (kWh/day)',pretty(base.kwh,2),pretty(m.kwh,2)],['Solar (kWh/day)',pretty(base.solar,2),pretty(m.solar,2)],['Grid (kWh/day)',pretty(base.grid,2),pretty(m.grid,2)],['Estimated monthly grid charge',pk(base.bill),pk(m.bill)],['Battery backup (hours)',pretty(base.backup,2),pretty(m.backup,2)],['Daily solar offset capacity',base.needed?pretty(base.needed,2)+' kW':'—',m.needed?pretty(m.needed,2)+' kW':'Unavailable at zero sun'] ]}/>
    <p className="notice">{m.backupEnough?'The assumed battery covers the entered outage at the modeled essential load.':'The assumed battery falls short of the entered outage.'}</p><h3>Proposed technology</h3><p>{m.rec}</p><p>The AC hours are an illustrative function of temperature, humidity and occupancy. Estimated solar and grid energy use daily netting. The local simulation has no validation on Multan meter data.</p></Card></div><div className="section-title"><h2>Contrast with the Belgian ML model</h2></div>{data&&<EnergyPrediction data={data} compact ambient={p.temp}/>}</div></>;
}

export const products=[
 ['climate','NEXORA Climate','Smart technology',22400,'Intelligent AC controller','Scheduling and temperature presets · simulated IR bridge','academy/linear','ac'],
 ['vision','NEXORA Vision','Smart technology',29800,'Smart security camera','Proposed local image analysis · privacy controls','vision','camera'],
 ['lume','NEXORA Lume','Smart technology',6800,'Adaptive smart lighting','Dimming · occupancy-aware lighting groups','presence','light'],
 ['volt','NEXORA Volt','Smart technology',18900,'Energy monitoring device','Estimated watts · kWh logging · configurable tariff','energybrain','plug'],
 ['core','NEXORA Core','Smart technology',34900,'Home automation hub','Room profiles · automation scenes · future MQTT bridge','academy/tree','tv'],
 ['sense','NEXORA Sense','Smart technology',9200,'Environmental sensor','Temperature · humidity · device status','academy/pca','purifier'],
 ['reserve','NEXORA Reserve','Smart technology',52400,'Backup energy management','Load estimates · battery state · hour projections','multan','battery'],
 ['curtain','Smart Curtains','Smart technology',35900,'Motorized curtain rail','Remote position · manual override concept','academy/knn','curtain'],
 ['plug','Smart Plug','Smart technology',4600,'Virtual outlet controller','Consumption estimate · timers','energy','plug'],
 ['switch','Smart Switch','Smart technology',3900,'Wall control module','Group switching · low standby demand concept','academy/logistic','lock'],
 ['sofa','Ivory Modular Sofa','Interior collection',92000,'Low-profile modular sofa','Linen finish · three modules','studio','sofa'],
 ['bed','Dune Platform Bed','Interior collection',73500,'Upholstered platform bed','Queen size · beige upholstery','studio','sofa'],
 ['chair','Cove Accent Chair','Interior collection',28500,'Reading chair','Wood frame · natural fabric','studio','sofa'],
 ['table','Silt Coffee Table','Interior collection',21800,'Low living-room table','Warm walnut finish','studio','sofa'],
 ['rug','Indus Woven Rug','Interior collection',19600,'Handwoven-style area rug','180 × 240 cm · warm sand','studio','sofa'],
 ['drape','Linen Drapes','Interior collection',14500,'Soft window drapes','Ivory linen concept · pair','studio','curtain'],
 ['lighting','Arc Pendant','Interior collection',16800,'Decorative pendant','Warm dimmable light concept','studio','light'],
 ['accessory','Terracotta Accent Set','Interior collection',7900,'Decorative ceramics','Two sculptural pieces · warm clay','studio','sofa']
].map(([id,name,category,price,desc,spec,lab,icon])=>({id,name,category,price,desc,spec,lab,icon}));
const packages={'Energy starter':['climate','volt','plug'],'Secure entrance':['vision','sense','core'],'Living room refresh':['sofa','rug','lighting']};
function ProductVisual({product}){
  const Icon=kinds[product.icon]??Sofa;
  return <div className={`product-visual product-${product.icon}`} aria-hidden="true"><div className="product-plinth"/><span className="product-object"><Icon size={40} strokeWidth={1.25}/></span></div>;
}
export function Store({home}){
  const [q,setQuery]=useState(''),[category,setCat]=useState('All products'),[limit,setLimit]=useState(150000),[comp,setComp]=useState([]),[packageId,setPackage]=useState(Object.keys(packages)[0]),[notice,setNotice]=useState('');
  const filtered=products.filter(d=>(category==='All products'||category===d.category)&&d.price<=limit&&[d.name,d.desc,d.spec].join(' ').toLowerCase().includes(q.toLowerCase()));
  const chosen=packages[packageId].map(id=>products.find(d=>d.id===id));
  const add=(...ids)=>{home.setCart(prev=>{const next={...prev};ids.forEach(id=>next[id]=(next[id]??0)+1);return next;});setNotice(ids.length>1?'Package added to your cart.':'Product added to your cart.');};
  return <><Head eyebrow="NEXORA collection" title="Smart Technology Store" text="Explore proposed NEXORA technology and interior products with illustrative prices in PKR."/><div className="wrap section-stack"><div className="store-toolbar"><label className="field"><span>Search collection</span><input type="search" placeholder="Search products" value={q} onChange={e=>setQuery(e.target.value)}/></label><Select label="Category" value={category} options={['All products','Smart technology','Interior collection']} onChange={setCat}/><Slider label="Price limit (PKR)" min={3500} max={150000} step={500} value={limit} onChange={setLimit}/><a className="button" href={link('cart')}><ShoppingBag size={18}/> Cart ({Object.values(home.cart).reduce((a,b)=>a+b,0)})</a></div>
    <p role="status" className="micro">{notice||filtered.length+' products'}</p><div className="tile-grid products">{filtered.map(d=><Card key={d.id} className="product-card"><ProductVisual product={d}/><div className="product-info"><span className="eyebrow">{d.category}</span><h2>{d.name}</h2><p>{d.desc}</p><p className="micro">{d.spec}</p><strong>{pk(d.price)}</strong><div className="actions"><button aria-label={'Add '+d.name+' to cart'} onClick={()=>add(d.id)}>Add to cart</button><a className="back-link" href={link(d.lab)}>Related lab <ArrowRight size={15}/></a></div><label className="check"><input type="checkbox" checked={comp.includes(d.id)} disabled={comp.length>=3&&!comp.includes(d.id)} onChange={e=>setComp(a=>e.target.checked?[...a,d.id]:a.filter(x=>x!==d.id))}/> Compare</label></div></Card>)}</div>{!filtered.length&&<Card><p>No products match these filters.</p></Card>}
    {comp.length>0&&<Card><h2>Product comparison</h2><Table heads={['Product','Category','Concept specs','Illustrative price']} rows={comp.map(id=>{const d=products.find(p=>p.id===id);return [d.name,d.category,d.spec,pk(d.price)];})}/></Card>}
    <Card><h2>Build a package</h2><Select label="Package" options={Object.keys(packages)} value={packageId} onChange={setPackage}/><Table heads={['Product','Price']} rows={chosen.map(d=>[d.name,pk(d.price)])}/><div className="actions"><button onClick={()=>add(...chosen.map(d=>d.id))}>Add package · {pk(chosen.reduce((a,d)=>a+d.price,0))}</button></div></Card>
    </div></>;
}
export function Cart({home}){
  const [order,setOrder]=useState(null);
  const selected=products.filter(d=>home.cart[d.id]);
  const total=selected.reduce((a,d)=>a+d.price*home.cart[d.id],0);
  function qty(id,n){home.setCart(p=>{const out={...p};if(n<=0)delete out[id];else out[id]=Math.min(99,n);return out;});}
  return <><Head eyebrow="NEXORA collection" title="Shopping cart" text="Review a demonstration order and estimate a package budget. No payments or personal details are collected."/><div className="wrap section-stack"><Card><h2>Order details</h2>{selected.length?<><Table heads={['Product','Price','Quantity','Subtotal','']} rows={selected.map(d=>[d.name,pk(d.price),<NumberField label={d.name+' quantity'} value={home.cart[d.id]} min={1} max={99} onChange={n=>qty(d.id,n)}/>,pk(d.price*home.cart[d.id]),<button aria-label={'Remove '+d.name} onClick={()=>qty(d.id,0)}>Remove</button>])}/><Metrics items={[[ 'Estimated total',pk(total)]]}/><button className="primary" onClick={()=>{setOrder({total,items:selected.reduce((a,d)=>a+home.cart[d.id],0)});home.setCart({});}}>Complete demonstration checkout</button></>:<p>{order?'Your demonstration cart has been cleared.':'Your cart is empty.'}</p>}<a className="back-link" href={link('store')}>Open the store <ArrowRight size={16}/></a></Card>{order&&<Card><h2><Check size={20}/> Demonstration order complete</h2><p>{order.items} items · {pk(order.total)} simulated total. No payment was made.</p></Card>}</div></>;
}
