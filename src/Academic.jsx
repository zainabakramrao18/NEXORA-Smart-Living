import React,{lazy,Suspense,useMemo,useState} from 'react';
import {Activity,ArrowRight,Box,BookOpen,Braces,ChartNoAxesCombined,Cpu,Database,FlaskConical,GitCompareArrows,Layers3,Lightbulb,ScanFace,Waypoints} from 'lucide-react';
import {topics,topicsById,pythonExamples,assessment} from './course.js';
import {experiments,gallery3,defaults} from './experiments.js';
import {Card,Code,Confusion,Formula,Head,link,Metrics,Plot,Player,Select,Slider,Table,Tile,pretty,useStored} from './ui.jsx';
import {clamp} from './ml.js';
import Foundation from './Foundation.jsx';
const MathScene=lazy(()=>import('./Scene.jsx').then(m=>({default:m.MathScene})));
const Face=lazy(()=>import('./Face.jsx'));
const groups=['Foundations','Supervised','Unsupervised','Integrated application'];
const rel={intro:'arena',math:'math',representation:'data',sklearn:'python',acquisition:'data',preprocess:'data',features:'energybrain',validation:'energybrain'};
const eids=Object.keys(experiments);
const guidance={
  knn:'Change k or the metric, then move the query across a boundary. Compare selected neighbors and the vote fraction.',
  bayes:'Keep evidence fixed and increase the occupied prior. Watch its effect on log scores and the posterior.',
  linear:'Increase noise and compare held-out RMSE. Replay descent at two learning rates and inspect the residuals.',
  logistic:'Keep the coefficients fixed at a given step and adjust the cutoff to see the distinction between a score and a decision.',
  svm:'Switch kernels and adjust C. Then hold the RBF kernel fixed while varying gamma.',
  tree:'Use depth one to inspect the first split, then increase depth to expand the tree. Try entropy on the same data.',
  forest:'Increase tree count with the seed fixed. Watch the mean stabilize or shift when new trees enter.',
  pca:'Compare scaled and centered-only covariance, then retain a different number of components.',
  manifold:'Compare the three objectives with the same Swiss roll. Decrease the neighborhood size and inspect the resulting embeddings.',
  kmeans:'Adjust k or change the initialization seed while holding the data fixed. Compare silhouette and inertia.'
};
export function Quiz({topic,compact=false}){
  const filter=topic?[topic]:['All topics',...topics.map(t=>t.id)];
  const [which,setWhich]=useState(filter[0]), [scores,setScores]=useStored('assessment',{}), [shown,setShown]=useState(compact?1:8);
  const available=assessment.map((q,i)=>({...q,key:i})).filter(q=>which==='All topics'||q.id===which);
  const answered=available.filter(q=>scores[q.key]!==undefined), correct=answered.filter(q=>scores[q.key]===q.answer).length;
  return <><div className="section-title"><div><span className="eyebrow">Assessment</span><h2>{compact?'Check your understanding':'Practice for the viva'}</h2></div>{!compact&&<div className="actions"><button onClick={()=>setScores(prev=>Object.fromEntries(Object.entries(prev).filter(([i])=>!available.some(q=>q.key===+i))))}>Reset this quiz</button></div>}</div>{!compact&&<div className="feature-grid"><Card><Select label="Topic" value={topicsById[which]?.name??which} options={filter.map(id=>topicsById[id]?.name??id)} onChange={v=>{setWhich(topics.find(t=>t.name===v)?.id??v);setShown(8);}}/></Card><Metrics items={[[ 'Correct',`${correct} / ${answered.length}`],['Answered',`${answered.length} / ${available.length}`]]}/></div>}<div className="quiz-list">{available.slice(0,shown).map(q=><Card key={q.key}><h3>{q.text}</h3><div className="quiz-options">{q.options.map((v,i)=><button key={i} aria-pressed={scores[q.key]===i} className={scores[q.key]!==undefined&&i===q.answer?'correct':scores[q.key]===i?'incorrect':''} onClick={()=>setScores(s=>({...s,[q.key]:i}))}>{v}</button>)}</div>{scores[q.key]!==undefined&&<p role="status"><strong>{scores[q.key]===q.answer?'Correct.':'Review the highlighted answer.'}</strong> {q.explain}</p>}</Card>)}</div>{available.length>shown&&<button onClick={()=>setShown(v=>v+(compact?1:8))}>Show {compact?'another question':'more questions'}</button>}</>;
}
function Concept({topic}){
  return <div className="feature-grid">
    <Card><h2>What and why</h2><p>{topic.summary}</p><p>{topic.why}</p><h3>Working principle</h3><p>{topic.how}</p></Card>
    <Card><h2>Where and when</h2><p>{topic.application}</p><p>{topic.suitable}</p><h3>Limitations</h3><p>{topic.limits}</p></Card>
    <Card><h2>Mathematical formulation</h2><Formula math={topic.formula}/><p>{topic.notation}</p></Card>
    <Card><h2>Worked example</h2><p>{topic.example}</p></Card>
  </div>;
}
export function Academy({group}){
  const chosen=groups.includes(group)?[group]:groups;
  return <><Head eyebrow="NEXORA Academy · MATH 461" title={group?group+' learning':'The mathematics of intelligent living'} text="Work through the revised syllabus, run each model, and connect the result to a decision inside a smart home."/><div className="wrap academy-index">{chosen.map(group=><section key={group}><div className="section-title"><h2>{group}</h2></div><div className="tile-grid">{topics.filter(t=>t.group===group).map(t=><Tile key={t.id} to={'academy/'+t.id} icon={BookOpen} tag={group} title={t.name} description={t.summary}/>)}</div></section>)}</div></>;
}
function TreeView({node,depth}){
  const entries=[];
  const build=(v,d,pos,width)=>{
    entries.push({d,pos,v,children:v.left&&d<depth?[pos-width,pos+width]:[]});
    if(v.left&&d<depth){build(v.left,d+1,pos-width,width*.5);build(v.right,d+1,pos+width,width*.5);}
  };
  build(node,0,320,156);
  const h=Math.max(85,(depth+1)*73);
  return <div className="tree-scroll"><svg role="img" aria-label="Decision tree growth" viewBox={`0 0 640 ${h}`}>
    {entries.flatMap(({d,pos,children})=>children.map((dest,i)=><line key={d+':'+pos+':'+i} x1={pos} x2={dest} y1={d*65+40} y2={(d+1)*65+22} stroke="#b0c8cb"/>))}
    {entries.map(({d,pos,v},i)=><g key={i}><rect x={pos-19} y={d*65+15} width="38" height="27" rx="6" fill={v.value>=.5?'#f1d5c0':'#d1e8ec'} stroke="#a9bcbf"/><text textAnchor="middle" x={pos} y={d*65+32} fontSize="9" fill="#103b50">{v.left&&d<depth?`x${v.f+1} ${pretty(v.t,1)}`:`p ${pretty(v.value,2)}`}</text></g>)}</svg></div>;
}
export function Experiment({id,mode='full'}){
  const lab=experiments[id], [p,set]=useState(()=>defaults(id)), [step,setStep]=useState(null), [view,setView]=useState(mode==='3d'?'3D':'2D');
  const result=useMemo(()=>lab.run(p),[lab,p]);
  const frameIndex=step===null?result.frames.length-1:Math.min(step,result.frames.length-1);
  const frame=result.frames[frameIndex], chart={...result,...frame};
  const scene=frame.scene??result.frames.find(f=>f.scene)?.scene;
  const adjust=(key,value)=>set(prev=>({...prev,[key]:value}));
  const onQuery=p.x===undefined?undefined:([x,y])=>set(prev=>({...prev,x:Math.round(clamp(x,-3,3)*10)/10,y:Math.round(clamp(y,-3,3)*10)/10}));
  return <div className="experiment"><div className="lab-grid"><Card className="parameter-panel"><span className="eyebrow">{lab.tag}</span><h2>Controls</h2><p>{lab.description}</p>{lab.controls.map(c=>c.options?<Select key={c.key} label={c.label} value={p[c.key]} options={c.options} onChange={v=>adjust(c.key,v)}/>:<Slider key={c.key} label={c.label} value={p[c.key]} min={c.min} max={c.max} step={c.step} onChange={v=>adjust(c.key,v)}/>)}
    <button onClick={()=>{set(defaults(id));setStep(null);}}>Reset parameters</button></Card>
    <Card className="plot-card"><div className="plot-head"><div><span className="eyebrow">Computed model output</span><h2>{chart.output??result.output}</h2></div>{scene&&<div className="segmented"><button aria-pressed={view==='2D'} onClick={()=>setView('2D')}>2D</button><button aria-pressed={view==='3D'} onClick={()=>setView('3D')}>3D</button></div>}</div>
      {view==='3D'&&scene?<Suspense fallback={<div className="empty-media">Rendering the 3D plot…</div>}><MathScene data={scene}/></Suspense>:<Plot axes={chart.axes} bounds={chart.bounds} points={chart.points} query={chart.query} centers={chart.centers} bars={chart.bars} region={chart.region} segments={chart.segments} lines={chart.lines} contours={chart.contours} onQuery={id==='linear'||id==='forest'?undefined:onQuery}/>}
      {(id==='knn'||id==='bayes'||id==='logistic'||id==='svm'||id==='tree')&&<div className="plot-legend"><span><i/> Vacant</span><span><i/> Occupied</span><span>Dark marker · query</span></div>}
      <Player count={result.frames.length} step={frameIndex} setStep={setStep}/><p className="step-note" aria-live="polite">{frame.note}</p>
    </Card></div>
    {chart.tree&&<Card><h2>Recursive split structure</h2><TreeView node={chart.tree} depth={chart.depth}/></Card>}
    <div className="feature-grid"><Card><span className="eyebrow">Explain Intelligence</span><h2>Model inspection</h2>{chart.steps?.length>0&&<ol>{chart.steps.map((st,i)=><li key={i}>{st}</li>)}</ol>}<p>{result.details}</p><p><strong>Try this.</strong> {guidance[id]}</p></Card><Card><h2>Evaluation</h2><Metrics items={result.metrics}/>{result.cm&&<Confusion cm={result.cm}/>}<p className="micro">Summary metrics use the final fitted state. Move the animation controls to examine intermediate states.</p></Card></div>
  </div>;
}
export function Lesson({id}){
  const t=topicsById[id];
  if(!t)return <Academy/>;
  return <><Head eyebrow={`MATH 461 · ${t.group}`} title={t.name} text={t.summary}><a className="back-link" href={link('academy')}>All course topics <ArrowRight size={16}/></a></Head>
  <div className="wrap section-stack"><Concept topic={t}/>{id==='math'&&<Foundation/>}
    {experiments[id]&&<Experiment key={id} id={id}/>}
    {id==='face'&&<Suspense fallback={<p>Loading Vision AI…</p>}><Face embedded/></Suspense>}
    {rel[id]&&id!=='math'&&<Tile to={rel[id]} tag="Practical experiment" icon={FlaskConical} title="Work with live inputs" description={t.application}/>}
    <Card><h2>Python implementation</h2><p>Copy into a local Python environment. See the Python laboratory for dependencies and expected outputs.</p><Code code={pythonExamples[id]}/></Card>
    <Quiz key={id} topic={id} compact/>
  </div></>;
}
const collectionDefs={
gallery:['Mathematical Universe','Interact with linked axes, fitted surfaces and feature spaces.','2D and 3D Gallery',Box],
animations:['Animation Laboratory','Pause and inspect successive algorithm states using the same computation behind the final result.','Algorithm execution',Waypoints],
simulations:['Simulation Laboratory','Alter a dataset, threshold or model parameter and recompute the results in your browser.','Computational experiments',Activity]
};
export function Collection({kind,path}){
  const [title,text,tag,Icon]=collectionDefs[kind];
  const [dimension,setDimension]=useState('2D');
  const id=path?.split('/')[0], selected=experiments[id];
  if(id==='face')return <Suspense fallback={<p>Loading Vision AI…</p>}><Face/></Suspense>;
  if(selected)return <><Head eyebrow={tag} title={selected.name} text={selected.description}><a className="back-link" href={link(kind)}>Back to {title} <ArrowRight size={16}/></a></Head><div className="wrap"><Experiment key={path} id={id} mode={path.includes('/3d')?'3d':'full'}/><a className="button" href={link('academy/'+id)}>Read the mathematical lesson <ArrowRight size={16}/></a></div></>;
  return <><Head eyebrow="Research and Intelligence" title={title} text={text}/><div className="wrap section-stack">{kind==='gallery'&&<div className="segmented"><button aria-pressed={dimension==='2D'} onClick={()=>setDimension('2D')}>Interactive 2D</button><button aria-pressed={dimension==='3D'} onClick={()=>setDimension('3D')}>Interactive 3D</button></div>}<div className="tile-grid">{(kind==='gallery'&&dimension==='3D'?gallery3:eids).map(item=><Tile key={item} to={kind+'/'+item+(kind==='gallery'&&dimension==='3D'?'/3d':'')} icon={Icon} tag={kind==='gallery'?dimension+' visualization':tag} title={experiments[item].name} description={experiments[item].description}/>)}{dimension==='2D'&&(kind==='gallery'?<><Tile to="academy/math" icon={ChartNoAxesCombined} tag="2D" title="Mathematical Foundations" description="Explore vectors and squared loss with adjustable coordinates."/><Tile to="data" icon={ChartNoAxesCombined} tag="2D" title="Sensor distributions" description="Choose any numerical feature and recalculate a histogram and correlation matrix."/><Tile to="energybrain" icon={ChartNoAxesCombined} tag="2D" title="Residual explorer" description="Switch fitted models and inspect held-out errors against predicted energy."/></>:<><Tile to={kind+'/face'} icon={ScanFace} tag={tag} title="Face detection" description="Scan candidates with a real model and apply a new display threshold."/><Tile to="energybrain" icon={Cpu} tag={tag} title="EnergyBrain" description="Compare a reading to the real UCI model, with inspectable calculations."/></>)}</div></div></>;
}
const expected={intro:'Error rates 2/3 and 1/3.',math:'One gradient step to [0.4, 0.4].',representation:'The array shapes (2, 2) and (2,).',sklearn:'Two probabilities summing to one.',acquisition:'The extracted cells Temperature and 28.',preprocess:'Two finite standardized test features.',features:'Three rows with cyclical features and an available lag.',validation:'Four chronological validation MAEs.',knn:'Three sorted distances and predicted class 1.',bayes:'Two normalized posterior probabilities.',linear:'Intercept 2, coefficients 3 and 4, and near-zero test MSE.',logistic:'A class-1 probability and the decision at threshold 0.65.',svm:'Indices of support vectors and the origin decision score.',tree:'Readable split thresholds and a predicted class.',forest:'Individual tree outputs followed by their mean.',pca:'Four projected rows and two explained-variance fractions.',manifold:'A 150 × 2 embedding for each method.',kmeans:'Two centroids, inertia and silhouette.',face:'Detected (x,y,width,height) rectangles, depending on the input.'};
export function PythonLab(){
  const [id,set]=useState('intro');
  return <><Head eyebrow="NEXORA Academy" title="Python & Scikit-learn" text="Copy reproducible examples and compare their steps with the browser laboratories."/><div className="wrap feature-grid"><Card><Select label="Example" value={topicsById[id].name} options={topics.map(t=>t.name)} onChange={v=>set(topics.find(t=>t.name===v).id)}/><h2>Dependencies</h2><p>Python 3.10+. Most examples use NumPy, pandas and scikit-learn. The face example uses opencv-python with a local image.</p><p><code>python -m pip install numpy pandas scikit-learn opencv-python</code></p><h3>Expected output</h3><p>{expected[id]}</p><a className="button" href={link('academy/'+id)}>Open the lesson <ArrowRight size={16}/></a></Card><Card key={id}><h2>{topicsById[id].name}</h2><Code code={pythonExamples[id]}/><p className="micro">Run this Python example locally. Browser simulations use separate JavaScript implementations.</p></Card></div></>;
}
const applications=[
 ['Smart home automation','Logistic regression','Temperature, light, motion and time','Trigger lighting from occupancy scores','Motionless occupants and privacy constraints.','academy/logistic'],
 ['Energy management','Random forest regression','Historic appliance Wh, environmental readings','Identify periods with higher expected demand','A one-building model may generalize poorly.','energybrain'],
 ['Interior styling','k-nearest neighbors','Room size, style, budget and local preferences','Suggest suitable reference interiors','Synthetic examples require validation with actual design feedback.','stylist'],
 ['Occupancy detection','Gaussian naive Bayes','Labeled light, temperature and CO₂ readings','Estimate when a monitored room is vacant','Sensor correlations can lead to overconfident scores.','presence'],
 ['Security cameras','Object detection','Annotated bounding boxes under diverse conditions','Find face locations in a locally selected still','Pose, occlusion and camera placement affect detection.','vision'],
 ['Sensor analytics','PCA','Calibrated environmental sensor channels','Compress correlated signals before analysis','Low-variance features might still carry important events.','academy/pca'],
 ['Predictive maintenance','Classification and survival models','Temperatures, vibrations and service logs','Flag equipment for inspection','Rare failures and maintenance changes complicate evaluation.','arena'],
 ['Agriculture','Regression and classification','Weather history, soil moisture and timestamps','Inform irrigation and detect stress','Regional climate and crop varieties affect transfer.','academy/linear'],
 ['Healthcare','Regularized classification','Representative, consented clinical measurements','Support exploratory risk research','Clinical decisions require domain validation, oversight and fairness testing.','academy/validation'],
 ['Retail','Time-series regression','Orders, stockouts and holidays','Estimate future product demand','Past sales exclude unmet demand during stockouts.','energybrain'],
 ['Education','Clustering and carefully evaluated classifiers','Consented practice activity and assessment records','Explore learning support patterns','Protect privacy and avoid high-stakes automated decisions.','academy/kmeans']
];
export function Applications(){
  return <><Head eyebrow="Research and Intelligence" title="Real-world applications" text="Link each decision to the observations, model and limitations that shape it."/ ><div className="wrap tile-grid">{applications.map(([name,model,data,use,limit,to])=><Card key={name}><Lightbulb size={20}/><h2>{name}</h2><p><strong>Model</strong> {model}</p><p><strong>Data</strong> {data}</p><p><strong>Use</strong> {use}</p><p><strong>Limit</strong> {limit}</p><a className="back-link" href={link(to)}>Try the method <ArrowRight size={16}/></a></Card>)}</div></>;
}
export function Artifacts(){
  const entries=[
    ['energybrain',Cpu,'EnergyBrain','Estimate next-interval appliance energy under a recorded sensor scenario.'],
    ['vision',ScanFace,'Vision AI','Find faces in an image using local model inference and inspect real detection scores.'],
    ['presence',Activity,'Presence AI','Use five environmental measurements to estimate room occupancy.'],
    ['academy/kmeans',Layers3,'Habit Intelligence','Cluster synthetic behavior profiles and inspect centroid movement.'],
    ['data',Database,'Sensor Studio','Clean and compare uploaded tables, engineer features and export the result.'],
    ['arena',GitCompareArrows,'Model Arena','Compare fitted models with consistent data and metrics.']
  ];
  return <><Head eyebrow="Research and Intelligence" title="Digital artifacts" text="Use the models and data tools behind the demonstration home."/><div className="wrap tile-grid">{entries.map(([id,Icon,title,description])=><Tile key={id} to={id} icon={Icon} tag="Working tool" title={title} description={description}/>)}</div></>;
}
