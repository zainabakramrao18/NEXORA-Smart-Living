import React,{useRef,useEffect,useState} from 'react';
import * as T from 'three';
import {Box,RotateCcw,ZoomIn,ZoomOut} from 'lucide-react';
import {colors} from './experiments.js';
import {pretty} from './ui.jsx';

export function MathScene({data}){
  const canvas=useRef(null), drag=useRef(null), [angle,setAngle]=useState([.62,.53]),[zoom,setZoom]=useState(1);
  useEffect(()=>{
    if(!canvas.current||!data)return;
    const draw=()=>{
      const ele=canvas.current;if(!ele)return;
      const w=ele.clientWidth,h=ele.clientHeight;if(!w||!h)return;
      const d=Math.min(2,window.devicePixelRatio||1);ele.width=w*d;ele.height=h*d;
      const ctx=ele.getContext('2d');ctx.scale(d,d);ctx.clearRect(0,0,w,h);
      const all=[...(data.points??[]).map(p=>p.v),...(data.rows??[]).flat(),...(data.centers??[]),...(data.vectors??[])];
      if(!all.length)return;
      const limits=[0,1,2].map(j=>{const m=Math.min(...all.map(v=>v[j])),M=Math.max(...all.map(v=>v[j]));return [m,M===m?m+1:M];});
      if(data.plane!==undefined){limits[2][0]=Math.min(limits[2][0],data.plane);limits[2][1]=Math.max(limits[2][1],data.plane);}
      const camera=new T.PerspectiveCamera(37,w/h,.1,100);
      camera.position.set(4.6*Math.cos(angle[0])*Math.cos(angle[1]),4.6*Math.sin(angle[0])*Math.cos(angle[1]),4.6*Math.sin(angle[1]));
      camera.up.set(0,0,1);camera.lookAt(0,0,0);camera.updateMatrixWorld();
      const norm=v=>new T.Vector3(...v.map((x,j)=>(x-limits[j][0])/(limits[j][1]-limits[j][0])*1.7-.85)).multiplyScalar(zoom);
      const project=v=>{const a=norm(v).project(camera);return [(a.x+1)*w/2,(1-a.y)*h/2,a.z];};
      const path=(vertices,stroke,fill,width=1)=>{
        const a=vertices.map(project);ctx.beginPath();a.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
        if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
        if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
      };
      const [[a,A],[b,B],[c,C]]=limits;
      const base=[a,b,c];
      for(let i=0;i<=5;i++){
        const x=a+i*(A-a)/5,y=b+i*(B-b)/5;
        path([[x,b,c],[x,B,c]],'#d2e0e1');path([[a,y,c],[A,y,c]],'#d2e0e1');
      }
      if(data.plane!==undefined)path([[a,b,data.plane],[A,b,data.plane],[A,B,data.plane],[a,B,data.plane]],'#b88d60','rgba(224,186,145,.27)');
      const polygons=[];
      data.rows?.slice(1).forEach((row,j)=>row.slice(1).forEach((p,i)=>{const v=[data.rows[j][i],data.rows[j][i+1],p,row[i]];polygons.push({v,z:v.reduce((s,x)=>s+project(x)[2],0)/4});}));
      polygons.sort((a,b)=>b.z-a.z).forEach(({v})=>path(v,'rgba(30,104,121,.22)','rgba(117,190,204,.32)'));
      data.segments?.forEach(p=>path(p,'#a76042'));
      (data.vectors??[]).forEach((p,i)=>{path([[0,0,0],p],colors[i],null,3);const [x,y]=project(p);ctx.fillStyle=colors[i];ctx.font='bold 12px Inter';ctx.fillText('PC'+(i+1),x+4,y-6);});
      const annotations=[{p:[A,b,c],label:data.axes[0],v:A},{p:[a,B,c],label:data.axes[1],v:B},{p:[a,b,C],label:data.axes[2],v:C}];
      annotations.forEach(({p,label,v})=>{path([base,p],'#426573',null,1.6);const [x,y]=project(p);ctx.font='600 11px Inter';ctx.fillStyle='#103b50';ctx.fillText(label+' '+pretty(v,1),Math.min(w-ctx.measureText(label+' '+pretty(v,1)).width-4,Math.max(4,x+4)),Math.max(13,Math.min(h-7,y-6)));});
      const [bx,by]=project(base);ctx.font='10px Inter';ctx.fillStyle='#52707d';ctx.fillText(`(${pretty(a,1)}, ${pretty(b,1)}, ${pretty(c,1)})`,Math.max(4,Math.min(w-85,bx-20)),Math.max(13,Math.min(h-6,by+14)));
      const points=[...(data.points??[]),...(data.centers??[]).map((v,i)=>({v,c:i,centroid:true}))].map(p=>({...p,s:project(p.v)})).sort((a,b)=>b.s[2]-a.s[2]);
      points.forEach(({s:[x,y],c,centroid})=>{ctx.beginPath();ctx.arc(x,y,centroid?6:3.6,0,2*Math.PI);ctx.fillStyle=colors[c%colors.length];ctx.fill();ctx.strokeStyle=centroid?'#103b50':'#fff';ctx.lineWidth=centroid?2:1;ctx.stroke();});
    };
    draw();const resize=new ResizeObserver(draw);resize.observe(canvas.current);return()=>resize.disconnect();
  },[data,angle,zoom]);
  const change=(dx,dy)=>setAngle(([a,b])=>[a+dx,Math.max(-1.25,Math.min(1.35,b+dy))]);
  return <div className="math-scene"><canvas ref={canvas} tabIndex={0} role="img" aria-label={`Rotatable 3D plot: ${data.axes.join(', ')}. Arrow keys rotate. Use zoom buttons below.`} onKeyDown={e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();change(e.key==='ArrowRight'?.13:e.key==='ArrowLeft'?-.13:0,e.key==='ArrowUp'?.13:e.key==='ArrowDown'?-.13:0);}} onPointerDown={e=>{drag.current=[e.clientX,e.clientY];e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={e=>{if(drag.current){change((drag.current[0]-e.clientX)/110,(e.clientY-drag.current[1])/130);drag.current=[e.clientX,e.clientY];}}} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}/><div className="scene-tools"><span><Box size={15}/> Drag to orbit</span><button aria-label="Zoom in" onClick={()=>setZoom(z=>Math.min(1.55,z+.12))}><ZoomIn size={17}/></button><button aria-label="Zoom out" onClick={()=>setZoom(z=>Math.max(.55,z-.12))}><ZoomOut size={17}/></button><button aria-label="Reset camera" onClick={()=>{setAngle([.62,.53]);setZoom(1);}}><RotateCcw size={17}/></button></div></div>;
}
