import React,{useEffect,useMemo,useState} from 'react';
import Papa from 'papaparse';
import {ArrowRight,Download,FileUp} from 'lucide-react';
import {Card,Head,link,Metrics,Plot,Select,Slider,Table,pretty} from './ui.jsx';
import {columns,dot,mean,pca,seeded,sum} from './ml.js';

const uci='https://archive.ics.uci.edu';
export const datasets=[
 {key:'energy',name:'Appliances Energy Prediction',author:'Luis Candanedo (2017)',size:19735,features:'Timestamp, appliance and light energy, indoor temperature and humidity, and outdoor weather. UCI lists 28 features.',target:'Appliances (Wh per 10 minutes)',missing:'None in source CSV',limit:'Measurements come from one low-energy Belgian building. Weather was interpolated and merged.',doi:'10.24432/C5VC8G',source:'374/appliances+energy+prediction',sample:'395 rows, every 50th timestamp starting with row 0; selected sensor columns only.',use:'EnergyBrain rolling one-step regression.'},
 {key:'power',name:'Individual Household Electric Power Consumption',author:'Georges Hebrail and Alice Berard (2006)',size:2075259,features:'Date, time, active/reactive power, voltage, intensity, three submeter channels.',target:'No official target. Global active power is a sensible regression target.',missing:'25,979 source rows have at least one missing measurement (about 1.25%).',limit:'One household in Sceaux, France. The browser subset is sparse and unsuitable for fine-scale peak estimation.',doi:'10.24432/C58K54',source:'235/individual+household+electric+power+consumption',sample:'577 rows, every 3,600th minute starting at row 0; all fields retained.',use:'Time-series data cleaning and power-consumption exploration.'},
 {key:'occupancy',name:'Occupancy Detection',author:'Luis Candanedo (2016)',size:20560,features:'Timestamp, temperature, relative humidity, light, CO₂ and humidity ratio.',target:'Occupancy (0/1)',missing:'No missing values reported by UCI.',limit:'Single office with timed image-derived occupancy labels. Transfer to a house requires validation.',doi:'10.24432/C5X01N',source:'357/occupancy+detection',sample:'Every 12th row starting at row 0 in each of the three original files, concatenated in training/test 1/test 2 file order.',use:'Presence AI and occupancy classification comparisons.'}
];
export function Datasets(){
  return <><Head eyebrow="NEXORA Academy" title="Dataset repository" text="Trace measurements, licenses and sample selection back to the original releases."/><div className="wrap section-stack">{datasets.map(d=><Card key={d.key}><span className="eyebrow">Measured observations · UCI</span><h2>{d.name}</h2><Metrics items={[[ 'Source observations',d.size.toLocaleString()],['Attribution',d.author],['License','CC BY 4.0']]}/><div className="feature-grid"><div><p><strong>Features.</strong> {d.features}</p><p><strong>Target.</strong> {d.target}</p><p><strong>Missingness.</strong> {d.missing}</p></div><div><p><strong>Browser file.</strong> {d.sample}</p><p><strong>Limit.</strong> {d.limit}</p><p><strong>Use.</strong> {d.use}</p></div></div><div className="actions"><a className="button" href={uci+'/dataset/'+d.source}>UCI data and license <ArrowRight size={16}/></a><a className="button" href={uci+'/static/public/'+d.source+'.zip'}>Original archive <Download size={16}/></a><a className="button" href={`/data/${d.key}.csv`} download>Browser subset <Download size={16}/></a><a className="button" href={'https://doi.org/'+d.doi}>DOI</a></div></Card>)}<Card><h2>Synthetic teaching data</h2><p>Algorithm labs use reproducible, seeded simulations, the Swiss roll is generated in code, and the interior recommendation examples are constructed. Arena labels the protocol and data separately for each experiment.</p></Card></div></>;
}
const missing=v=>v===null||v===undefined||v===''||v==='?';
const num=v=>!missing(v)&&typeof v!=='boolean'&&Number.isFinite(Number(v));
const demo=[{Temperature:22,Humidity:47,Light:110,Room:'Kitchen',Occupancy:1},{Temperature:28,Humidity:'',Light:4,Room:'Office',Occupancy:0},{Temperature:24,Humidity:60,Light:285,Room:'Kitchen',Occupancy:1},{Temperature:24,Humidity:60,Light:285,Room:'Kitchen',Occupancy:1},{Temperature:35,Humidity:41,Light:10,Room:'Office',Occupancy:0},{Temperature:21,Humidity:45,Light:1,Room:'Bedroom',Occupancy:0},{Temperature:29,Humidity:49,Light:330,Room:'Living',Occupancy:1},{Temperature:18,Humidity:28,Light:28,Room:'Living',Occupancy:0},{Temperature:22,Humidity:41,Light:610,Room:'Bedroom',Occupancy:1}];
const localHTML='<table><tr><th>Sensor</th><th>Reading</th></tr><tr><td>Temperature (°C)</td><td>28</td></tr><tr><td>Humidity (%)</td><td>43</td></tr><tr><td>Light (lux)</td><td>185</td></tr></table>';
const numericKeys=(rows,keys)=>keys.filter(k=>rows.some(r=>!missing(r[k]))&&rows.every(r=>missing(r[k])||num(r[k])));
function makeRows(raw,opt,trainCount){
  if(!raw.length) return {rows:[],keys:[],train:0,test:0};
  let rows=raw.map(r=>({...r}));
  if(opt.deduplicate){const seen=new Set();rows=rows.filter(r=>{const k=JSON.stringify(r);if(seen.has(k))return false;seen.add(k);return true;});}
  const original=Object.keys(rows[0]), train=()=>rows.slice(0,Math.max(1,Math.floor(rows.length*trainCount/100)));
  const numeric=numericKeys(rows,original).filter(k=>k!==opt.target);
  if(opt.missing==='Drop incomplete rows') rows=rows.filter(r=>original.every(k=>!missing(r[k])));
  if(!rows.length)return {rows:[],keys:original,train:0,test:0};
  if(opt.missing==='Training median'){
    const fitted=Object.fromEntries(numeric.map(k=>{const v=train().map(r=>r[k]).filter(num).map(Number).sort((a,b)=>a-b);return [k,v.length?(v[Math.floor(v.length/2)]+v[Math.floor((v.length-1)/2)])/2:null];}));
    rows=rows.map(r=>Object.fromEntries(Object.entries(r).map(([k,v])=>[k,missing(v)&&fitted[k]!==undefined?fitted[k]:v])));
  }
  if(opt.derive&&numeric.length>1){
    const [a,b]=numeric;
    let key=`${a}_minus_${b}`;
    while(Object.hasOwn(rows[0],key))key+=' derived';
    rows=rows.map(r=>({...r,[key]:num(r[a])&&num(r[b])?Number(r[a])-Number(r[b]):null}));
    numeric.push(key);
  }
  if(opt.scale!=='Original units'){
    const params=Object.fromEntries(numeric.map(k=>{
      const arr=train().map(r=>r[k]).filter(num).map(Number);
      if(!arr.length)return [k,[0,1]];
      if(opt.scale==='Min-max')return [k,[Math.min(...arr),Math.max(...arr)-Math.min(...arr)||1]];
      const m=mean(arr);return [k,[m,Math.sqrt(mean(arr.map(v=>(v-m)**2)))||1]];
    }));
    rows=rows.map(r=>({...r,...Object.fromEntries(numeric.map(k=>[k,num(r[k])?(Number(r[k])-params[k][0])/params[k][1]:r[k]]))}));
  }
  if(opt.encode){
    const cats=original.filter(k=>!numeric.includes(k)&&k!==opt.target&&!['date','time'].includes(k.toLowerCase()));
    cats.forEach(k=>{
      const seen=[...new Set(train().map(r=>r[k]).filter(v=>!missing(v)))].slice(0,12);
      if(seen.length<2||seen.length>=12)return;
      rows=rows.map(r=>{
        const rest={...r};delete rest[k];
        const keyFor=(v,i)=>{let name=k+' = '+String(v)+(i??'');while(Object.hasOwn(rest,name)||original.includes(name))name+=' encoded';return name;};
        seen.forEach(v=>{rest[keyFor(v)]=+(r[k]===v);});
        if(!seen.includes('(other)'))rest[keyFor('(other)')]=+(!seen.includes(r[k]));
        return rest;
      });
    });
  }
  const split=Math.max(1,Math.floor(rows.length*trainCount/100));
  return {rows,keys:Object.keys(rows[0]),train:split,test:rows.length-split};
}
export function DataLab(){
  const [dataset,setDataset]=useState('Synthetic sensor sample'),[raw,setRaw]=useState(demo),[sourceError,setError]=useState(''),[upload,setUpload]=useState(null);
  const [opt,setOpt]=useState({deduplicate:false,encode:false,derive:false,scale:'Original units',missing:'Leave unchanged',target:'No target'}),[feature,setFeature]=useState('Temperature'),[inputs,setInputs]=useState([]),[split,setSplit]=useState(75),[bins,setBins]=useState(10),[scrape,setScrape]=useState(false),[tab,setTab]=useState('Distribution');
  const update=(k,v)=>setOpt(o=>({...o,[k]:v}));
  useEffect(()=>{
    if(dataset==='Uploaded CSV'){if(upload)setRaw(upload);return;}
    if(dataset==='Synthetic sensor sample'){setRaw(demo);setError('');return;}
    const record=datasets.find(d=>d.name===dataset);if(!record)return;
    let active=true;setError('Loading dataset…');
    fetch('/data/'+record.key+'.csv').then(r=>{if(!r.ok)throw Error('Dataset unavailable');return r.text();}).then(t=>{if(active){setRaw(Papa.parse(t,{header:true,skipEmptyLines:true}).data);setError('');}}).catch(e=>{if(active)setError(e.message);});
    return()=>{active=false;};
  },[dataset,upload]);
  const keys=Object.keys(raw[0]??{});
  const processed=useMemo(()=>makeRows(raw,opt,split),[raw,opt,split]);
  const numeric=numericKeys(processed.rows,processed.keys);
  const selected=numeric.includes(feature)?feature:numeric[0];
  const valid=processed.rows.map(r=>r[selected]).filter(num).map(Number), m=valid.length?mean(valid):0, sd=valid.length?Math.sqrt(mean(valid.map(v=>(v-m)**2))):0;
  const lower=valid.length?Math.min(...valid):0, upper=valid.length?Math.max(...valid):1, gap=(upper-lower)/bins||1;
  const hist=Array.from({length:bins},()=>0);
  valid.forEach(v=>hist[Math.min(bins-1,Math.max(0,Math.floor((v-lower)/gap)))]++);
  const corrKeys=(inputs.length?numeric.filter(k=>inputs.includes(k)):numeric).filter(k=>k!==opt.target).slice(0,8);
  const corr=(a,b)=>{
    const r=processed.rows.filter(v=>num(v[a])&&num(v[b]));if(r.length<2)return '—';
    const x=r.map(v=>Number(v[a])),y=r.map(v=>Number(v[b])),mx=mean(x),my=mean(y);
    const u=x.map(v=>v-mx),w=y.map(v=>v-my),den=Math.sqrt(dot(u,u)*dot(w,w));return den?pretty(dot(u,w)/den,2):'—';
  };
  const pcaResult=useMemo(()=>{
    if(tab!=='PCA' || corrKeys.length<2)return null;
    const rows=processed.rows.filter(r=>corrKeys.every(k=>num(r[k]))).slice(0,1000).map(r=>corrKeys.map(k=>Number(r[k])));
    if(rows.length<3)return null;
    return pca(rows,true);
  },[processed,tab,corrKeys.join('|')]);
  function uploadCSV(e){
    const f=e.target.files?.[0];if(!f)return;
    if(f.size>6e6){setError('Choose a CSV smaller than 6 MB.');return;}
    Papa.parse(f,{header:true,skipEmptyLines:'greedy',preview:5001,complete:r=>{
      const rows=r.data.slice(0,5000);
      if(!rows.length||!r.meta.fields?.length){setError('The CSV needs a header and at least one data row.');return;}
      setUpload(rows);setDataset('Uploaded CSV');setError(r.errors.length?'CSV was loaded with parsing warnings. Review preview and missing entries.':r.data.length>5000?'Showing the first 5,000 rows.':'');
    },error:e=>setError(e.message)});
  }
  function exportCSV(){
    const fields=inputs.length?processed.keys.filter(k=>inputs.includes(k)||k===opt.target):processed.keys;
    if(!fields.length)return;
    const file=new Blob([Papa.unparse({fields,data:processed.rows.map(r=>fields.map(k=>r[k]))},{escapeFormulae:true})],{type:'text/csv'});
    const url=URL.createObjectURL(file);const a=document.createElement('a');a.href=url;a.download='nexora-processed.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
  }
  const scrapeData=scrape?Array.from(new DOMParser().parseFromString(localHTML,'text/html').querySelectorAll('tr')).slice(1).map(el=>Array.from(el.cells).map(c=>c.textContent)):[];
  return <><Head eyebrow="NEXORA Sensor Studio" title="Data laboratory" text="Inspect measurement quality, fit transformations and experiment with representation before modeling."/><div className="wrap section-stack"><div className="lab-grid"><Card><h2>Source and preprocessing</h2><Select label="Dataset" value={dataset} options={['Synthetic sensor sample',...datasets.map(d=>d.name),...(upload?['Uploaded CSV']:[])]} onChange={setDataset}/><label className="field"><span><FileUp size={16}/> Upload CSV locally</span><input type="file" accept=".csv,text/csv" onChange={uploadCSV}/></label>{sourceError&&<p role="status">{sourceError}</p>}
    <Select label="Target column" value={keys.includes(opt.target)?opt.target:'No target'} options={['No target',...keys]} onChange={v=>update('target',v)}/><Select label="Missing values" value={opt.missing} options={['Leave unchanged','Training median','Drop incomplete rows']} onChange={v=>update('missing',v)}/><Select label="Scaling" value={opt.scale} options={['Original units','Min-max','Standardize']} onChange={v=>update('scale',v)}/><Slider label="Training partition" min={50} max={90} step={5} value={split} suffix="%" onChange={setSplit}/>
    {[['deduplicate','Remove duplicates'],['encode','One-hot encode low-cardinality features'],['derive','Derive first numeric field minus second']].map(([k,label])=><label className="check" key={k}><input type="checkbox" checked={opt[k]} onChange={e=>update(k,e.target.checked)}/>{label}</label>)}
    <button onClick={exportCSV} disabled={!processed.rows.length}><Download size={16}/> Export processed CSV</button></Card>
    <Card><h2>Explore processed observations</h2><Metrics items={[[ 'Raw rows',raw.length],['Training rows',processed.train],['Test rows',processed.test],['Outliers in feature',sd?valid.filter(v=>Math.abs(v-m)>3*sd).length:0]]}/><div className="segmented">{['Distribution','Correlation','PCA'].map(v=><button key={v} aria-pressed={tab===v} onClick={()=>setTab(v)}>{v}</button>)}</div>
    {tab==='Distribution'&&selected&&<><Select label="Numeric feature" value={selected} options={numeric} onChange={setFeature}/><Slider label="Histogram bins" min={4} max={22} value={bins} onChange={setBins}/><Plot axes={['Bin number','Observations']} bars={hist}/><p className="micro">Bin width {pretty(gap,3)} from {pretty(lower,3)}. Potential outliers use |z| &gt; 3.</p></>}
    {tab==='Correlation'&&<Table heads={['Pearson r',...corrKeys]} rows={corrKeys.map(a=>[a,...corrKeys.map(b=>corr(a,b))])}/>}
    {tab==='PCA'&&(pcaResult?<><Plot axes={['Principal component 1','Principal component 2']} points={pcaResult.project.map(([x,y])=>({x,y}))}/><Metrics items={pcaResult.axes.slice(0,3).map((a,i)=>['PC '+(i+1),pretty(100*a.value/(sum(pcaResult.axes.map(p=>p.value))||1),1)+'%'])}/></>:<p>Select at least two numeric input columns with three complete rows.</p>)}
    <details><summary>Select input features ({inputs.filter(k=>processed.keys.includes(k)).length||'all'})</summary><div className="chips">{processed.keys.filter(k=>k!==opt.target).map(k=><label key={k} className="check"><input type="checkbox" checked={inputs.includes(k)} onChange={e=>setInputs(a=>e.target.checked?[...a,k]:a.filter(x=>x!==k))}/>{k}</label>)}</div></details><p className="micro">Transform parameters use the first training partition. The correlation and PCA panels are exploratory views. PCA uses complete cases and a maximum of 1,000 preview rows.</p></Card></div>
    <Card><h2>Data types and missing values</h2><Table heads={['Column','Inferred type','Missing rows']} rows={keys.map(k=>[k,numericKeys(raw,[k]).length?'Numeric':'Text / category',raw.filter(r=>missing(r[k])).length])}/></Card>
    <Card><h2>Processed table preview</h2><Table heads={['Partition',...processed.keys.slice(0,28)]} rows={processed.rows.slice(0,12).map((r,i)=>[i<processed.train?'Train':'Test',...processed.keys.slice(0,28).map(k=>missing(r[k])?'—':typeof r[k]==='number'?pretty(r[k],5):String(r[k]))])}/></Card>
    <Card><h2>Responsible acquisition</h2><p>Confirm a source permits collection, check access policies and provenance, minimize personal information and preserve citation metadata. Scrape a local fixed HTML example below.</p><button onClick={()=>setScrape(v=>!v)}>{scrape?'Hide extracted table':'Extract sensor table'}</button>{scrape&&<><pre className="local-html">{localHTML}</pre><Table heads={['Sensor','Reading']} rows={scrapeData}/></>}</Card></div></>;
}
