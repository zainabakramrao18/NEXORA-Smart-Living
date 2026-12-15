import React,{useRef,useEffect,useState} from 'react';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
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

export const rooms=['Living room','Master bedroom','Secondary bedroom','Kitchen','Dining room','Home office','Bathroom','Entrance','Outdoor area','Solar rooftop'];
const placements={
  'Living room':[-3.35,0,2.1],'Master bedroom':[-3.35,3.2,-2.2],'Secondary bedroom':[2.75,3.2,-2.2],
  'Kitchen':[3.5,0,-2.2],'Dining room':[-3.1,0,-2.2],'Home office':[2.75,3.2,2.2],
  'Bathroom':[-3.35,3.2,2.2],'Entrance':[3.25,0,2.15],'Outdoor area':[0,0,7],'Solar rooftop':[1.4,6.35,-1.4]
};
const wall='#e7ddd0', exterior='#edebe1', wood='#977557', dark='#283e40', water='#78b4c0';
export const baseStyle={wall:'#e7ddd0',fabric:'#d8c6af',floor:'#b59875',light:'#fff2d1',brightness:78,offset:0,rotation:0,plant:true,rug:true,art:true,mirror:false,curtains:true,material:'Linen',layout:'Low profile',pattern:'Plain',deviceOffset:0};
function houseModel(scene,night,selected,styles,devices,progress){
  const root=new T.Group();scene.add(root);
  const meshes=[];
  const box=(x,y,z,w,h,d,color,{r=0,rough=.83,opacity=1,part=root,glow=0}={})=>{
    const mat=new T.MeshStandardMaterial({color,roughness:rough,transparent:opacity<1,opacity,emissive:color,emissiveIntensity:glow});
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.rotation.y=r;m.castShadow=opacity===1;m.receiveShadow=true;part.add(m);return m;
  };
  const cyl=(x,y,z,r1,r2,h,col,part=root)=>{
    const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,16),new T.MeshStandardMaterial({color:col,roughness:.84}));
    o.position.set(x,y,z);o.castShadow=true;part.add(o);return o;
  };
  const tree=(x,y,z,scale=1,part=root)=>{
    cyl(x,y+.53*scale,z,.065*scale,.12*scale,1.05*scale,'#795a3f',part);
    [[0,1,0,.48],[.23,.85,.08,.34],[-.18,.93,.11,.36],[0,1.28,-.08,.38]].forEach(([a,b,c,r])=>{
      const p=new T.Mesh(new T.IcosahedronGeometry(r*scale,2),new T.MeshStandardMaterial({color:night?'#33483f':'#547c50',roughness:.94}));p.scale.y=1.28;p.position.set(x+a*scale,y+b*scale,z+c*scale);p.castShadow=true;part.add(p);
    });
  };
  box(0,-.49,0,24,.5,22,night?'#182b33':'#d8dec5');box(0,-.18,0,15,.26,12,'#c6b598');
  box(0,-.01,0,12.65,.19,9.05,'#eeebe1');box(-6.6,-.05,5.6,2.5,.08,5.5,'#d0b99a');
  box(4.55,-.07,7.4,5.6,.15,2.7,'#eff0e5');box(4.5,.025,7.4,5.2,.045,2.38,night?'#236681':water,{rough:.2});
  for(let i=0;i<14;i++)box(-5.9+i*.38,-.02,5.65,.33,.1,1.28,'#d8c6af');
  [[-8,4,1.4],[8,3,1.5],[-7,-6,1.75],[6,-6,1.6],[-7,1,.8],[8,7,.96],[-3,8,.67]].forEach(([x,z,s])=>tree(x,0,z,s));
  for(let i=0;i<9;i++){tree(-8+i*2,0,-7,.6);}
  const visible=Boolean(selected)||progress>.68;
  for(const [room,[x,y,z]] of Object.entries(placements)){
    const upper=y===3.2;
    if(room==='Outdoor area'||room==='Solar rooftop')continue;
    if(selected&&selected!=='Solar rooftop'&&selected!=='Outdoor area'&&y>placements[selected][1])continue;
    const part=new T.Group();part.position.set(x,y,z);root.add(part);const s=styles[room]??baseStyle;
    const active=devices.filter(d=>d.room===room&&d.on);
    const lightOn=active.find(d=>d.kind==='light');
    const localDevices=devices.filter(d=>d.room===room);
    const floorColor=s.floor;
    box(0,.03,0,5.6,.13,4.18,floorColor,{part});
    for(let i=0;i<12;i++)box(-2.62+i*.46,.1,0,.016,.01,4.12,'#796a54',{part,opacity:.35});
    const outline=visible?(room===selected?1.5:1):2.88;
    box(0,outline/2,-2.06,5.6,outline,.14,s.wall,{part});
    box(-2.75,outline/2,0,.13,outline,4.2,s.wall,{part});
    if(s.pattern!=='Plain')for(let i=0;i<11;i++)box(-2.6+i*.48,outline/2,-1.972,s.pattern==='Vertical slats'?.06:.23,outline*.94,.028,wood,{part,opacity:.55});
    if(s.art){box(.68,Math.min(1.9,outline*.76),-1.965,1.14,.62,.047,wood,{part});box(.68,Math.min(1.9,outline*.76),-1.934,1.04,.52,.018,s.finishes?.Accessories==='Accent finish'?'#bd8f66':'#a7b4a7',{part});}
    if(s.mirror)box(-.8,Math.min(1.6,outline*.68),-1.959,.8,.9,.057,'#96c5d0',{part,rough:.18});
    if(s.rug)box(.1,.12,.46,3.6,.033,2.36,s.fabric,{part});
    if(s.plant){cyl(2.15,.23,-1.54,.21,.16,.33,'#b07861',part);tree(2.15,.35,-1.54,.52,part);}
    if(s.curtains){const curtain=active.find(d=>d.kind==='curtain');for(let i=0;i<6;i++)box(2.48,.76,-1.16+i*(curtain?.level>20?.12:.36),.07,1.3,.21,s.fabric,{part});}
    const fg=new T.Group();fg.position.x=s.offset;fg.rotation.y=s.rotation*Math.PI/180;part.add(fg);
    const fabric=s.fabric, finish=(name, base)=>s.finishes?.[name]==='Accent finish'?'#8e6557':base, rough=s.material==='Leather'?.53:s.material==='Velvet'?.94:.81;
    const table=(xx,zz,ww,dd,hh=.69)=>{box(xx,hh,zz,ww,.11,dd,finish('Tables',wood),{part:fg});for(const dx of [-1,1])for(const dz of [-1,1])box(xx+dx*(ww*.41),hh/2,zz+dz*(dd*.41),.09,hh,.09,dark,{part:fg});};
    const seat=(xx,zz)=>{box(xx,.41,zz,.56,.15,.59,finish('Chairs',fabric),{part:fg,rough});box(xx,.69,zz-.23,.56,.5,.11,fabric,{part:fg});for(const dx of [-1,1])for(const dz of [-1,1])box(xx+dx*.2,.22,zz+dz*.2,.055,.35,.055,wood,{part:fg});};
    if(room.includes('bedroom')){
      box(-.4,.39,.24,2.32,.53,2.08,wood,{part:fg});box(-.4,.69,.24,2.23,.32,2.08,'#f5efe2',{part:fg});box(-.4,.94,-.88,2.42,.81,.14,fabric,{part:fg});
      box(-.4,.865,.61,2.24,.12,1.32,finish('Bed',fabric),{part:fg,rough});for(const p of [-.9,.1])box(p,.91,-.46,.72,.22,.41,'#f9f8ec',{part:fg}); table(-1.99,-.76,.48,.49,.65);
    }else if(room==='Living room'){
      const h=s.layout==='High back'?.78:.56;box(-.55,.43,-.42,2.91,.45,1.04,finish('Sofa',fabric),{part:fg,rough});box(-.55,.68+h*.25,-.87,2.92,h,.2,fabric,{part:fg,rough});
      for(const xx of [-1.95,.82])box(xx,.64,-.39,.2,.33,1.1,fabric,{part:fg});for(let i=0;i<3;i++)box(-1.45+i*.88,.68,-.4,.81,.13,.74,'#e7d8c4',{part:fg});
      if(s.layout==='Sectional')box(.6,.42,.4,.73,.44,1.2,fabric,{part:fg});
      table(-.55,1.04,1.27,.59,.42);seat(1.74,.61);
    }else if(room==='Kitchen'){
      box(-.45,.51,-1.49,3.94,.88,.66,finish('Cabinets',fabric),{part:fg});box(-.45,.99,-1.49,4.02,.12,.71,'#ebe7db',{part:fg});box(.25,.48,.45,2.1,.75,.88,fabric,{part:fg});box(.25,.93,.45,2.3,.12,.94,wood,{part:fg});
    }else if(room==='Dining room'){table(0,.1,2.3,1);seat(-.67,1);seat(.65,1);seat(-.7,-.8);seat(.65,-.8);}
    else if(room==='Home office'){table(-.25,-.2,2.05,.8);seat(-.25,.82);box(-.25,1.06,-.3,.8,.47,.07,dark,{part:fg});}
    else if(room==='Bathroom'){box(-.65,.33,-.63,2.55,.62,1.24,'#f7f5ee',{part:fg});box(-.65,.65,-.63,1.95,.04,.77,'#a6c9ce',{part:fg});cyl(1.55,.38,-.65,.32,.28,.61,'#fff',fg);}
    else{table(-.55,-.8,1.6,.51,.58);seat(-.5,.86);}
    if(night||lightOn){
      const illumination=new T.PointLight(s.light,lightOn?(1+s.brightness/31)*lightOn.level/100:.13,7);illumination.position.set(0,1.95,0);part.add(illumination);
    }
    cyl(.06,2.03,.08,.22,.28,.14,lightOn?s.light:'#a5a69b',part);
    localDevices.filter(d=>d.kind!=='light'&&d.kind!=='curtain').slice(0,5).forEach((d,i)=>{
      const dx=-1.86+i*.77+s.deviceOffset;
      const body=box(dx,.54,1.79,.39,.31,.19,d.on?'#466671':'#918c83',{part});
      box(dx,.55,1.899,.18,.059,.019,d.on?'#9be4af':'#aa795e',{part,glow:d.on?.8:0});
      body.userData.device=d.id;meshes.push(body);
    });
    const lamp=box(.06,1.96,.08,.25,.04,.24,lightOn?'#fff6c1':'#747773',{part,glow:lightOn?1.25*lightOn.level/100:0});
    if(localDevices.find(d=>d.kind==='light')){lamp.userData.device=localDevices.find(d=>d.kind==='light').id;meshes.push(lamp);}
    const marker=box(0,.19,1.68,.28,.06,.28,room===selected?'#d18c5f':'#80a7ac',{part,glow:.22});
    marker.userData.room=room;meshes.push(marker);
  }
  const cameraDevice=devices.find(d=>d.kind==='camera');
  if(cameraDevice){
    cyl(7,.8,4,.038,.072,1.6,dark);
    const marker=box(7,1.65,4,.32,.16,.26,cameraDevice.on?'#7ca99e':'#988473');
    marker.userData.device=cameraDevice.id;meshes.push(marker);
  }
  if(!visible||selected==='Solar rooftop'){
    box(-.35,3.04,0,12.2,.28,8.7,exterior);box(-.35,6.23,0,12.18,.24,8.82,exterior);
    box(-.45,6.39,-3.95,12.35,.31,.16,exterior);box(-6.49,6.39,0,.19,.31,8.1,exterior);
    for(const yy of [1.49,4.66]){
      for(let i=0;i<11;i++){const g=box(-5.9+i*1.04,yy,4.18,.92,2.4,.07,night?'#ca9c66':'#84aeb6',{rough:.27,opacity:.34,glow:night?.24:0});g.castShadow=false;box(-6.39+i*1.04,yy,4.24,.07,2.51,.1,dark);}
      for(let i=0;i<7;i++){box(5.59,yy,-3.84+i*1.15,.08,2.37,1.05,night?'#d5a27b':'#8eb2ba',{rough:.32,opacity:.33});box(5.65,yy,-4.43+i*1.15,.12,2.4,.069,dark);}
    }
    box(5.81,1.57,-2.89,.46,3.13,.96,wood);
    for(let i=0;i<22;i++)box(5.8,1.64,-3.4+i*.095,.48,2.63,.042,'#b38c64');
    box(-1.26,6.52,.6,3.75,.34,1.8,'#d8c6af');
    for(let j=0;j<3;j++)for(let i=0;i<5;i++){
      const solar=devices.find(d=>d.kind==='solar');
      const panel=box(.6+i*.83,6.49,-3.39+j*.66,.76,.064,.57,solar?.on===false?'#626975':'#254b65',{rough:.26});panel.rotation.x=-.13;
      if(solar){panel.userData.device=solar.id;meshes.push(panel);}
      for(let l=1;l<4;l++)box(.6+i*.83-.38+l*.19,6.538,-3.39+j*.66,.009,.006,.56,'#789ae1');
    }
  }
  return {root,meshes};
}
export function HouseScene({night=false,room='',styles={},devices=[],onRoom,onDevice,hero=false,progress=0}){
  const host=useRef(null), state=useRef(null), markerRef=useRef(null), latest=useRef({}),[failed,setFailed]=useState(false);
  latest.current={night,room,progress,onRoom,onDevice};
  useEffect(()=>{
    const el=host.current;if(!el)return;
    let renderer;
    try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}
    catch{setFailed(true);return;}
    renderer.setPixelRatio(Math.min(1.7,window.devicePixelRatio));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
    renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.39;el.appendChild(renderer.domElement);
    const scene=new T.Scene(), camera=new T.PerspectiveCamera(36,1,.1,115);camera.position.set(20,16,25);
    const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,2,0);controls.enableDamping=true;controls.enablePan=false;controls.enableZoom=!hero;controls.enableRotate=!hero;controls.minDistance=3.5;controls.maxDistance=54;controls.maxPolarAngle=1.49;controls.update();
    const ambient=new T.HemisphereLight('#e1f4ff','#a7866f',2.25);scene.add(ambient);
    const sun=new T.DirectionalLight('#fff0d8',3.05);sun.position.set(-10,18,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,far:55});sun.shadow.bias=-.00045;sun.shadow.normalBias=.035;scene.add(sun);
    const fill=new T.DirectionalLight('#bde1ef',.6);fill.position.set(7,10,-8);scene.add(fill);
    const runtime={scene,controls,camera,renderer,dirty:true};
    state.current=runtime;
    const fit=()=>{if(!el.clientWidth||!el.clientHeight)return;renderer.setSize(el.clientWidth,el.clientHeight);camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix();runtime.dirty=true;};fit();
    const observer=new ResizeObserver(fit);observer.observe(el);
    let raf,lastRoom=null,lastNight,lastProgress,animation=null,idle=0,intersect=true,previousDraw=0;
    const view=new IntersectionObserver(([entry])=>{intersect=entry.isIntersecting;if(intersect)runtime.dirty=true;});view.observe(el);
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const draw=(now=0)=>{
      raf=requestAnimationFrame(draw);
      if(!intersect||now-previousDraw<31)return;
      const elapsed=Math.min(80,now-previousDraw);
      previousDraw=now;
      const {night,room,progress}=latest.current;
      if(night!==lastNight){
        lastNight=night;
        ambient.intensity=night?.7:2.24;sun.intensity=night?.39:3.04;sun.color.set(night?'#a5baff':'#fff0d8');
        runtime.dirty=true;
      }
      if(hero&&(!reduced||lastProgress!==progress)){
        lastProgress=progress;
        idle+=reduced?0:elapsed*.00008;
        const q=.76+idle+progress*.69, distance=24-progress*8.2;
        camera.position.set(Math.sin(q)*distance,12.6-progress*5.7,Math.cos(q)*distance);
        controls.target.set(0,1.9-progress*.45,0);
        runtime.dirty=true;
      }else if(!hero&&room!==lastRoom){
        lastRoom=room;
        if(room){const [x,y,z]=placements[room];animation={end:new T.Vector3(x+4.6,y+4.9,z+5.1),focus:new T.Vector3(x,y+.69,z),frames:reduced?1:55};}
        else animation={end:new T.Vector3(19,14,21),focus:new T.Vector3(0,2,0),frames:reduced?1:55};
      }
      if(animation){
        const scale=animation.frames===1?1:.095;
        camera.position.lerp(animation.end,scale);controls.target.lerp(animation.focus,scale);
        runtime.dirty=true;
        if(--animation.frames<=0)animation=null;
      }
      const moved=controls.update();
      if(runtime.dirty||moved){renderer.render(scene,camera);runtime.dirty=false;}
    };draw();
    let start;const ray=new T.Raycaster(),v=new T.Vector2();
    const down=e=>{start=[e.clientX,e.clientY];};
    const up=e=>{if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>6)return;const b=renderer.domElement.getBoundingClientRect();v.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(v,camera);const hit=ray.intersectObjects(markerRef.current?.meshes??[])[0]?.object.userData;if(hit?.device)latest.current.onDevice?.(hit.device);if(hit?.room)latest.current.onRoom?.(hit.room);};
    renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointerup',up);
    const lost=e=>{e.preventDefault();setFailed(true);};renderer.domElement.addEventListener('webglcontextlost',lost);
    return()=>{cancelAnimationFrame(raf);observer.disconnect();view.disconnect();controls.dispose();renderer.dispose();renderer.domElement.remove();state.current=null;};
  },[hero]);
  const cut=progress>.68;
  useEffect(()=>{
    const s=state.current;if(!s)return;
    const existing=new Set(s.scene.children);
    let model;
    try{model=houseModel(s.scene,night,room,styles,devices,cut?1:0);}
    catch(error){
      for(const child of [...s.scene.children])if(!existing.has(child)){
        s.scene.remove(child);
        child.traverse(obj=>{obj.geometry?.dispose();obj.material?.dispose();});
      }
      console.warn('NEXORA fell back to the interactive room grid.',error);
      markerRef.current=null;
      setFailed(true);
      return;
    }
    markerRef.current=model;
    s.renderer.shadowMap.needsUpdate=true;
    s.dirty=true;
    return()=>{s.scene.remove(model.root);model.root.traverse(obj=>{obj.geometry?.dispose();obj.material?.dispose();});};
  },[night,room,styles,devices,cut,hero]);
  return <div className={'house-scene '+(night?'night':'')} ref={host} aria-label="Interactive architectural model">{failed&&<div className="house-fallback" style={{display:'grid'}}>{rooms.map(r=><button key={r} onClick={()=>onRoom?.(r)} className={room===r?'selected':''} style={{background:styles[r]?.floor??'#d8c6af'}}>{r}<small>{devices.filter(d=>d.room===r&&d.on).length} active devices</small></button>)}</div>}</div>;
}
