import React,{useState} from 'react';
import {ArrowLeftRight} from 'lucide-react';
import {roomOptions,pairFor} from './design-data.js';

export function RoomCompare({before,after,label,high=false,caption,aspect=2}){
 const [value,setValue]=useState(49);
 return <figure className="nx-comparison">
  <div className="nx-compare-viewport" style={{'--split':value+'%',aspectRatio:aspect}}>
   <img src={after} alt={label+' redesign'} loading={high?'eager':'lazy'} fetchPriority={high?'high':'auto'} width="700" height="460"/>
   <img className="nx-compare-before" src={before} alt={label+' before redesign'} loading={high?'eager':'lazy'} width="700" height="460"/>
   <span className="nx-compare-label left">Before</span><span className="nx-compare-label right">After</span>
   <span className="nx-compare-divider" aria-hidden="true"><i><ArrowLeftRight size={18}/></i></span>
   <input aria-label={'Compare before and after: '+label} type="range" value={value} min="0" max="100" onChange={e=>setValue(+e.target.value)}/>
  </div>
  {caption&&<figcaption>{caption}</figcaption>}
 </figure>;
}
export function DemoGallery({high=false}){
 const [room,setRoom]=useState(roomOptions[0]);
 return <div className="nx-demo-gallery"><div className="nx-room-tabs" aria-label="Comparison example room">{roomOptions.map(option=><button key={option} aria-pressed={room===option} onClick={()=>setRoom(option)}>{option}</button>)}</div>
  <RoomCompare key={room} {...pairFor(room)} label={room} high={high} caption="Example transformation · drag to compare"/>
 </div>;
}
