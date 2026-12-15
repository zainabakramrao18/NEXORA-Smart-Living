import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {spaces, floorY, normalizeStyle} from './villa-design.js';

const palette={stone:'#d5c6b0',wall:'#e8ddcb',wood:'#72503c',bronze:'#584538',black:'#292923',linen:'#e6dac8',glass:'#a4c6cb',leaf:'#66704a',water:'#397a84'};
function surfaceTexture(kind){
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d');
  let seed=123+kind.length;const rng=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
  ctx.fillStyle='#eee';ctx.fillRect(0,0,128,128);
  const data=ctx.getImageData(0,0,128,128);
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
    const i=(y*128+x)*4;
    let v;
    if(kind==='wood')v=219+14*Math.sin(x*.53+2*Math.sin(y/25))+7*Math.cos(x*1.27+y*.09)+rng()*14;
    else if(kind==='stone')v=233+7*Math.sin(y*.25+4*Math.sin(x*.03))+5*Math.cos(y*.69+x*.052)+rng()*9;
    else v=220+((x%3===0||y%3===0)?-9:9)+rng()*17;
    data.data[i]=data.data[i+1]=data.data[i+2]=Math.max(0,Math.min(255,v));data.data[i+3]=255;
  }
  ctx.putImageData(data,0,0);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex;
}
export function makeVilla(scene,styles){
  const root=new T.Group(),floors=[new T.Group(),new T.Group(),new T.Group()],facade=[new T.Group(),new T.Group()],roof=new T.Group(),garden=new T.Group();
  scene.add(root);root.add(garden,...floors,...facade,roof);
  const textures={stone:surfaceTexture('stone'),wood:surfaceTexture('wood'),fabric:surfaceTexture('fabric')};
  const relief=Object.fromEntries(Object.entries(textures).map(([kind,texture])=>{
    const bump=texture.clone();bump.colorSpace=T.NoColorSpace;bump.needsUpdate=true;
    return [kind,bump];
  }));
  const materials=new Map(),geometry=new Map(),animated=[],hotspots=[],shell=[],slices=[];
  let parent=garden;
  const mat=(color,kind='plain',glow=0)=>{
    const k=color+kind+glow;
    if(!materials.has(k)){
      const m=new T.MeshStandardMaterial({
        color,map:textures[kind]??null,bumpMap:relief[kind]??null,
        bumpScale:kind==='stone'?.026:kind==='wood'?.018:.012,
        roughness:kind==='metal'?.35:kind==='water'?.19:kind==='wood'?.58:kind==='fabric'?.94:.79,
        metalness:kind==='metal'?.52:kind==='water'?.25:0,emissive:glow?color:'#000000',emissiveIntensity:glow
      });
      if(kind==='glass'){m.transparent=true;m.opacity=.23;m.depthWrite=false;m.roughness=.18;m.side=T.DoubleSide;}
      materials.set(k,m);
    }
    return materials.get(k);
  };
  const geom=(type,args)=>{
    const key=type+':'+args.join(',');
    if(!geometry.has(key)){
      geometry.set(key,type==='round'?new RoundedBoxGeometry(...args,2,Math.min(.15,...args.map(v=>v*.45))):type==='ellipsoid'?new T.SphereGeometry(1,20,14):type==='cylinder'?new T.CylinderGeometry(...args,18):new T.BoxGeometry(...args));
    }
    return geometry.get(key);
  };
  function mesh(g,m,x,y,z,shadow=true){
    const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o;
  }
  const box=(x,y,z,w,h,d,color,kind='plain')=>mesh(geom('box',[w,h,d]),mat(color,kind),x,y,z,kind!=='glass');
  const round=(x,y,z,w,h,d,color,kind='fabric')=>mesh(geom('round',[w,h,d]),mat(color,kind),x,y,z);
  const ellipse=(x,y,z,w,h,d,color,kind='plain')=>{const m=mesh(geom('ellipsoid',[]),mat(color,kind),x,y,z);m.scale.set(w/2,h/2,d/2);return m;};
  const cyl=(x,y,z,a,b,h,color,kind='wood')=>mesh(geom('cylinder',[a,b,h]),mat(color,kind),x,y,z);
  const led=(x,y,z,w,h,d,color='#ffe5bc')=>{const obj=box(x,y,z,w,h,d,color);obj.material=mat(color,'plain',1.6).clone();materials.set(obj.uuid,obj.material);return obj;};
  const group=(x,y,z,fn)=>{
    const previous=parent,p=new T.Group();p.position.set(x,y,z);previous.add(p);parent=p;fn(p);parent=previous;return p;
  };
  function plant(x,y,z,scale=1,tree=false){
    return group(x,y,z,g=>{
      g.scale.setScalar(scale);
      if(!tree)cyl(0,.14,0,.23,.15,.28,'#8d715b','stone');
      for(let i=0;i<4;i++){
        const stem=cyl((i-1.5)*.066,.46+i*.11,0,.018,.035,.9+i*.15,palette.wood);
        stem.rotation.z=(i-1.5)*.18;
      }
      for(let i=0;i<(tree?19:10);i++){
        const alpha=i*2.4,r=tree?.63:.24,height=(tree?1.5:.56)+(i%6)*(tree?.155:.105);
        const leaf=ellipse(r*Math.cos(alpha),height,r*Math.sin(alpha),tree?.83:.41,tree?.45:.23,tree?.48:.28,['#697654','#79825b','#454e32','#8a8860'][i%4]);
        leaf.rotation.y=alpha;leaf.rotation.z=.3*Math.sin(i);
      }
      if(tree)animated.push({type:'plant',obj:g,phase:x+z});
    });
  }
  function table(x,y,z,w,d,s,oval=true){
    if(oval)ellipse(x,y,z,w,.17,d,s.wood,'wood');
    else round(x,y,z,w,.105,d,s.wood,'wood');
    for(const dx of [-1,1]) {
      const leg=cyl(x+dx*w*.26,y*.48,z,.125,.19,y*.86,s.metal,'metal');leg.rotation.z=-dx*.12;
    }
  }
  function chair(x,z,s,rotation=0,office=false){
    const g=group(x,0,z,()=>{
      const h=office?.43:.48;
      round(0,h,0,.62,.18,.59,s.fabric);
      round(0,h+.27,-.25,.62,s.finishes.Chairs==='Upholstered'?.68:.51,.16,s.fabric);
      if(office){
        cyl(0,.24,0,.065,.075,.38,s.metal,'metal');
        for(let i=0;i<5;i++){const leg=round(.15*Math.sin(i*1.256),.075,.15*Math.cos(i*1.256),.09,.075,.33,s.metal,'metal');leg.rotation.y=i*1.256;}
      } else for(const dx of [-1,1])for(const dz of [-1,1])cyl(dx*.22,.20,dz*.20,.035,.05,.4,s.wood);
    });
    g.rotation.y=rotation;
  }
  function sofa(x,z,s,angle=0,size=1){
    const g=group(x,.035,z,g=>{
      g.scale.setScalar(size);
      const curved=['Curved','Sculptural'].includes(s.layout);
      const n=s.finishes.Sofa==='Deep lounge'?4:3;
      const behind=s.layout==='High back'?.87:.66;
      round(0,.22,0,n*.74,.37,1.04,s.fabric);
      for(let i=0;i<n;i++){
        const a=i-(n-1)/2, curve=curved?a*a*.12:0,bend=curved?-a*.16:0;
        const seat=round(a*.73,.43,curve,.77,.26,1.03,s.fabric,s.material==='Leather'?'plain':'fabric');
        seat.rotation.y=bend;
        const back=round(a*.73,behind,curve-.42,.77,.6,.24,s.fabric);back.rotation.y=bend;
        if(i!==1){const pillow=round(a*.73,.68,curve-.25,.42,.36,.16,i%2?s.wood:'#d9c7ad');pillow.rotation.z=a*.16;}
      }
      for(const v of [-1,1])round(v*(n*.36+.07),.57,curved?.16:0,.29,.49,.91,s.fabric);
    });
    g.rotation.y=angle;return g;
  }
  const tag=(label,type,key,x,y,z)=>{const marker=new T.Object3D();marker.position.set(x,y,z);parent.add(marker);hotspots.push({label,type,key,marker});};
  function device(id,type,obj,light,extras={}){animated.push({id,type,obj,light,...extras});if(obj)obj.userData.device=id;}
  function pendant(x,y,z,s,brightId){
    const wires=[];
    const n=s.fixture==='Linear pendant'?1:s.fixture==='Halo'?6:s.fixture==='Paper lantern'?1:3;
    for(let i=0;i<n;i++){
      const a=i/n*Math.PI*2, dx=n===1?0:.39*Math.cos(a), dz=n===1?0:.39*Math.sin(a);
      wires.push(cyl(x+dx,y+.4,z+dz,.008,.008,.72,s.metal,'metal'));
      const lightBody=s.fixture==='Linear pendant'?led(x,y,z,1.36,.058,.095,s.light):led(x+dx,y-(i%2)*.078,z+dz,.22,.19,.22,s.light);
      device(brightId,'lamp',lightBody,null,{ambient:!brightId});
    }
  }
  function display(x,y,z,w,h,id,direction=0){
    const g=group(x,y,z,()=>{
      round(0,0,0,w,h,.08,'#24211d','metal');
      const screen=led(0,0,.051,w-.065,h-.065,.013,'#608ba3');screen.material.emissive.set('#548ab0');
      device(id,'screen',screen);
      for(let i=0;i<3;i++){
        const edge=led(-w*.31+i*w*.15,-h*.30+i*.043,.062,w*.11,.008,.003,'#b9dce8');
        device(id,'lamp',edge);
      }
    });
    g.rotation.y=direction;
  }
  function door(x,y,z,w,h,id,kind='door'){
    const swing=group(x-w/2,y,z,()=>{
      round(w/2,0,0,w,h,.065,'#a08d78','metal');round(w*.91,.08,.066,.035,.52,.073,'#514234','metal');
    });
    device(id,kind,swing);
    return swing;
  }
  const stone=palette.stone;
  box(0,-.43,2,34,.52,29,'#697455');box(0,-.18,2,27,.26,23,'#a49b79','stone');
  round(0,-.04,1,18.15,.24,14.6,'#d1bda0','stone');
  const basin=round(-2.45,-.028,9.45,11.3,.2,3.96,'#d7c9b2','stone');
  basin.receiveShadow=true;
  const surface=box(-2.45,.09,9.45,10.94,.064,3.61,palette.water,'water');
  surface.material=surface.material.clone();materials.set(surface.uuid,surface.material);
  surface.material.onBeforeCompile=shader=>{
    shader.uniforms.waveTime={value:0};surface.userData.shader=shader;
    shader.vertexShader='varying vec3 poolP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npoolP=position;');
    shader.fragmentShader='uniform float waveTime;\nvarying vec3 poolP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float ripple=sin(poolP.x*9.5+waveTime*1.7+sin(poolP.z*8.0-waveTime*.76))*sin(poolP.z*15.0-waveTime);
      diffuseColor.rgb*=.89 + ripple*.13 + .17*pow(.5+.5*sin(poolP.x*2.+poolP.z*4.-waveTime),4.);`);
  };
  animated.push({type:'water',obj:surface});
  box(-2.45,.054,11.32,11.1,.045,.055,'#7fa4a5','metal');
  for(let i=0;i<15;i++)box(8.7,0,-5+i*.88,1.16,.055,.66,'#c7bda7','stone');
  for(const [x,z,size] of [[-10,-3,1.8],[-9,1.8,2],[-9,7,1.5],[-8,12,1.5],[8,-7,1.75],[11,2,1.6],[10.6,6.5,1.8],[7.9,11.8,1.7],[-4.8,-7.9,1.3],[3.7,-8.4,1.5]])plant(x,-.14,z,size,true);
  for(let i=0;i<17;i++){const x=-10+i*1.25;ellipse(x,.11,-6.55,.84,.6,.56,['#757953','#5b6946','#868264'][i%3]);}
  for(let i=0;i<6;i++){
    const x=4.5+i*.8;
    round(x,.019,7.4,.58,.07,.68,'#b9b092','stone');
    const lamp=led(x,.07,7.68,.09,.045,.085);device('garden-light','lamp',lamp);
  }
  const outStyle=normalizeStyle(styles['Outdoor area']);
  sofa(5.6,9.05,outStyle,Math.PI/2,1.08);chair(4.3,10.7,outStyle,Math.PI);
  table(4.65,.37,9.12,1.1,.79,outStyle);
  cyl(6.75,.23,11.05,.42,.35,.4,'#817660','stone');
  const fire=ellipse(6.75,.48,11.05,.27,.28,.23,'#e59b55');
  fire.material=mat('#e59b55','plain',1.2);
  for(let i=0;i<4;i++)box(2.5+i*1.62,.07,6.66,1.32,.07,.6,stone,'stone');
  for(let i=0;i<4;i++){
    const head=box(8.45+i*.65,.28,10.88,.07,.35,.07,'#6f705c','metal');
    const sprinkler=ellipse(head.position.x,.68,head.position.z,.21,.7,.21,'#a2c5c7','glass');
    device('irrigation','spray',sprinkler);
  }
  cyl(8.4,1.15,5.5,.035,.06,2.3,'#57534a','metal');
  round(8.4,2.25,5.6,.29,.12,.22,'#d4c9b5','metal');
  const camLed=led(8.4,2.24,5.725,.08,.037,.022,'#9dc4c5');device('camera','lamp',camLed);

  for(const [name,space] of Object.entries(spaces)){
    if(space.level<0||space.level===2)continue;
    const {x,z,w,d,level}=space,y=floorY(level),s=normalizeStyle(styles[name]);
    parent=floors[level];
    group(x,y,z,()=>{
      const h=name==='Living room'?6.23:3.1;
      const floorKind=s.floorFinish==='Timber'?'wood':s.floorFinish==='Polished stone'?'water':'stone';
      box(0,-.08,0,w,.16,d,s.floor,floorKind);
      if(s.floorFinish==='Timber')for(let i=0;i<Math.floor(w/.38);i++)box(-w/2+.2+i*.38,.005,0,.012,.006,d,'#a58b72');
      const back=box(0,h*.5,-d/2+.05,w,h,.14,s.wall,s.pattern==='Travertine'||s.pattern==='Limewash'?'stone':'plain');
      slices.push(back);
      if(name==='Living room'||name==='Master bedroom'||name==='Dining room'||name==='Garage'){
        const side=box(-w/2+.05,h/2,-.37,.15,h,d-.72,s.wall,'stone');slices.push(side);
      }
      if(s.pattern==='Vertical slats'||s.pattern==='Wide panels'){
        const spacing=s.pattern==='Vertical slats'?.16:.68;
        for(let a=-w/2+.2;a<w/2-.12;a+=spacing){const p=box(a,h*.46,-d/2+.16,spacing*.65,h*.84,.065,s.wood,'wood');slices.push(p);}
      }
      if(name!=='Living room'&&name!=='Balcony'){
        parent.userData.room=name;
        const panel=box(.15,3.10,.12,w*.87,.072,d*.84,s.ceiling);
        panel.userData.ceiling=true;shell.push(panel);
        for(const px of [-w*.29,w*.29]){const strip=led(px,2.985,-.05,.038,.032,d*.72,s.light);device(null,'lamp',strip,null,{ambient:true});shell.push(strip);}
      }
      if(s.rug&&!['Kitchen','Bathroom','Garage','Balcony'].includes(name))round(0,.04,.28,w*.69,.047,d*.62,s.fabric,'fabric');
      if(s.plant)plant(w*.36,.02,-d*.35,.78);
      if(s.art&&['Living room','Dining room','Home office','Entrance','Secondary bedroom'].includes(name)){
        round(-.7,1.84,-d/2+.24,1.16,.81,.052,s.metal,'metal');round(-.7,1.84,-d/2+.27,1.08,.73,.034,'#dbb68c','fabric');
        ellipse(-.5,1.86,-d/2+.293,.43,.44,.016,s.wood);ellipse(-.86,1.68,-d/2+.294,.37,.24,.02,'#aa7861');
      }
      if(s.mirror)round(-1.55,1.7,-d/2+.26,.66,1.11,.056,'#b5bbc0','metal');
      if(s.curtains&&['Living room','Master bedroom','Secondary bedroom'].includes(name)){
        const id=name==='Living room'?'curtains':name==='Master bedroom'?'blinds':null;
        box(0,h-.14,d/2-.13,w*.93,.045,.055,s.metal,'metal');
        const curtain=group(-w*.43,0,d/2-.10,()=>{
          for(let i=0;i<17;i++)round(i*w*.049,h*.475,.045*Math.sin(i),w*.055,h*.87,.095,s.fabric);
        });
        device(id,'curtain',curtain,null,{targetDefault:.42});
        const daylight=new T.PointLight('#e4f4fb',0,7,2);
        daylight.position.set(0,1.88,d/2-.72);
        parent.add(daylight);
        device(id,'daylight',null,daylight);
      }
      const lightId={'Living room':'lume','Dining room':'dining','Master bedroom':'master','Secondary bedroom':'secondary',Kitchen:'kitchen','Home office':'office-light',Bathroom:'mirror',Balcony:'garden-light'}[name];
      const light=new T.PointLight(s.light,0,Math.min(9,w+d),2);light.position.set(0,name==='Living room'?2.75:2.45,.1);parent.add(light);
      device(lightId,'light',null,light,{base:s.brightness/100});
      pendant(name==='Kitchen'?.45:0,name==='Living room'?3.54:name==='Balcony'?1.88:2.41,.02,s,lightId);
      if(lightId)tag('Toggle '+({'lume':'living lights','master':'bedside lights','secondary':'guest lights','mirror':'smart mirror','office-light':'office lights'}[lightId]??'lights'),'device',lightId,0,h>4?3.2:2.35,.12);
      const target=(label,id,lx,ly,lz)=>tag(label,'device',id,lx+s.deviceOffset,ly,lz);
      group(s.offset,.005,0,g=>{
        g.rotation.y=s.rotation*Math.PI/180;
        if(name==='Living room'){
          sofa(-1.2,-.2,s,.12,1.1);
          chair(1.6,.72,s,-1.08);
          table(-.62,.44,.95,1.38,s.finishes.Tables==='Round'?1.25:.81,s);
          table(.31,.33,1.43,.65,.62,{...s,wood:'#aa9279'});
          ellipse(-.7,.55,.98,.47,.07,.33,'#e6dcc5','stone');
          box(1.52,1.69,-d/2+.15,2.72,2.64,.11,'#cbbba5','stone');
          round(1.46,.53,-d/2+.41,2.65,.34,.56,s.wood,'wood');
          display(1.43,1.61,-d/2+.26,1.8,1.03,'tv');
          round(1.53,2.57,-d/2+.34,1.07,.23,.25,'#d9d3c7','plain');
          const ac=led(1.54,2.55,-d/2+.49,.59,.025,.023,'#bee5df');device('ac','lamp',ac);
          if(s.finishes.Accessories!=='Minimal')for(let i=0;i<(s.finishes.Accessories==='Layered'?5:2);i++)cyl(-.63+i*.11,.58+i*.025,1, .043,.045,.14,'#a87859','stone');
        }else if(name.includes('bedroom')){
          const large=name==='Master bedroom', ww=large?2.19:1.65;
          round(0,.29,-.33,ww+.28,.28,2.29,s.wood,'wood');
          round(0,.49,-.33,ww,.32,2.16,'#e7dfd1');
          round(0,.62,.19,ww+.02,.16,1.3,s.fabric);
          const wing=s.finishes.Bed==='Winged';
          round(0,.92,-1.48,ww+.38,wing?1.24:1.04,.24,s.fabric);
          if(wing)for(const side of [-1,1]){const flank=round(side*(ww*.56),.94,-1.35,.18,.99,.37,s.fabric);flank.rotation.y=side*.4;}
          for(const side of [-1,1]){
            round(side*.44,.74,-1.08,.69,.21,.47,'#f4ede1');
            round(side*(ww*.65+.25),.44,-1.03,.51,.34,.48,s.wood,'wood');
            const bedLed=led(side*(ww*.65+.25),.64,-1.03,.23,.06,.23,s.light);
            device(large?'master':'secondary','lamp',bedLed);
          }
          if(large){chair(2.32,1.08,s,-.9);round(2.6,1.1,-.82,.65,2.12,2.58,s.wood,'wood');}
          if(large){round(1.96,2.42,-1.41,.91,.21,.235,'#d7d0c3','plain');device('bed-ac','lamp',led(1.97,2.39,-1.274,.49,.03,.024,'#b9dce8'));}
          const fan=group(.04,2.68,.06,()=>{
            cyl(0,.035,0,.11,.12,.12,s.metal,'metal');
            for(let i=0;i<3;i++){const t=i*2.094, blade=round(.37*Math.sin(t),0,.37*Math.cos(t),.14,.038,.59,s.wood,'wood');blade.rotation.y=t;}
          });
          device(large?'fan':'roomfan','fan',fan);
        }else if(name==='Kitchen'){
          const trim=s.finishes.Cabinets==='Fluted'?s.metal:s.wood;
          round(-.36,.47,-1.66,3.83,.89,.66,trim,'wood');
          box(-.36,.965,-1.67,3.91,.105,.72,stone,'stone');
          round(.12,.46,.47,2.4,.87,1.02,s.wood,'wood');
          box(.12,.97,.47,2.56,.115,1.18,stone,'stone');
          for(const side of [-1,1])box(.12+side*1.21,.51,.47,.13,.94,1.16,stone,'stone');
          const cabinet=group(-1.36,.48,-1.302,()=>{box(.31,0,0,.62,.77,.075,trim,'wood');});
          device('cabinet','cabinet',cabinet);
          display(-.35,.51,-1.29,.55,.48,'kitchen');
          box(.28,1.034,.46,.78,.012,.53,'#272f30','metal');
          for(let i=0;i<4;i++)cyl((i%2)*.24-.04,1.045,.35+Math.floor(i/2)*.23,.092,.092,.005,'#5b5b54','metal');
          round(1.84,1.07,-1.63,.93,2.01,.66,'#494c4a','metal');door(1.84,1.24,-1.24,.86,1.68,'fridge-door');
          round(1.85,.28,-1.2,.86,.37,.09,'#9b8c78','metal');
          device('fridge','lamp',led(1.83,2.05,-1.24,.18,.035,.025,'#b9dce8'));
          for(const xx of [-.65,.48])chair(xx,1.35,s,Math.PI);
        }else if(name==='Dining room'){
          table(0,.77,0,2.7,s.finishes.Tables==='Round'?1.6:1.19,s);
          for(const side of [-1,1])for(const xx of [-.87,0,.87])chair(xx,side*.96,s,side>0?Math.PI:0);
          for(let i=0;i<3;i++)cyl(-.39+i*.3,.9+i*.02,0,.078,.09,.19,'#c0916b','stone');
          round(-2,.51,-1.47,2.05,.75,.43,s.wood,'wood');
        }else if(name==='Home office'){
          table(-.35,.76,.01,2.07,1,s,false);chair(-.35,1.03,s,Math.PI,true);
          display(-.35,1.21,-.25,.96,.49,'office-display');box(-.34,.87,-.23,.31,.042,.19,s.metal,'metal');
          for(let i=0;i<5;i++){
            box(.22,.31+i*.43,-2.03,2.96,.065,.39,s.wood,'wood');
            for(let j=0;j<5;j++)box(-.99+j*.19,.46+i*.43,-2.01,.12,.23+(j%3)*.028,.25,['#b2a394','#526764','#a57d5c'][j%3],'fabric');
          }
          round(1.45,2.31,-1.89,.93,.22,.235,'#d7d0c3','plain');device('office-ac','lamp',led(1.47,2.28,-1.76,.53,.029,.025,'#b9dce8'));
          const task=led(.61,1.21,.11,.27,.069,.21,s.light);device('office-light','lamp',task);
          cyl(.59,.98,.12,.022,.025,.41,s.metal,'metal');
        }else if(name==='Bathroom'){
          const tub=ellipse(-.79,.34,.4,1.48,.68,2.2,'#f0e9dc','stone');
          const rim=ellipse(-.79,.57,.4,1.49,.22,2.24,'#e5dece','stone');tub.receiveShadow=true;rim.receiveShadow=true;
          const fill=ellipse(-.79,.67,.4,1.235,.033,1.92,'#76a9b0','water');device('heater','bath',fill);
          cyl(-1.78,.53,.21,.037,.055,1.06,s.metal,'metal');
          round(.96,.79,-1.76,1.37,.32,.61,s.wood,'wood');
          round(.98,.99,-1.76,1.5,.09,.67,stone,'stone');ellipse(1.04,1.05,-1.76,.53,.11,.36,'#eae2d5','stone');
          round(.94,1.71,-1.99,1.13,.84,.052,'#879e9e','metal');
          const mirror=led(.94,1.71,-1.952,1.04,.73,.038,'#baccce');device('mirror','screen',mirror);
          box(1.66,1.04,.82,.06,2.08,1.38,'#b6cfca','glass');box(1.61,.026,.83,.89,.04,1.41,'#a69d90','stone');
        }else if(name==='Entrance'){
          const rise=3.25/17;
          for(let i=0;i<17;i++)box(.61,(i+1)*rise-.06,1.98-i*.248,1.35,.12,.33,s.wood,'wood');
          for(let i=0;i<9;i++)cyl(1.29,.51+i*.34,2-i*.492,.017,.017,.9,s.metal,'metal');
          const railing=box(1.29,2.51,-.08,.034,.06,5.17,s.metal,'metal');railing.rotation.x=.65;
          table(-1.01,.78,-.7,.93,.45,s,false);plant(-.95,0,1.29,1.09,true);
          round(-1.67,1.11,2.2,.12,.36,.26,'#574738','metal');const lock=led(-1.6,1.2,2.21,.04,.05,.08,'#9bc6b2');device('lock','lamp',lock);
        }else if(name==='Garage'){
          box(-.42,.95,-1.74,2.36,1.7,.63,s.wood,'wood');
          for(let i=0;i<6;i++)box(-1.5+i*.4,.97,-1.395,.018,1.62,.019,s.metal,'metal');
          round(1.12,.51,-1.48,.78,.98,.66,'#c6c4b8','metal');
          const drum=group(1.12,.54,-1.106,()=>{
            const face=cyl(0,0,0,.255,.255,.07,'#4e6466','metal');face.rotation.x=Math.PI/2;
            for(let i=0;i<3;i++){
              const a=i*Math.PI*2/3;
              const mark=round(.16*Math.sin(a),.16*Math.cos(a),.043,.055,.12,.018,'#a4b6ac','metal');
              mark.rotation.z=-a;
            }
          });
          device('washer','drum',drum);
          for(let i=0;i<3;i++)round(-1.48,.062,.4+i*.68,1.02,.035,.16,'#bdab91','stone');
        }else if(name==='Balcony'){
          chair(-1,.12,s,.45);chair(1.18,.12,s,-.37);table(.12,.42,.18,.85,.55,s);
        }
      });
      if(name==='Living room'){target('Toggle television','tv',1.43,1.64,-1.74);target('Toggle curtains','curtains',-2.16,1.45,d/2-.54);target('Toggle climate AC','ac',1.55,2.57,-2.05);}
      if(name==='Kitchen'){target('Open or close refrigerator','fridge-door',1.84,1.32,-.89);target('Open or close cabinet','cabinet',-1.12,1.1,-1.05);}
      if(name==='Master bedroom'){target('Toggle blinds','blinds',-2.07,1.53,1.4);target('Toggle ceiling fan','fan',.61,2.6,.43);target('Toggle bedroom climate','bed-ac',1.83,2.23,-1.62);}
      if(name==='Secondary bedroom')target('Toggle guest room fan','roomfan',.61,2.6,.43);
      if(name==='Home office'){target('Toggle desk displays','office-display',-.47,1.18,.17);target('Toggle office climate','office-ac',1.45,2.16,-1.71);}
      if(name==='Bathroom')target('Toggle water heater','heater',-1.12,.81,.68);
      if(name==='Entrance')target('Toggle smart lock','lock',-1.49,1.27,1.79);
      if(name==='Garage')target('Toggle washing machine','washer',1.53,.65,-.86);
    });
  }

  function glazedWall(length,y,z,level,side=false){
    const frame=facade[level];parent=frame;
    const g=group(side?z:0,y,side?0:z,()=>{
      const top=2.9;
      box(0,top/2,0,length,top,.04,palette.glass,'glass');
      for(let i=0;i<=Math.floor(length/1.21);i++)box(-length/2+i*1.21,top*.49,.04,.048,top,.075,palette.bronze,'metal');
      box(0,.075,.034,length,.045,.085,palette.bronze,'metal');box(0,top,.034,length,.06,.085,palette.bronze,'metal');
    });
    g.rotation.y=side?Math.PI/2:0;
  }
  for(const level of [0,1]){
    const y=floorY(level);
    glazedWall(15.93,y,5.12,level);glazedWall(10.1,y,8,level,true);
    parent=facade[level];
    box(-8.05,y+1.51,0,.25,3.02,10.54,stone,'stone');
    box(0,y+1.5,-5.43,16.1,3, .23,stone,'stone');
  }
  parent=facade[0];
  for(let i=0;i<18;i++)box(4.2+i*.213,1.49,5.27,.07,2.86,.16,palette.wood,'wood');
  box(2.96,1.55,5.36,.46,3.06,.31,'#baa68b','stone');
  box(2.96,4.79,5.36,.46,3.06,.31,'#baa68b','stone');
  for(const x of [-7.91,3.17,7.86])box(x,1.47,5.27,.19,3.08,.23,palette.bronze,'metal');
  parent=floors[1];
  box(4,3.18,5.97,8.32,.24,1.9,stone,'stone');
  box(4,3.07,6.84,8.33,.071,.07,palette.wood,'wood');
  box(7.96,3.14,5.94,.13,.24,1.89,'#b5a183','stone');
  box(4.2,6.21,5.68,8.91,.32,1.19,'#cbb99d','stone');
  box(4.01,3.8,6.85,8.3,1.08,.042,palette.glass,'glass');
  box(4.01,4.36,6.87,8.36,.045,.059,palette.bronze,'metal');
  box(4.65,3.17,1.61,6.7,.24,6.65,stone,'stone');
  box(-1.95,3.19,-2.86,12.5,.24,4.9,stone,'stone');
  box(-4.73,3.23,5.26,6.5,.19,.26,palette.bronze,'metal');
  parent=roof;
  box(-.29,6.37,-.03,17.54,.31,11.33,palette.stone,'stone');
  box(-.29,6.57,-.03,17.19,.145,10.96,'#d8cbb6','stone');
  box(-.29,6.79,-5.18,17.15,.48,.22,stone,'stone');
  box(-8.56,6.79,-.04,.2,.46,10.46,stone,'stone');
  box(-.29,6.72,5.36,17.12,.29,.17,stone,'stone');
  parent=floors[2];
  const rooftopStyle=normalizeStyle(styles['Solar rooftop']);
  sofa(3.18,2.51,rooftopStyle,0,.83).position.y+=6.64;
  const terrace=group(-.84,6.43,2.2,()=>{chair(.18,0,rooftopStyle,.6);table(1.11,.43,0,1.08,.62,rooftopStyle);});
  terrace.rotation.y=-.16;
  for(let row=0;row<2;row++)for(let col=0;col<4;col++){
    const x=-4.3+col*1.15,z=-3.91+row*1.15;
    const solar=box(x,6.94,z,1.04,.07,.91,'#38596e','metal');
    solar.rotation.x=-.14;solar.material=solar.material.clone();materials.set(solar.uuid,solar.material);device('solar','solar',solar);
    for(let l=1;l<5;l++){const grid=box(x-.52+l*.207,6.986,z,.008,.009,.89,'#9fb7cd','metal');grid.rotation.x=-.14;}
  }
  for(const [x,z] of [[-6,3.8],[6,4.2],[2.8,-4],[5.4,-4]])plant(x,6.66,z,.72);
  parent=garden;
  for(const [label,id,x,y,z] of [['Toggle garden lights','garden-light',5.35,.52,7.64],['Toggle irrigation','irrigation',8.96,.87,10.7],['Toggle security camera','camera',8.45,2.36,5.5]])tag(label,'device',id,x,y,z);
  parent=floors[2];tag('Toggle solar array','device','solar',-3.13,7.15,-3.1);
  for(const [name,{x,z,level}] of Object.entries(spaces)){parent=level<0?garden:floors[level];tag(name,'room',name,x,floorY(level)+.4,z);}
  // Batch opaque scenery per floor and material. Interactive meshes keep their
  // own transforms so presets and cutaway controls can update them independently.
  root.updateMatrixWorld(true);
  const independent=new Set([...shell,...slices,...animated.map(a=>a.obj).filter(Boolean)]);
  const batches=[];
  for(const area of [garden,...floors,...facade,roof]){
    const inverse=area.matrixWorld.clone().invert();
    const groups=new Map();
    area.traverse(object=>{
      if(!object.isMesh||object.material.transparent)return;
      for(let ancestor=object;ancestor!==area;ancestor=ancestor.parent)if(independent.has(ancestor))return;
      const key=object.material.uuid+':'+Number(object.castShadow)+':'+Number(object.receiveShadow);
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(object);
    });
    for(const meshes of groups.values()){
      if(meshes.length<3)continue;
      const transfers=meshes.map(object=>{
        const source=object.geometry.index?object.geometry.toNonIndexed():object.geometry.clone();
        source.applyMatrix4(inverse.clone().multiply(object.matrixWorld));
        return source;
      });
      const merged=mergeGeometries(transfers,false);
      for(const transfer of transfers)transfer.dispose();
      if(!merged)continue;
      const exemplar=meshes[0],batch=new T.Mesh(merged,exemplar.material);
      batch.castShadow=exemplar.castShadow;batch.receiveShadow=exemplar.receiveShadow;
      for(const object of meshes)object.removeFromParent();
      area.add(batch);batches.push(merged);
    }
  }
  return {root,floors,facade,roof,garden,animated,hotspots,shell,slices,
    dispose(){scene.remove(root);geometry.forEach(g=>g.dispose());batches.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());Object.values(textures).forEach(t=>t.dispose());Object.values(relief).forEach(t=>t.dispose());}
  };
}
