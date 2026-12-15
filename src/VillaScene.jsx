import React,{useEffect,useRef,useState} from 'react';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {ArrowDown,ArrowLeft,ArrowRight,ArrowUp,Box,Maximize,Minimize,RotateCcw,ShoppingBag,ZoomIn,ZoomOut,Zap} from 'lucide-react';
import {floorY,roomImage,rooms,spaces} from './villa-design.js';
import {makeVilla} from './villa-world.js';
import {devicePower} from './home-state.js';
import {link} from './ui.jsx';

const hotspotCatalog={ac:'climate',lume:'lume',curtains:'curtain',camera:'vision',plug:'plug',battery:'reserve',washer:'washer',master:'lighting',blinds:'drape'};

const empty={};
const views=['Exterior','Cutaway','Dollhouse','Exploded','Walkthrough'];
const levelOptions=['All floors','Ground floor','Upper floor','Roof terrace'];
const limits={near:3.1,far:63};
const up=new T.Vector3(0,1,0);
const skyDay=new T.Color('#dce5e3'),skyNight=new T.Color('#102739');
function pathFor(room,view,level){
  const p=spaces[room];
  if(view==='Walkthrough'){
    const x=p?.x??1,z=p?.z??2.5,y=floorY(p?.level??0);
    return {eye:new T.Vector3(x+(p?.w??4)*.24,y+1.64,z+(p?.d??5)*.37),aim:new T.Vector3(x-.52,y+1.35,z-1.22)};
  }
  if(p&&view!=='Exploded'&&view!=='Exterior'){
    const y=floorY(p.level);
    return {eye:new T.Vector3(p.x+p.w*.49,y+4.15,p.z+p.d*.92),aim:new T.Vector3(p.x,y+.65,p.z)};
  }
  const y=level==='Upper floor'?3.25:level==='Roof terrace'?6.55:0;
  if(view==='Dollhouse')return {eye:new T.Vector3(14,22+y,20),aim:new T.Vector3(0,y+1,1.4)};
  if(view==='Exploded')return {eye:new T.Vector3(23,19+y,28),aim:new T.Vector3(0,4,1)};
  if(view==='Cutaway')return {eye:new T.Vector3(21,17+y,24),aim:new T.Vector3(0,y+1.9,1.3)};
  return {eye:new T.Vector3(18.7,12.3,26),aim:new T.Vector3(0,2.6,2.2)};
}
function showModel(model,{view,level,room,roofOff},delta,instant){
  const filter=levelOptions.indexOf(level)-1;
  const focus=spaces[room]?.level??-2;
  for(let i=0;i<3;i++){
    const isolate=focus>=0&&view!=='Exploded'&&view!=='Exterior'&&level==='All floors';
    const viewVisible=i<2||(!roofOff&&(view==='Exterior'||view==='Exploded'))||filter===2||focus===2;
    model.floors[i].visible=viewVisible&&(filter<0||i===filter)&&(!isolate||i<=focus);
    const target=view==='Exploded'?[0,2.5,4.9][i]:0;
    model.floors[i].position.y=T.MathUtils.lerp(model.floors[i].position.y,target,instant?1:1-Math.exp(-delta*7));
    if(i<2)model.facade[i].visible=view==='Exterior'&&(filter<0||i===filter);
  }
  const displayRoof=!roofOff&&(view==='Exterior'||view==='Exploded'||filter===2||focus===2);
  model.roof.visible=displayRoof&&(filter<0||filter===2);
  model.roof.position.y=model.floors[2].position.y;
  for(const ceiling of model.shell)ceiling.visible=view==='Exterior'||view==='Walkthrough';
  for(const wall of model.slices)if(!wall.userData.height)wall.userData.height=wall.scale.y;
  const mini=view==='Dollhouse'||view==='Cutaway'||view==='Exploded';
  for(const wall of model.slices){
    const h=wall.userData.height;
    wall.scale.y=mini?h*.54:h;
    if(!wall.userData.center)wall.userData.center=wall.position.y;
    wall.position.y=mini?wall.userData.center*.54:wall.userData.center;
  }
}
function animateVilla(model, devices, night, time, dt, instant,animateGarden){
  const byId=new Map(devices.map(device=>[device.id,device]));
  const ease=instant?1:1-Math.exp(-dt*5.6);
  let active=false;
  for(const a of model.animated){
    const d=byId.get(a.id),on=Boolean(d?.on),level=d?d.level/100:0;
    if(a.type==='lamp'||a.type==='screen'){
      const target=on?(a.type==='screen'?1.4:Math.max(.45,2.2*level)):a.ambient?(night?.86:.34):0;
      const m=a.obj.material;
      if(a.type==='screen')m.color.set(on?'#476f86':'#1a2426');
      active||=Math.abs(m.emissiveIntensity-target)>.008;
      m.emissiveIntensity=T.MathUtils.lerp(m.emissiveIntensity,target,ease);
    }else if(a.type==='light'||a.type==='daylight'){
      const target=a.type==='daylight'?(night?0:on?20:2):on?4+29*level*a.base:night?.35:0;
      active||=Math.abs(a.light.intensity-target)>.012;
      a.light.intensity=T.MathUtils.lerp(a.light.intensity,target,ease);
    }else if(a.type==='curtain'){
      const target=d?(on?.19:1):a.targetDefault;
      active||=Math.abs(a.obj.scale.x-target)>.006;
      a.obj.scale.x=T.MathUtils.lerp(a.obj.scale.x,target,ease);
    }else if(a.type==='door'||a.type==='cabinet'){
      const target=on?-1.43:0;
      active||=Math.abs(a.obj.rotation.y-target)>.008;
      a.obj.rotation.y=T.MathUtils.lerp(a.obj.rotation.y,target,ease);
    }else if(a.type==='fan'||a.type==='drum'){
      if(on&&!instant){if(a.type==='fan')a.obj.rotation.y+=dt*d.level*1.8;else a.obj.rotation.z+=dt*5;active=true;}
    }else if(a.type==='water'&&a.obj.userData.shader&&!instant&&animateGarden){
      a.obj.userData.shader.uniforms.waveTime.value=time*.001;active=true;
    }else if(a.type==='bath'){
      a.obj.material.color.set(on?'#7ab6b9':'#9bacab');
    }else if(a.type==='solar'){
      a.obj.material.color.set(on?'#38596e':'#64675f');
    }else if(a.type==='spray'){
      a.obj.visible=on;
      if(on&&!instant){a.obj.scale.y=.27+.13*Math.sin(time*.013+a.obj.position.x);active=true;}
    }else if(a.type==='plant'&&!instant&&animateGarden){
      a.obj.rotation.z=.013*Math.sin(time*.0016+a.phase);active=true;
    }
  }
  return active;
}
function displayHotspots(model,camera,nodes,view,room,enabled){
  const projection=new T.Vector3();
  for(const {marker,key,type} of model.hotspots){
    const element=nodes.get(type+key);if(!element)continue;
    const onRoom=room&&type==='device'&&element.dataset.room===room;
    const roomMarker=type==='room'&&view!=='Walkthrough'&&(!room||room===key)&&(view!=='Exterior'||['Living room','Entrance','Outdoor area','Solar rooftop'].includes(key));
    marker.getWorldPosition(projection).project(camera);
    const visible=enabled&&marker.parent.visible&&(roomMarker||onRoom)&&projection.z>-1&&projection.z<1&&Math.abs(projection.x)<.96&&Math.abs(projection.y)<.88;
    element.hidden=!visible;
    if(visible){element.style.left=((projection.x*.5+.5)*100)+'%';element.style.top=((.5-projection.y*.5)*100)+'%';}
  }
}
export function HouseScene({night=false,room='',styles=empty,devices=[],onRoom,onDevice,catalog=[],isStudio=false}){
  const host=useRef(null), canvasHost=useRef(null),state=useRef(null),current=useRef(null),nodes=useRef(new Map()),actions=useRef({});
  const [view,setView]=useState(isStudio||room?'Cutaway':'Exterior'),[level,setLevel]=useState('All floors'),[roofOff,setRoof]=useState(false),[hot,setHot]=useState(!isStudio),[failed,setFailed]=useState(false),[full,setFull]=useState(false),[model,setModel]=useState(null),[error,setError]=useState('');
  const shownRoom=spaces[room]?room:'Entrance';
  current.current={night,room,view,level,roofOff,hot,devices};
  useEffect(()=>{
    if(!room)return;
    setView(v=>v==='Exterior'?'Cutaway':v);
    setLevel('All floors');
  },[room]);
  useEffect(()=>{
    const mount=canvasHost.current;let renderer;
    try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});}
    catch{setFailed(true);return;}
    renderer.setPixelRatio(Math.min(1.4,window.devicePixelRatio||1));
    renderer.setClearColor(skyDay);
    renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.09;
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
    renderer.domElement.tabIndex=0;
    renderer.domElement.setAttribute('aria-label','3D villa. Drag to look around. In walkthrough mode, use WASD or the navigation buttons to move.');
    mount.appendChild(renderer.domElement);
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.065,140);
    scene.background=skyDay.clone();
    const env=new RoomEnvironment(), generator=new T.PMREMGenerator(renderer);
    const reflection=generator.fromScene(env,.06);scene.environment=reflection.texture;scene.environmentIntensity=.33;env.dispose();generator.dispose();
    const controls=new OrbitControls(camera,renderer.domElement);
    controls.enableDamping=true;controls.zoomToCursor=false;controls.minDistance=limits.near;controls.maxDistance=limits.far;
    controls.maxPolarAngle=Math.PI*.48;controls.enablePan=true;controls.enableZoom=true;
    const initial=pathFor(current.current.room,current.current.view,'All floors');
    camera.position.copy(initial.eye);controls.target.copy(initial.aim);controls.update();
    const hemi=new T.HemisphereLight('#ecf4ff','#92765a',1.55), sun=new T.DirectionalLight('#fff0d9',2.3);
    sun.position.set(-15,22,13);sun.castShadow=true;
    sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:.5,far:66});
    sun.shadow.bias=-.0002;sun.shadow.normalBias=.035;scene.add(hemi,sun);
    const fill=new T.DirectionalLight('#b9dce8',.58);fill.position.set(12,8,-11);scene.add(fill);
    const runtime={scene,camera,controls,renderer,model:null,dirty:true};
    state.current=runtime;
    const fit=()=>{if(!mount.clientWidth||!mount.clientHeight)return;renderer.setSize(mount.clientWidth,mount.clientHeight);camera.aspect=mount.clientWidth/mount.clientHeight;camera.updateProjectionMatrix();runtime.dirty=true;};
    fit();const obs=new ResizeObserver(fit);obs.observe(mount);
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame=0,last=0,visible=true,wants=null,lastKey='',light=0;
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)runtime.dirty=true;});io.observe(mount);
    const aim=new T.Vector3(),right=new T.Vector3(),movedBy=new T.Vector3();
    const keys=new Set(), look=new T.Spherical(), lookVector=new T.Vector3();
    let drag=null;
    const lookDown=e=>{
      if(current.current.view!=='Walkthrough'||e.button!==0)return;
      wants=null;drag=[e.pointerId,e.clientX,e.clientY];
      renderer.domElement.setPointerCapture(e.pointerId);
      renderer.domElement.focus({preventScroll:true});
    };
    const lookMove=e=>{
      if(!drag||drag[0]!==e.pointerId)return;
      look.setFromVector3(lookVector.copy(controls.target).sub(camera.position));
      look.theta-=(e.clientX-drag[1])*.006;
      look.phi=T.MathUtils.clamp(look.phi+(e.clientY-drag[2])*.005,.38,2.52);
      controls.target.copy(camera.position).add(lookVector.setFromSpherical(look));
      camera.lookAt(controls.target);
      drag=[e.pointerId,e.clientX,e.clientY];runtime.dirty=true;
    };
    const endLook=()=>{drag=null;};
    renderer.domElement.addEventListener('pointerdown',lookDown);
    renderer.domElement.addEventListener('pointermove',lookMove);
    renderer.domElement.addEventListener('pointerup',endLook);
    renderer.domElement.addEventListener('lostpointercapture',endLook);
    const move=(direction)=>{
      if(current.current.view!=='Walkthrough')return;
      const space=spaces[current.current.room]??spaces.Entrance;
      camera.getWorldDirection(aim);aim.y=0;aim.normalize();
      right.crossVectors(aim,up).normalize();
      const next=camera.position.clone();
      next.addScaledVector(direction==='left'||direction==='right'?right:aim, (direction==='back'||direction==='left'?-1:1)*.16);
      next.x=T.MathUtils.clamp(next.x,space.x-space.w*.46,space.x+space.w*.46);
      next.z=T.MathUtils.clamp(next.z,space.z-space.d*.45,space.z+space.d*.45);
      movedBy.copy(next).sub(camera.position);camera.position.copy(next);controls.target.add(movedBy);runtime.dirty=true;
    };
    const keyDirection={'w':'forward',ArrowUp:'forward','s':'back',ArrowDown:'back','a':'left',ArrowLeft:'left','d':'right',ArrowRight:'right'};
    const onKey=e=>{
      const k=e.key.length===1?e.key.toLowerCase():e.key;
      if(!keyDirection[k]||current.current.view!=='Walkthrough')return;
      e.preventDefault();if(!e.repeat)move(keyDirection[k]);keys.add(k);
    };
    const onKeyUp=e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key);
    renderer.domElement.addEventListener('keydown',onKey);
    renderer.domElement.addEventListener('keyup',onKeyUp);
    renderer.domElement.addEventListener('blur',()=>keys.clear());
    actions.current={
      move,reset:()=>{lastKey='';runtime.dirty=true;},
      zoom:scale=>{const offset=camera.position.clone().sub(controls.target),d=offset.length();if(d>.01){camera.position.copy(controls.target).addScaledVector(offset,T.MathUtils.clamp(d*scale,limits.near,limits.far)/d);runtime.dirty=true;}}
    };
    const loop=(now)=>{
      frame=requestAnimationFrame(loop);
      if(!visible||now-last<32)return;
      const dt=Math.min(.075,(now-last)/1000);last=now;
      const {room,view,night,level,roofOff,hot,devices}=current.current;
      const key=[room,view,level].join(':');
      if(key!==lastKey){
        lastKey=key;wants=pathFor(room,view,level);
        controls.enabled=view!=='Walkthrough';
        controls.enablePan=view!=='Walkthrough';controls.enableZoom=view!=='Walkthrough';
        controls.minDistance=view==='Walkthrough'?.25:limits.near;controls.maxDistance=view==='Walkthrough'?4.5:limits.far;
        controls.maxPolarAngle=view==='Walkthrough'?Math.PI*.72:Math.PI*.48;
        runtime.dirty=true;
      }
      const instant=media.matches;
      if(wants){
        const weight=instant?1:1-Math.exp(-dt*8.7);
        camera.position.lerp(wants.eye,weight);controls.target.lerp(wants.aim,weight);
        runtime.dirty=true;
        if(camera.position.distanceToSquared(wants.eye)+controls.target.distanceToSquared(wants.aim)<.0001){camera.position.copy(wants.eye);controls.target.copy(wants.aim);wants=null;}
      }
      for(const k of keys)move(keyDirection[k]);
      const target=night?1:0;
      const changing=Math.abs(light-target)>.005;
      if(changing||runtime.dirty){
        light=T.MathUtils.lerp(light,target,instant?1:1-Math.exp(-dt*4));scene.background.copy(skyDay).lerp(skyNight,light);
        sun.intensity=T.MathUtils.lerp(2.65,.15,light);hemi.intensity=T.MathUtils.lerp(1.23,.39,light);fill.intensity=T.MathUtils.lerp(.45,.18,light);scene.environmentIntensity=T.MathUtils.lerp(.43,.26,light);
      }
      const house=runtime.model;
      let moving=false;
      if(house){showModel(house,{view,level,room,roofOff},dt,instant);moving=animateVilla(house,devices,night,now,dt,instant,view!=='Walkthrough'||room==='Outdoor area'||room==='Balcony');}
      let changed=false;
      if(view==='Walkthrough')camera.lookAt(controls.target);else changed=controls.update();
      if(house){house.root.updateMatrixWorld(true);displayHotspots(house,camera,nodes.current,view,room,hot);}
      if(moving||changed||changing||runtime.dirty){
        if(runtime.dirty&&house)renderer.shadowMap.needsUpdate=true;
        renderer.render(scene,camera);runtime.dirty=false;
      }
    };
    frame=requestAnimationFrame(loop);
    const lost=e=>{e.preventDefault();setFailed(true);};
    renderer.domElement.addEventListener('webglcontextlost',lost);
    return()=>{cancelAnimationFrame(frame);obs.disconnect();io.disconnect();controls.dispose();reflection.dispose();renderer.dispose();renderer.domElement.remove();state.current=null;};
  },[]);
  useEffect(()=>{
    const runtime=state.current;
    if(!runtime)return;
    let villa;
    const before=new Set(runtime.scene.children);
    try{
      villa=makeVilla(runtime.scene,styles);
      runtime.model=villa;runtime.dirty=true;setModel(villa);setFailed(false);
      if(isStudio&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        runtime.renderer.domElement.animate([{opacity:.68},{opacity:1}],{duration:280,easing:'ease-out'});
      }
    }catch(e){
      for(const child of runtime.scene.children.slice())if(!before.has(child))runtime.scene.remove(child);
      setFailed(true);setModel(null);console.warn('Villa renderer:',e);
    }
    return()=>{if(villa){if(runtime.model===villa)runtime.model=null;villa.dispose();}};
  },[styles,isStudio]);
  useEffect(()=>{if(state.current)state.current.dirty=true;},[night,room,roofOff,hot,level,view,devices]);
  useEffect(()=>{
    const listener=()=>setFull(document.fullscreenElement===host.current);
    document.addEventListener('fullscreenchange',listener);
    return()=>document.removeEventListener('fullscreenchange',listener);
  },[]);
  const chooseView=mode=>{
    if(mode==='Exterior'){onRoom?.('');setLevel('All floors');setRoof(false);}
    if(mode==='Walkthrough'&&!room){onRoom?.('Entrance');setLevel('All floors');}
    setView(mode);
  };
  const fullToggle=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await host.current.requestFullscreen();}
    catch{setError('Fullscreen is unavailable in this browser.');}
  };
  return <div className={'villa-viewer '+(night?'is-night':'')} ref={host}>
    <div className="villa-toolbar" aria-label="3D views">
      <div className="villa-views">{views.filter(v=>!isStudio||v==='Cutaway'||v==='Walkthrough').map(v=><button key={v} type="button" disabled={failed} aria-pressed={view===v} onClick={()=>chooseView(v)}>{v}</button>)}</div>
      <div className="villa-view-actions">
        {!isStudio&&<label><span className="sr-only">Floor view</span><select aria-label="Floor view" disabled={failed} value={level} onChange={e=>{onRoom?.('');setLevel(e.target.value);if(e.target.value!=='All floors')setView('Dollhouse');}}>{levelOptions.map(l=><option key={l}>{l}</option>)}</select></label>}
        {view!=='Walkthrough'&&<><button type="button" title="Zoom in" aria-label="Zoom in" onClick={()=>actions.current.zoom?.(.83)} disabled={failed}><ZoomIn size={16}/></button><button type="button" title="Zoom out" aria-label="Zoom out" onClick={()=>actions.current.zoom?.(1.2)} disabled={failed}><ZoomOut size={16}/></button></>}
        <button type="button" title="Reset camera" aria-label="Reset camera" onClick={()=>actions.current.reset?.()} disabled={failed}><RotateCcw size={16}/></button>
        <button type="button" title={full?'Exit fullscreen':'Fullscreen'} aria-label={full?'Exit fullscreen':'Fullscreen'} onClick={fullToggle}>{full?<Minimize size={16}/>:<Maximize size={16}/>}</button>
      </div>
    </div>
    <div className="villa-stage">
      <div className="house-scene" ref={canvasHost} aria-label="Interactive architectural model"/>
      {failed&&<div className="villa-static"><img src={room?roomImage(room):'/media/villa/hero.webp'} alt="Architectural concept rendering"/><div className="house-fallback" style={{display:'flex'}}>{rooms.map(r=><button key={r} aria-pressed={room===r} onClick={()=>onRoom?.(r)}>{r}</button>)}</div></div>}
      {!failed&&model?.hotspots.map(({key,type,label})=>{
        const d=type==='device'?devices.find(v=>v.id===key):null;
        if(type==='device'&&!d&&key!=='cabinet')return null;
        const product=catalog.find(item=>item.id===hotspotCatalog[key]);
        const control=<button type="button" aria-label={type==='room'?'Enter '+label:label} title={d?label+' · '+Math.round(devicePower(d))+' W estimated':label} onClick={()=>type==='room'?onRoom?.(key):onDevice?.(key)}>{type==='room'?key:<><Zap size={13}/><span>{d?.name??'Cabinet'}</span></>}</button>;
        return <div hidden key={type+key} ref={el=>{if(el)nodes.current.set(type+key,el);else nodes.current.delete(type+key);}} className={'villa-hotspot '+(type==='room'?'room-pin':'device-pin')} data-room={d?.room??(key==='cabinet'?'Kitchen':'')}>{control}{product&&<a href={link('store/'+product.id)} aria-label={'Shop '+product.name} title={'Shop '+product.name}><ShoppingBag size={13}/></a>}</div>;

      })}
      <div className="villa-stage-tag"><Box size={15}/>{failed?'Architectural concept':view==='Walkthrough'?shownRoom+' · eye level':(room||view)+' · interactive 3D'}</div>
      {!failed&&view==='Walkthrough'&&<div className="villa-dpad">{[['left','Move left',ArrowLeft],['forward','Move forward',ArrowUp],['back','Move back',ArrowDown],['right','Move right',ArrowRight]].map(([id,label,Icon])=><button key={id} title={label} aria-label={label} onClick={()=>actions.current.move?.(id)}><Icon size={19}/></button>)}</div>}
    </div>
    <div className="villa-controls">
      <span>{failed?'WebGL unavailable. Use the room photography and simulated controls.':view==='Walkthrough'?'Drag to look. Use WASD or the arrows to move within the room.':'Drag to rotate · right-drag to pan · scroll to zoom'}</span>
      {!failed&&<div className="villa-controls-actions"><button aria-pressed={hot} onClick={()=>setHot(v=>!v)}>Hotspots</button>{!isStudio&&<button aria-pressed={roofOff} onClick={()=>setRoof(v=>!v)}>{roofOff?'Restore roof':'Remove roof'}</button>}</div>}
    </div>
    {error&&<p role="status">{error}</p>}
  </div>;
}
