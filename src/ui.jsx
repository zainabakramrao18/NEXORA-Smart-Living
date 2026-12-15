import React,{useState,useEffect,useMemo} from 'react';
import katex from 'katex';
import hljs from 'highlight.js/lib/core';
import python from 'highlight.js/lib/languages/python';
import {ArrowUpRight,Play,Pause,SkipBack,SkipForward,RotateCcw,Copy} from 'lucide-react';
import {colors} from './experiments.js';
hljs.registerLanguage('python',python);
export const link=id=>id==='home'?'#/':'#/'+id;
export const pk=v=>new Intl.NumberFormat('en-PK',{style:'currency',currency:'PKR',maximumFractionDigits:0}).format(v);
export const pretty=(v,d=2)=>Number.isFinite(v)?v.toLocaleString('en-US',{maximumFractionDigits:d}):'—';
export function useStored(key,initial){
  const [value,set]=useState(()=>{try{return JSON.parse(localStorage.getItem('nexora:'+key))??initial;}catch{return initial;}});
  useEffect(()=>{try{localStorage.setItem('nexora:'+key,JSON.stringify(value));}catch{/* private mode */}},[key,value]);
  return [value,set];
}
export function Head({eyebrow,title,text,children}){return <div className="page-head wrap"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{text&&<p>{text}</p>}{children}</div>;}
export function Card({children,className=''}){return <section className={'card '+className}>{children}</section>;}
export function Tile({to,tag,title,description,icon:Icon}){return <a className="tile" href={link(to)}>{Icon&&<Icon size={20}/>}<span className="eyebrow">{tag}</span><h3>{title}</h3><p>{description}</p><ArrowUpRight className="tile-arrow" size={19}/></a>;}
export function Slider({label,value,min,max,step=1,onChange,suffix=''}){return <label className="field"><span>{label}<output>{pretty(value,3)}{suffix}</output></span><input type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(+e.target.value)}/></label>;}
export function Select({label,value,options,onChange}){return <label className="field"><span>{label}</span><select value={value} onChange={e=>onChange(e.target.value)}>{options.map(v=><option key={v}>{v}</option>)}</select></label>;}
export function NumberField({label,value,min,max,step=1,onChange}){return <label className="field"><span>{label}</span><input type="number" min={min} max={max} step={step} value={value} onChange={e=>{if(e.target.value!==''){const v=+e.target.value;if(Number.isFinite(v))onChange(v);}}}/></label>;}
export function Metrics({items}){return <div className="metrics">{items.map(([k,v])=><div key={k}><span>{k}</span><strong>{v}</strong></div>)}</div>;}
export function Formula({math}){return <div className="formula" dangerouslySetInnerHTML={{__html:katex.renderToString(math,{displayMode:true,throwOnError:false})}}/>;}
export function Code({code}){const [status,set]=useState('Copy code');return <div className="code"><button onClick={async()=>{try{await navigator.clipboard.writeText(code);set('Copied');}catch{set('Select code to copy');}}}><Copy size={15}/>{status}</button><pre><code dangerouslySetInnerHTML={{__html:hljs.highlight(code,{language:'python'}).value}}/></pre></div>;}
export function Player({count,step,setStep}){
  const [playing,setPlaying]=useState(false),[speed,setSpeed]=useState(1);
  useEffect(()=>{if(!playing)return;if(step>=count-1){setPlaying(false);return;}const id=setTimeout(()=>setStep(step+1),650/speed);return()=>clearTimeout(id);},[playing,step,count,speed,setStep]);
  return <div className="player"><button title="Reset" aria-label="Reset animation" onClick={()=>{setPlaying(false);setStep(0);}}><RotateCcw size={17}/></button><button aria-label="Previous step" disabled={step===0} onClick={()=>{setPlaying(false);setStep(step-1);}}><SkipBack size={17}/></button><button aria-label={playing?'Pause':'Play'} onClick={()=>{if(!playing&&step===count-1)setStep(0);setPlaying(!playing);}}>{playing?<Pause size={17}/>:<Play size={17}/>}</button><button aria-label="Next step" disabled={step===count-1} onClick={()=>{setPlaying(false);setStep(step+1);}}><SkipForward size={17}/></button><output>Step {step+1} / {count}</output><label>Speed <select value={speed} onChange={e=>setSpeed(+e.target.value)}><option value=".5">0.5×</option><option value="1">1×</option><option value="2">2×</option><option value="4">4×</option></select></label></div>;
}
export function Circle({x,y,r=4,c,stroke}){return <circle cx={x} cy={y} r={r} fill={c} stroke={stroke} strokeWidth={1.7}/>;}
function boundsFor(points,lines,bars){
  const all=[...points.map(({x,y})=>[x,y]),...lines.flatMap(l=>l.points),...bars.map((y,i)=>[i+1,y])];
  if(!all.length)return [-3,3,-3,3];
  const x=all.map(p=>p[0]),y=all.map(p=>p[1]),x0=Math.min(...x),x1=Math.max(...x),y0=bars.length?0:Math.min(...y),y1=Math.max(...y);
  return [x0-.06*(x1-x0||1),x1+.06*(x1-x0||1),y0-.1*(y1-y0||1),y1+.1*(y1-y0||1)];
}
export function Plot({axes=['x','y'],bounds,points=[],query,region,lines=[],segments=[],bars=[],centers=[],contours,onQuery}){
  const uid=React.useId(),W=620,H=330,l=58,r=20,t=16,b=53, dw=W-l-r,dh=H-t-b;
  const [x0,x1,y0,y1]=bounds??boundsFor(points,lines,bars);
  const xp=x=>l+(x-x0)/(x1-x0)*dw,yp=y=>t+(y1-y)/(y1-y0)*dh;
  const gridSize=26;
  const background=useMemo(()=>region?Array.from({length:gridSize**2},(_,i)=>{
    const col=i%gridSize,row=Math.floor(i/gridSize), p=region(x0+(col+.5)*(x1-x0)/gridSize,y1-(row+.5)*(y1-y0)/gridSize);
    return {col,row,p};
  }):[],[region,x0,x1,y0,y1]);
  const contourSegments=useMemo(()=>{
    if(!contours)return [];
    const N=30, values=Array.from({length:N+1},(_,i)=>Array.from({length:N+1},(_,j)=>{
      const x=x0+i*(x1-x0)/N,y=y0+j*(y1-y0)/N;return [x,y,contours.fn(x,y)];
    }));
    return contours.levels.flatMap(level=>{
      const output=[];
      for(let i=0;i<N;i++)for(let j=0;j<N;j++){
        const cell=[values[i][j],values[i+1][j],values[i+1][j+1],values[i][j+1]], hits=[];
        cell.forEach((a,k)=>{const z=cell[(k+1)%4];if((a[2]>=level)!==(z[2]>=level)){const f=(level-a[2])/(z[2]-a[2]);hits.push([a[0]+f*(z[0]-a[0]),a[1]+f*(z[1]-a[1])]);}});
        for(let k=1;k<hits.length;k+=2)output.push({level,p:[hits[k-1],hits[k]]});
      }
      return output;
    });
  },[contours,x0,x1,y0,y1]);
  return <svg className={'plot '+(onQuery?'plot-click':'')} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${axes[1]} by ${axes[0]}`} onClick={e=>{if(!onQuery)return;const pt=e.currentTarget.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const s=pt.matrixTransform(e.currentTarget.getScreenCTM().inverse());if(s.x>=l&&s.x<=W-r&&s.y>=t&&s.y<=H-b)onQuery([x0+(s.x-l)/dw*(x1-x0),y1-(s.y-t)/dh*(y1-y0)]);}}>
    <defs><clipPath id={uid}><rect x={l} y={t} width={dw} height={dh}/></clipPath></defs><rect x={l} y={t} width={dw} height={dh} fill="#f4f8f8" rx="4"/>
    {background.map(({col,row,p},i)=><rect key={i} x={l+col*dw/gridSize} y={t+row*dh/gridSize} width={dw/gridSize+.3} height={dh/gridSize+.3} fill={p<.5?'#72abc2':'#df9c75'} opacity={.12+Math.abs(p-.5)*.44}/>)}
    {Array.from({length:6},(_,i)=>{const x=x0+i*(x1-x0)/5,y=y0+i*(y1-y0)/5;return <g key={i}><path d={`M${xp(x)},${t} V${H-b} M${l},${yp(y)} H${W-r}`} stroke="#abc2c7" opacity=".43"/><text x={xp(x)} y={H-b+16} textAnchor="middle">{pretty(x,1)}</text><text x={l-7} y={yp(y)+4} textAnchor="end">{pretty(y,1)}</text></g>;})}
    <g clipPath={`url(#${uid})`}>
    {[...segments.map(p=>({p,level:null})),...contourSegments].map(({p:[a,z],level},i)=><line key={i} x1={xp(a[0])} y1={yp(a[1])} x2={xp(z[0])} y2={yp(z[1])} stroke={level===null?'#60808a':'#103b50'} opacity={level===0?.88:.56} strokeWidth={level===0?2:1.4} strokeDasharray={level===0?'':'4 3'}/>)}
    {lines.map(({points:p,c},i)=><polyline key={i} points={p.map(([x,y])=>`${xp(x)},${yp(y)}`).join(' ')} stroke={c??'#103b50'} strokeWidth="2.2" fill="none"/>)}
    {bars.map((v,i)=><rect key={i} x={xp(i+1)-Math.min(16,dw/(3*bars.length))} width={Math.min(32,2*dw/(3*bars.length))} y={yp(Math.max(0,v))} height={Math.abs(yp(v)-yp(0))} fill={colors[i%colors.length]}><title>{pretty(v)}</title></rect>)}
    {points.map(({x,y,c=0,special},i)=><Circle key={i} x={xp(x)} y={yp(y)} c={colors[c%colors.length]} r={special?6:3.8} stroke={special?'#153b4b':'#fff'}/>)}
    {centers.map(([x,y],i)=><rect key={i} x={xp(x)-5} y={yp(y)-5} width="10" height="10" fill={colors[i%colors.length]} stroke="#0f3444" strokeWidth="2" transform={`rotate(45 ${xp(x)} ${yp(y)})`}/>)}
    {query&&<Circle x={xp(query[0])} y={yp(query[1])} c="#103b50" stroke="#fff" r={7}/>}</g>
    <text className="axis" x={l+dw/2} y={H-9} textAnchor="middle">{axes[0]}</text><text className="axis" transform={`translate(13 ${t+dh/2}) rotate(-90)`} textAnchor="middle">{axes[1]}</text>
  </svg>;
}
export function Table({heads,rows}){return <div className="table-wrap"><table><thead><tr>{heads.map((x,i)=><th key={i}>{x}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div>;}
export function Confusion({cm}){return <Table heads={['Actual / predicted','Vacant','Occupied']} rows={cm.map((r,i)=>[[ 'Vacant','Occupied'][i],...r])}/>;}
export function useJson(path){
  const [state,set]=useState({data:null,error:null});
  useEffect(()=>{const controller=new AbortController();fetch(path,{signal:controller.signal}).then(r=>{if(!r.ok)throw new Error('Asset unavailable');return r.json();}).then(data=>set({data,error:null})).catch(e=>{if(e.name!=='AbortError')set({data:null,error:e.message});});return()=>controller.abort();},[path]);
  return state;
}
