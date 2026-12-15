import React,{useEffect,useRef,useState} from 'react';
import {ArrowRight,Brush,Download,ImageUp,Sparkles} from 'lucide-react';
import {Card,Head,Select,link,pk} from './ui.jsx';
import {products} from './Living.jsx';
import {RoomCompare} from './RoomCompare.jsx';
import {roomOptions,designStyles,zones,keeps,palettes,pairFor,planPackage} from './design-data.js';
import {parseBrief} from './villa-design.js';

const bitmapTypes=['image/png','image/jpeg','image/webp'];
const maxPhoto=16*1024*1024;
const encode=(canvas,type,quality)=>new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('Image encoding failed.')),type,quality));
function database(){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('nexora-room-designs',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('designs');
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
 });
}
async function savedResult(value){
 const db=await database(),mode=value?'readwrite':'readonly';
 try{return await new Promise((resolve,reject)=>{
  const transaction=db.transaction('designs',mode);
  const object=transaction.objectStore('designs');
  const request=value?object.put(value,'latest'):object.get('latest');
  transaction.oncomplete=()=>resolve(request.result);
  transaction.onerror=()=>reject(transaction.error);
  transaction.onabort=()=>reject(transaction.error);
 });}finally{db.close();}
}
function useBlobUrl(blob){
 const [url,setUrl]=useState('');
 useEffect(()=>{
  if(!blob){setUrl('');return;}
  const next=URL.createObjectURL(blob);setUrl(next);
  return()=>URL.revokeObjectURL(next);
 },[blob]);
 return url;
}
async function prepareImage(file){
 if(!bitmapTypes.includes(file.type)||!file.size||file.size>maxPhoto)throw Error('Choose a JPEG, PNG or WebP up to 16 MB.');
 const photo=await createImageBitmap(file);
 try{
  const scale=Math.min(1,1250/Math.max(photo.width,photo.height)), canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(photo.width*scale));canvas.height=Math.max(1,Math.round(photo.height*scale));
  const cx=canvas.getContext('2d',{alpha:false});
  cx.fillStyle='#f8f5ef';cx.fillRect(0,0,canvas.width,canvas.height);cx.drawImage(photo,0,0,canvas.width,canvas.height);
  return {blob:await encode(canvas,'image/jpeg',.89),width:canvas.width,height:canvas.height};
 }finally{photo.close();}
}
function pathsOn(context,strokes,width,height,mode='source-over'){
 context.globalCompositeOperation=mode;
 context.strokeStyle='rgba(183,120,82,.7)';context.fillStyle='rgba(183,120,82,.7)';
 context.lineJoin='round';context.lineCap='round';
 for(const stroke of strokes){
  if(!stroke.length)continue;
  const brush=Math.min(width,height)*.075;
  context.lineWidth=brush;
  const first=stroke[0];context.beginPath();context.arc(first.x*width,first.y*height,brush/2,0,2*Math.PI);context.fill();
  if(stroke.length>1){context.beginPath();context.moveTo(first.x*width,first.y*height);for(const point of stroke.slice(1))context.lineTo(point.x*width,point.y*height);context.stroke();}
 }
 context.globalCompositeOperation='source-over';
}
function MaskEditor({photo,source,strokes,setStrokes}){
 const canvas=useRef(null),active=useRef(null);
 useEffect(()=>{
  const cx=canvas.current.getContext('2d');
  cx.clearRect(0,0,photo.width,photo.height);pathsOn(cx,strokes,photo.width,photo.height);
 },[strokes,photo]);
 const point=e=>{const box=e.currentTarget.getBoundingClientRect();return {x:Math.max(0,Math.min(1,(e.clientX-box.left)/box.width)),y:Math.max(0,Math.min(1,(e.clientY-box.top)/box.height))};};
 return <details><summary><Brush size={15}/> Brush a targeted edit</summary><p>Paint the area to change. The live editor receives this region as a mask.</p>
  <div className="nx-mask"><img src={source} alt="Photo under the mask brush"/><canvas ref={canvas} width={photo.width} height={photo.height} aria-label="Optional paint mask" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);active.current=[point(e)];setStrokes(prev=>[...prev,active.current]);}} onPointerMove={e=>{if(!active.current)return;active.current=[...active.current,point(e)];const next=active.current;setStrokes(prev=>[...prev.slice(0,-1),next]);}} onPointerUp={()=>active.current=null} onPointerCancel={()=>active.current=null}/></div>
  <button type="button" disabled={!strokes.length} onClick={()=>setStrokes(prev=>prev.slice(0,-1))}>Undo stroke</button> <button type="button" disabled={!strokes.length} onClick={()=>setStrokes([])}>Clear mask</button>
 </details>;
}
async function convertToPng(photo){
 const image=await createImageBitmap(photo.blob);
 try{
  const canvas=document.createElement('canvas');canvas.width=photo.width;canvas.height=photo.height;
  canvas.getContext('2d').drawImage(image,0,0);
  return encode(canvas,'image/png');
 }finally{image.close();}
}
async function makeMask(photo,strokes){
 const canvas=document.createElement('canvas');canvas.width=photo.width;canvas.height=photo.height;
 const context=canvas.getContext('2d');context.fillStyle='white';context.fillRect(0,0,photo.width,photo.height);
 context.globalCompositeOperation='destination-out';
 // Make the marked region fully transparent for the upstream mask.
 const raw=document.createElement('canvas');raw.width=photo.width;raw.height=photo.height;
 const rc=raw.getContext('2d');pathsOn(rc,strokes,photo.width,photo.height);
 const pixels=rc.getImageData(0,0,photo.width,photo.height);
 for(let i=3;i<pixels.data.length;i+=4)if(pixels.data[i]>0)pixels.data[i]=255;
 rc.putImageData(pixels,0,0);context.drawImage(raw,0,0);
 return encode(canvas,'image/png');
}
async function colorPreview(photo,palette,strokes){
 const image=await createImageBitmap(photo.blob);
 try{
  const cv=document.createElement('canvas'),layer=document.createElement('canvas');
  cv.width=layer.width=photo.width;cv.height=layer.height=photo.height;
  const c=cv.getContext('2d'),l=layer.getContext('2d');
  c.drawImage(image,0,0);l.drawImage(image,0,0);
  l.globalCompositeOperation='soft-light';
  const tones=palettes[palette],gradient=l.createLinearGradient(0,0,photo.width,photo.height);
  tones.forEach((tone,i)=>gradient.addColorStop(i/2,tone));l.fillStyle=gradient;l.fillRect(0,0,photo.width,photo.height);
  if(strokes.length){
   const mask=document.createElement('canvas');mask.width=photo.width;mask.height=photo.height;
   pathsOn(mask.getContext('2d'),strokes,photo.width,photo.height);
   l.globalCompositeOperation='destination-in';l.drawImage(mask,0,0);
  }
  c.drawImage(layer,0,0);return encode(cv,'image/webp',.88);
 }finally{image.close();}
}
function Package({room,budget,home}){
 const [tier,setTier]=useState('Premium'),[message,setMessage]=useState('');
 const items=planPackage(products,room,Number(budget),tier),total=items.reduce((sum,item)=>sum+item.price,0);
 function add(list){home.setCart(prev=>{
  const next={...prev};for(const item of list)next[item.id]=(next[item.id]??0)+1;return next;
 });setMessage(list.length===1?'Added '+list[0].name+'.':'Added '+list.length+' catalog items.');}
 return <Card className="nx-package"><h2>Shop the look</h2><p>Catalog matches for this room and budget. Prices and checkout are for the demo catalog.</p>
  <Select label="Package tier" value={tier} onChange={setTier} options={['Value','Premium','Luxury']}/>
  {!items.length&&<p>No catalog items fit this package budget.</p>}
  <div className="nx-package-list">{items.map(item=><article key={item.id}><a href={link('store/'+item.id)}><img src={'/media/catalog/'+item.id+'.webp'} loading="lazy" alt=""/><span>{item.name}<small>{item.spec}</small><strong>{pk(item.price)}</strong></span></a><button onClick={()=>add([item])} aria-label={'Add '+item.name+' to cart'}>Add</button></article>)}</div>
  {items.length>0&&<div className="actions"><button className="primary" onClick={()=>add(items)}>Add package · {pk(total)}</button><a className="button" href={link('cart')}>View cart</a></div>}
  {message&&<p role="status">{message}</p>}
 </Card>;
}
function Designer({room,style,budget,palette,onApply}){
 const [entry,setEntry]=useState(''),[history,setHistory]=useState([]),[proposal,setProposal]=useState(null);
 function submit(event){
  event.preventDefault();const request=entry.trim();if(!request)return;
  const parsed=parseBrief(request);
  const chosen=designStyles.find(d=>request.toLowerCase().includes(d.name.toLowerCase()));
  const next={room:({ 'Master bedroom':'Bedroom','Secondary bedroom':'Bedroom' })[parsed.room]??parsed.room??room,style:chosen?.name??style,palette:/sage/i.test(request)?'Soft sage':/indigo|multani/i.test(request)?'Indigo craft':/copper|clay|terracotta/i.test(request)?'Copper and clay':palette,budget:Math.max(1000,Math.min(10000000,parsed.budget??budget)),notes:request};
  if(!roomOptions.includes(next.room))next.room=room;
  const direction=designStyles.find(d=>d.name===next.style);
  const bundle=planPackage(products,next.room,next.budget,'Luxury');
  const total=bundle.reduce((sum,item)=>sum+item.price,0);
  const answer=next.style+' · '+next.room+' · '+next.palette+'. '+direction.detail+' '+(bundle.length?'Within '+pk(next.budget)+', try '+bundle.map(item=>item.name).join(', ')+' ('+pk(total)+').':'This budget has no matching catalog items.')+(/ener|light|smart/i.test(request)?' Consider dimmable LEDs and set a schedule for plugs and lighting.':'');
  setHistory(prev=>[...prev.slice(-4),{request,answer}]);setProposal(next);setEntry('');
 }
 return <Card className="nx-assistant"><h2>NEXORA AI Designer</h2><p>Local design assistant. Ask for a style, palette, furnishing budget, or a refinement.</p>
  {history.map((msg,i)=><div className="nx-message" key={i}><strong>{msg.request}</strong><p>{msg.answer}</p></div>)}
  <form onSubmit={submit}><label className="field"><span>Ask the designer</span><textarea rows={2} maxLength={1800} value={entry} onChange={e=>setEntry(e.target.value)} placeholder="Try sage Japandi with oak and a PKR 150,000 budget."/></label><button type="submit">Get design advice</button></form>
  {proposal&&<button className="button" onClick={()=>onApply(proposal)}>Use advice in this brief</button>}
 </Card>;
}
export default function Redesign({home,preferred=''}){
 const initial=designStyles.find(s=>s.name.toLowerCase().replaceAll(' ','-')===preferred);
 const [room,setRoom]=useState(roomOptions[0]),[style,setStyle]=useState(initial?.name??'Japandi'),[palette,setPalette]=useState('Natural oak'),[budget,setBudget]=useState(150000);
 const [notes,setNotes]=useState(''),[keep,setKeep]=useState(keeps.slice(0,5)),[target,setTarget]=useState(['Furniture','Wall color','Lighting']),[strokes,setStrokes]=useState([]);
 const [photo,setPhoto]=useState(null),[result,setResult]=useState(null),[saved,setSaved]=useState(false),[status,setStatus]=useState(''),[busy,setBusy]=useState(false),[enabled,setEnabled]=useState(false),[code,setCode]=useState(''),[demo,setDemo]=useState(false);
 const source=useBlobUrl(photo?.blob), output=useBlobUrl(result?.blob);
 useEffect(()=>{
  let live=true;
  fetch('/api/redesign',{headers:{Accept:'application/json'}}).then(res=>res.json()).then(state=>{if(live)setEnabled(state.enabled===true);}).catch(()=>{});
  savedResult().then(value=>{if(live)setSaved(Boolean(value));}).catch(()=>{});
  return()=>{live=false;};
 },[]);
 function toggle(set,items,item){set(items.includes(item)?items.filter(value=>value!==item):[...items,item]);}
 async function load(file){
  if(!file||busy)return;
  setBusy(true);setStatus('');
  try{setPhoto(await prepareImage(file));setResult(null);setDemo(false);setStrokes([]);setStatus('Photo ready. Choose a design direction below.');}catch(err){setStatus(err.message);}finally{setBusy(false);}
 }
 async function render({refine=false,local=false}={}){
  if(busy)return;
  if(!photo){setDemo(true);setStatus('Showing a prepared example for '+room+'.');return;}
  if(!Number.isFinite(budget)||budget<1000||budget>1e7){setStatus('Enter a budget from PKR 1,000 to PKR 10,000,000.');return;}
  if(!target.length){setStatus('Choose at least one element to change.');return;}
  setBusy(true);setStatus('');
  try{
   if(local||!enabled){
    setResult({blob:await colorPreview(photo,palette,strokes),label:'Local color preview',baseline:photo,room,style});
   }else{
    let input=photo;
    if(refine&&result?.label==='AI image edit')input=await prepareImage(new File([result.blob],'refinement.webp',{type:'image/webp'}));
    const form=new FormData();
    if(strokes.length&&!refine){
     form.append('photo',await convertToPng(input),'room.png');
     form.append('mask',await makeMask(photo,strokes),'mask.png');
    }else form.append('photo',input.blob,'room.jpg');
    for(const [key,value] of Object.entries({room,style,palette,budget,notes}))form.append(key,value);
    for(const value of keep)form.append('keep',value);
    for(const value of target)form.append('target',value);
    if(form.get('photo').size+(form.get('mask')?.size??0)>3900000)throw Error('This photo and mask are too large together. Try a smaller photo.');
    const response=await fetch('/api/redesign',{method:'POST',body:form,headers:{'x-design-code':code}});
    if(!response.ok){const data=await response.json().catch(()=>({}));throw Error(data.error??'Image editing is temporarily unavailable.');}
    if(!response.headers.get('content-type')?.startsWith('image/'))throw Error('Image editing is temporarily unavailable.');
    setResult({blob:await response.blob(),label:'AI image edit',baseline:photo,room,style});
   }
  }catch(error){setStatus(error.message);}
  finally{setBusy(false);}
 }
 async function save(){
  try{await savedResult(result);setSaved(true);setStatus('Design saved in this browser.');}catch{setStatus('Local save was unavailable. Download your image instead.');}
 }
 async function restore(){
  try{const design=await savedResult();if(design?.blob){setResult(design);setPhoto(design.baseline);setRoom(design.room);setStyle(design.style);setStrokes([]);setDemo(false);setStatus('Saved design opened.');}}catch{setStatus('Could not open the saved design.');}
 }
 function apply(proposal){
  setRoom(proposal.room);setStyle(proposal.style);setPalette(proposal.palette);setBudget(proposal.budget);setNotes(proposal.notes);setStatus('Your brief has been updated with the design advice.');
 }
 const selected=designStyles.find(s=>s.name===style);
 return <><Head eyebrow="NEXORA AI · Photo studio" title="Redesign your room" text="Start with your own photo or explore a prepared transformation. Choose what to update and what to keep."/>
 <div className="wrap nx-studio">
  <div className="nx-studio-grid">
   <Card className="nx-settings">
    <h2>Your design brief</h2>
    <label className="nx-upload" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(e.dataTransfer.files[0])void load(e.dataTransfer.files[0]);}}>
     <ImageUp size={22}/><strong>Upload a room photo</strong><span>Drop a JPEG, PNG or WebP · up to 16 MB</span>
     <input aria-label="Upload a room photo" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{if(e.target.files[0])void load(e.target.files[0]);e.target.value='';}}/>
    </label>
    <div className="nx-studio-fields">
     <Select label="Room category" value={room} onChange={setRoom} options={roomOptions}/>
     <Select label="Interior style" value={style} onChange={setStyle} options={designStyles.map(s=>s.name)}/>
     <Select label="Color palette" value={palette} onChange={setPalette} options={Object.keys(palettes)}/>
     <label className="field"><span>Budget (PKR)</span><input type="number" min="1000" max="10000000" value={budget} onChange={e=>setBudget(+e.target.value)}/></label>
    </div>
    <div className="nx-style-note"><div>{palettes[palette].map(tone=><i key={tone} style={{background:tone}}/>)}</div><p>{selected.detail}</p></div>
    <label className="field"><span>Custom design prompt</span><textarea rows={3} value={notes} onChange={e=>setNotes(e.target.value)} maxLength={1800} placeholder="Add oak flooring, sage textiles and warm lighting."/></label>
    <details><summary>What to change or preserve</summary>
     <fieldset><legend>Change</legend>{zones.map(item=><label key={item}><input type="checkbox" checked={target.includes(item)} onChange={()=>toggle(setTarget,target,item)}/>{item}</label>)}</fieldset>
     <fieldset><legend>Preserve</legend>{keeps.map(item=><label key={item}><input type="checkbox" checked={keep.includes(item)} onChange={()=>toggle(setKeep,keep,item)}/>{item}</label>)}</fieldset>
    </details>
    {photo&&source&&<MaskEditor photo={photo} source={source} strokes={strokes} setStrokes={setStrokes}/>}
    <div className="nx-mode"><strong>{enabled?'Live image editing available':'Demo mode'}</strong><p>{enabled?'Live edits send your photo and instructions to OpenAI and use the studio owner’s API quota.':'Try a prepared design or a local palette treatment on your photo. Live image editing requires the server credentials.'}</p></div>
    {enabled&&<label className="field"><span>Studio access code</span><input type="password" value={code} onChange={e=>setCode(e.target.value)} autoComplete="off"/></label>}
    <div className="actions"><button className="primary" disabled={busy||(enabled&&photo&&!code)} onClick={()=>void render()}><Sparkles size={16}/>{busy?'Working…':photo?(enabled?'Generate redesign':'Preview color palette'):'Show room example'}</button>
     {saved&&<button onClick={()=>void restore()} disabled={busy}>Open saved design</button>}</div>
    <p className="nx-studio-status" role="status">{status}</p>
   </Card>
   <div className="nx-studio-results">
    {result&&source&&output?<Card><h2>{result.label}</h2><RoomCompare key={output} before={source} after={output} aspect={photo.width/photo.height} label={result.room} caption={result.label==='Local color preview'?'The browser adjusts the photo’s colors. Furniture and layout stay as photographed.':'Generated concept for '+result.room+'. Review geometry and finishes before using it as a reference.'}/>
    <div className="actions"><button disabled={busy} onClick={()=>void save()}>Save design</button><a className="button" href={output} download="nexora-room-design.webp"><Download size={16}/> Download</a>
      {enabled&&result.label==='AI image edit'&&<button disabled={busy||!code||!notes.trim()} onClick={()=>void render({refine:true})}>Refine with current prompt</button>}</div></Card>
    :photo&&source&&!demo?<Card><h2>Your uploaded room</h2><img className="nx-upload-preview" src={source} alt="Uploaded room preview"/>{enabled&&<button disabled={busy} onClick={()=>void render({local:true})}>Try local color preview</button>}</Card>
    :<Card><h2>{room} example</h2><RoomCompare key={room} {...pairFor(room)} label={room} caption="Prepared concept example · drag to compare"/></Card>}
    <Designer room={room} style={style} budget={Number(budget)} palette={palette} onApply={apply}/>
   </div>
  </div>
  <Package room={room} budget={Number(budget)} home={home}/>
  <a className="button" href={link('studio')}>Open the interactive 3D studio <ArrowRight size={16}/></a>
 </div></>;
}

