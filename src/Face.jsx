import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Card, Head, Slider, Select, Player, Metrics, pretty} from './ui.jsx';
let detector;
async function getDetector(){
  if(!detector)detector=import('@vladmandic/face-api/dist/face-api.esm.js').then(async api=>{await api.nets.tinyFaceDetector.loadFromUri('/face');return api;}).catch(e=>{detector=null;throw e;});
  return detector;
}
const overlap=(a,b)=>{
  const w=Math.max(0,Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x));
  const h=Math.max(0,Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y));
  return w*h/(a.width*a.height+b.width*b.height-w*h||1);
};
function acceptedBoxes(scan,threshold){
  const boxes=(scan?.passes??[]).flatMap(p=>p.boxes).filter(b=>b.score>=threshold).sort((a,b)=>b.score-a.score);
  return boxes.reduce((keep,b)=>keep.some(k=>overlap(k,b)>.35)?keep:[...keep,b],[]);
}
export default function Face({embedded=false}){
  const canv=useRef(null), runToken=useRef(0), image=useRef(null);
  const [picked,setPicked]=useState(false),[label,setLabel]=useState(''),[level,setLevel]=useState(.45),[resolution,setResolution]=useState('224'),[tile,setTile]=useState('Overlapping windows'),[gray,setGray]=useState(false),[status,setStatus]=useState(''),[frame,setFrame]=useState(0),[scan,setScan]=useState(null);
  const [baseline,setBaseline]=useState(.35);
  const accepted=useMemo(()=>acceptedBoxes(scan,level),[scan,level]);
  const comparison=useMemo(()=>acceptedBoxes(scan,baseline),[scan,baseline]);
  useEffect(()=>()=>{runToken.current++;},[]);
  function source(src,name){
    const token=++runToken.current, img=new Image();setStatus('Opening image…');setScan(null);setFrame(0);
    img.onload=()=>{if(src.startsWith('blob:'))URL.revokeObjectURL(src);if(token!==runToken.current)return;image.current=img;setPicked(true);setLabel(name);setStatus('Image ready.');};
    img.onerror=()=>{if(src.startsWith('blob:'))URL.revokeObjectURL(src);if(token===runToken.current)setStatus('This image could not be opened.');};
    img.src=src;
  }
  useEffect(()=>{
    if(!image.current||!canv.current)return;
    const img=image.current, width=scan?.width??Math.min(img.width,700),height=scan?.height??Math.round(img.height*width/img.width);
    const base=canv.current;base.width=width;base.height=height;const ctx=base.getContext('2d');
    ctx.filter=gray?'grayscale(1)':'none';ctx.drawImage(img,0,0,width,height);ctx.filter='none';
    if(!scan)return;
    const current=scan.passes[frame];
    if(current){
      const {x,y,w,h}=current;ctx.lineWidth=2;ctx.strokeStyle='#f4ba65';ctx.setLineDash([7,4]);ctx.strokeRect(x+1,y+1,w-2,h-2);ctx.setLineDash([]);
    }
    const visible=current?current.boxes.filter(x=>x.score>=level):accepted;
    for(const box of visible){
      ctx.lineWidth=Math.max(2,width/225);ctx.strokeStyle='#63f4d3';ctx.strokeRect(box.x,box.y,box.width,box.height);
      ctx.fillStyle='#103b50';ctx.fillRect(box.x,Math.max(0,box.y-19),65,19);
      ctx.fillStyle='#fff';ctx.font='13px sans-serif';ctx.fillText(pretty(box.score,3),box.x+4,Math.max(14,box.y-4));
    }
  },[scan,frame,level,accepted,picked,label,gray]);
  async function detect(){
    if(!image.current)return;
    const token=++runToken.current,img=image.current;setStatus('Loading local model and scanning…');setScan(null);
    try{
      const api=await getDetector(),max=Math.max(img.width,img.height);
      const width=Math.max(1,Math.round(img.width*Math.min(1,750/max))),height=Math.max(1,Math.round(img.height*Math.min(1,750/max)));
      const master=document.createElement('canvas');master.width=width;master.height=height;master.getContext('2d').drawImage(img,0,0,width,height);
      const sizes=[[0,0,width,height]];
      if(tile==='Overlapping windows'){
        const w=Math.round(width*.68),h=Math.round(height*.68);
        for(const y of [0,height-h])for(const x of [0,width-w])if(w>10&&h>10)sizes.push([x,y,w,h]);
      }
      const passes=[];
      for(const [x,y,w,h] of sizes){
        if(token!==runToken.current)return;
        const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;canvas.getContext('2d').drawImage(master,x,y,w,h,0,0,w,h);
        const detections=await api.detectAllFaces(canvas,new api.TinyFaceDetectorOptions({inputSize:+resolution,scoreThreshold:.12}));
        passes.push({x,y,w,h,boxes:detections.map(({score,box})=>({score,x:x+box.x,y:y+box.y,width:box.width,height:box.height}))});
      }
      if(token!==runToken.current)return;
      setScan({width,height,passes});setFrame(passes.length);setStatus('Scan complete. Adjust the confidence threshold or replay the windows.');
    }catch(e){if(token===runToken.current)setStatus('Detection could not run: '+e.message);}
  }
  return <>{!embedded&&<Head eyebrow="NEXORA Vision AI" title="Face detection pipeline" text="Inspect actual detections and scores from a locally bundled Tiny Face Detector."/ >}<div className={embedded?'feature-grid':'wrap feature-grid'}><Card><h2>Image and detection</h2><p>Upload a photo you have permission to use, or load the bundled NASA example. Images stay in this browser session.</p><label className="field">Upload an image<input type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(f){if(f.size>15e6){setStatus('Choose an image smaller than 15 MB.');return;}source(URL.createObjectURL(f),f.name);}}}/></label><div className="actions"><button onClick={()=>source('/media/astronaut.webp','NASA astronaut Eileen Collins')}>Load example photo</button><button className="primary" disabled={!picked} onClick={detect}>Run face detector</button></div><Select label="Network input width" value={resolution} options={['128','160','224','320','416']} onChange={setResolution}/><Select label="Candidate window grid" value={tile} options={['Overlapping windows','Full image only']} onChange={setTile}/><Slider label="Detection score threshold" min={.15} max={.95} step={.01} value={level} onChange={setLevel}/><label className="check"><input type="checkbox" checked={gray} onChange={e=>setGray(e.target.checked)}/> Preview grayscale preprocessing</label><p role="status">{status}</p></Card><Card><h2>{label||'Detection preview'}</h2>{picked?<canvas ref={canv} className="face-canvas" aria-label="Image with recorded candidate windows and actual detector boxes"/>:<div className="empty-media">Choose an image to inspect it.</div>}{scan&&<><Player key={scan.passes.length+':'+scan.width} count={scan.passes.length+1} step={frame} setStep={setFrame}/><Metrics items={[[ 'Accepted faces',accepted.length],['Scanned windows',scan.passes.length],['Raw candidates',scan.passes.flatMap(p=>p.boxes).length]]}/><Slider label="Baseline threshold for comparison" min={.15} max={.95} step={.01} value={baseline} onChange={setBaseline}/><Metrics items={[['Baseline accepted boxes',comparison.length],['Current accepted boxes',accepted.length]]}/><p className="micro">{frame===scan.passes.length?'Final threshold and overlap suppression.':`Window ${frame+1}: candidate scores ${scan.passes[frame].boxes.map(b=>pretty(b.score,3)).join(', ')||'none'}.`}</p></>}</Card><Card className="span-full"><h2>From pixels to boxes</h2><p>The CNN predicts boxes on the resized RGB image and optional overlapping crops. Grayscale is shown separately to illustrate preprocessing used by the Haar-cascade Python example. IoU-based non-maximum suppression culls duplicate boxes with overlap greater than 0.35 across windows.</p><p>Higher cutoffs can miss faces. Face size, lighting and occlusion affect detections. Model scores express detector confidence. The uploaded image has no annotated ground truth, so precision and recall cannot be computed here. Vision AI detects faces without identifying people.</p></Card></div></>;
}