export function FloorPlan(){
 const [photo,setPhoto]=useState(null),[width,setWidth]=useState(4),[depth,setDepth]=useState(3),[status,setStatus]=useState('');
 const img=useBlobUrl(photo?.blob),ratio=width/depth;
 return <><Head eyebrow="NEXORA Habitat" title="Floor plan reference" text="Add a photo of your room, digital plan, or hand-drawn sketch. Enter the measured dimensions to preview a rectangular room outline."/>
 <div className="wrap nx-studio-grid">
  <Card><h2>Reference and dimensions</h2><label className="field"><span>Upload floor plan or photo</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={async e=>{const file=e.target.files[0];if(!file)return;try{setPhoto(await prepareImage(file));setStatus('Reference loaded locally.');}catch(err){setStatus(err.message);}}}/></label>
  <label className="field"><span>Width in meters</span><input type="number" min=".5" max="50" step=".1" value={width} onChange={e=>setWidth(+e.target.value)}/></label>
  <label className="field"><span>Depth in meters</span><input type="number" min=".5" max="50" step=".1" value={depth} onChange={e=>setDepth(+e.target.value)}/></label>
  <p role="status">{status}</p>{img&&<img className="nx-upload-preview" src={img} alt="Your uploaded floor plan reference"/>}</Card>
  <Card><h2>Approximate room outline</h2><p>The outline uses only the two dimensions you enter. Doors, walls, and openings require manual measurements.</p>
   {width>=.5&&depth>=.5&&width<=50&&depth<=50?<div className="nx-floor-diagram"><div style={{aspectRatio:ratio,width:(ratio>=1?100:ratio*100)+'%',maxWidth:400}}><strong>{width} × {depth} m</strong><span>{(width*depth).toFixed(2)} m²</span></div></div>:<p>Enter dimensions from 0.5 to 50 meters.</p>}
   <a className="button" href={link('habitat')}>Explore the example villa</a></Card>
 </div></>;
}
