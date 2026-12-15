import React,{useEffect,useState,lazy,Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import {Activity,ArrowDown,ArrowRight,ArrowUpRight,BookOpen,Box,ChartNoAxesCombined,ChevronDown,CircuitBoard,Cpu,FlaskConical,GitBranch,House,Layers3,Menu,ScanFace,ShoppingBag,Sparkles,Sun,Target,X,Zap} from 'lucide-react';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/space-grotesk/400.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/600.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/jetbrains-mono/400.css';
import 'katex/dist/katex.min.css';
import './style.css';
import {Card,Head,Metrics,Table,Tile,link,pretty,useStored} from './ui.jsx';
import {Academy,Applications,Artifacts,Collection,Lesson,PythonLab,Quiz} from './Academic.jsx';
import {Arena,EnergyBrain,Presence,WhatIf} from './Applied.jsx';
import {DataLab,Datasets} from './Data.jsx';
import {Habitat,Command,Energy,Multan,Stylist,Studio,Store,Cart,products,useHome} from './Living.jsx';
import {totalPower} from './home-state.js';
const HouseScene=lazy(()=>import('./Scene.jsx').then(m=>({default:m.HouseScene})));
const Face=lazy(()=>import('./Face.jsx'));
export const GITHUB='https://github.com/zainabakramrao18/NEXORA-Smart-Living';

const menu={
 'Smart Living':[['home','Home'],['habitat','NEXORA Habitat'],['studio','Interior Styling Studio'],['stylist','AI Interior Stylist'],['command','Command Centre'],['energy','Energy Intelligence'],['multan','Multan Mode'],['store','Smart Technology Store'],['cart','Shopping Cart']],
 'Research & Intelligence':[['xray','NEXORA X-Ray'],['academy/math','ML and Mathematical Foundations'],['data','Data Laboratory'],['supervised','Supervised Learning'],['unsupervised','Unsupervised Learning'],['gallery','2D and 3D Visualization Gallery'],['animations','Animation Laboratory'],['simulations','Simulation Laboratory'],['what-if','What-if Playground'],['arena','Model Arena'],['artifacts','Digital Artifacts'],['applications','Real-world Applications']],
 'Academy':[['academy','All Course Topics'],['python','Python & Scikit-learn Laboratory'],['datasets','Dataset Repository'],['assessment','Assessment Centre'],['energybrain','EnergyBrain Semester Project']],
 'Information':[['judge','Judge Mode'],['student','Student Profile'],['about','About NEXORA'],['references','References'],['declaration','AI-use Declaration'],[GITHUB,'GitHub Repository']]
};
const href=id=>id.startsWith('http')?id:link(id);
const researchRoutes=['xray','academy','data','supervised','unsupervised','gallery','animations','simulations','what-if','arena','artifacts','applications','python','datasets','assessment','energybrain','presence','vision'];
const aboutRoutes=['student','about','references','declaration'];
const mainlinks=[['habitat','Habitat'],['energy','Energy'],['store','Store']];
function Brand(){return <a className="brand" href={link('home')} aria-label="NEXORA Smart Living home"><img src="/icon.svg" width="38" height="38" alt=""/><span><strong>NEXORA</strong><small>SMART LIVING</small></span></a>;}
function Drop({label,links,route,icon}){
  const [open,setOpen]=useState(false);
  useEffect(()=>setOpen(false),[route]);
  return <div className="nav-drop" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false);}} onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);e.currentTarget.querySelector('button')?.focus();}}}>
    <button aria-expanded={open} onClick={()=>setOpen(x=>!x)}>{icon}{label}<ChevronDown size={13}/></button>{open&&<div className="nav-popover">{links.map(([id,n])=><a key={id} href={href(id)} className={route===id?'active':''} onClick={()=>setOpen(false)}>{n}</a>)}</div>}
  </div>;
}
function Header({route,cart}){
  const [mobile,setMobile]=useState(false);
  useEffect(()=>setMobile(false),[route]);
  const count=Object.values(cart).reduce((a,b)=>a+b,0);
  return <header className="site-header"><div className="header-inner wrap"><Brand/><nav aria-label="Main navigation" className="desktop-nav">{mainlinks.map(([id,label])=><a key={id} href={link(id)} className={route===id?'active':''}>{label}</a>)}<Drop label="Smart Living" links={menu['Smart Living']} route={route}/><Drop label="Research" links={menu['Research & Intelligence']} route={route}/><Drop label="Academy" links={menu.Academy} route={route}/></nav><div className="header-actions"><a href={link('cart')} className="icon-button" aria-label={`Shopping cart, ${count} items`}><ShoppingBag size={18}/>{count>0&&<sup>{count}</sup>}</a><a className="button judge-button" href={link('judge')}>Judge Mode <ArrowUpRight size={15}/></a><button className="mobile-menu-btn" aria-label={mobile?'Close navigation':'Open navigation'} aria-expanded={mobile} onClick={()=>setMobile(v=>!v)}>{mobile?<X size={22}/>:<Menu size={22}/>}</button></div></div>{mobile&&<nav className="mobile-nav" aria-label="Mobile navigation">{Object.entries(menu).map(([name,entries])=><div key={name}><h2>{name}</h2>{entries.map(([id,n])=><a href={href(id)} key={id} onClick={()=>setMobile(false)}>{n}</a>)}</div>)}</nav>}</header>;
}
function Sidebar({route}){
  return <aside className="sidebar"><div className="side-inner"><span className="eyebrow"><FlaskConical size={15}/> Scientific laboratories</span>{['Research & Intelligence','Academy'].map(name=><nav aria-label={name} key={name}><h2>{name}</h2>{menu[name].map(([id,label])=><a aria-current={route===id?'page':undefined} key={id} href={link(id)}>{label}</a>)}</nav>)}</div></aside>;
}
function Footer(){return <footer className="footer"><div className="wrap footer-grid"><div><Brand/><p>Intelligence Begins at Home.</p><p>Multan, Pakistan · MATH 461</p></div><div><h2>Explore</h2><a href={link('habitat')}>Habitat</a><a href={link('academy')}>ML Academy</a><a href={link('energybrain')}>EnergyBrain</a></div><div><h2>Project</h2>{menu.Information.map(([id,label])=><a key={id} href={href(id)}>{label}</a>)}</div><div><h2>Student</h2><p>Zainab Akram<br/>BS Mathematics · Semester VII<br/>CASPAM, Bahauddin Zakariya University</p></div></div><div className="wrap footer-note">NEXORA Smart Living · University competition demonstration</div></footer>;}

function HomePage({home}){
  const [progress,setProgress]=useState(0),[view,setView]=useState(false);
  useEffect(()=>{
    const el=document.getElementById('experience'), tick=()=>{const box=el?.getBoundingClientRect();if(box)setProgress(Math.max(0,Math.min(1,-box.top/(box.height*.56))));};
    window.addEventListener('scroll',tick,{passive:true});tick();return()=>window.removeEventListener('scroll',tick);
  },[]);
  const active=home.devices.filter(d=>d.on).length;
  return <>
  <section className="hero" id="experience"><div className="wrap hero-grid"><div className="hero-intro"><span className="eyebrow hero-kicker"><i/> MULTAN, PAKISTAN · SMART HOME LAB</span><h1>Intelligence<br/>begins at <em>home.</em></h1><p>Step inside an intelligent home. Style its rooms, control its virtual devices and explore the machine learning behind every decision.</p>
  <div className="actions hero-actions"><a className="button primary" href={link('habitat')} onClick={()=>home.setRoom('Entrance')}>Enter the Habitat <ArrowRight size={18}/></a><a className="button outline" href={link('academy')}>Explore ML Academy <ArrowUpRight size={16}/></a></div>
  <div className="hero-data"><span><i/>{active} virtual devices active</span><span><Zap size={15}/>{pretty(totalPower(home.devices)/1000,2)} kW estimated load</span></div></div>
  <div className="hero-visual"><div className={'hero-model '+(view?'cutaway':'')}><div className="scene-label"><Box size={16}/><span>THE NEXORA RESIDENCE</span></div>
  <Suspense fallback={<div className="hero-poster"/>}><HouseScene hero progress={view?1:progress} night={home.night} styles={home.styles} devices={home.devices} onRoom={r=>{home.setRoom(r);location.hash=link('habitat');}}/></Suspense>
  <div className="hero-model-controls"><button aria-pressed={!view} onClick={()=>setView(false)}>Exterior</button><button aria-pressed={view} onClick={()=>setView(true)}>Cutaway</button></div><span className="hero-stage">{view||progress>.68?'INTERIOR CUTAWAY':'LIVE 3D MODEL'}</span></div>
  </div></div></section>
  <section className="stat-band"><div className="wrap stat-grid">{[['10','Explorable spaces'],['19','MATH 461 topics'],['06','Mathematical 3D views'],['03','Measured UCI datasets']].map(([n,l])=><div key={l}><strong>{n}</strong><span>{l}</span></div>)}</div></section>
  <section className="wrap home-section"><div className="section-title"><div><span className="eyebrow">Smart Living</span><h2>Explore the residence</h2></div><a className="back-link" href={link('habitat')}>Open Habitat <ArrowUpRight size={17}/></a></div>
  <div className="home-feature"><a className="interior-editorial" href={link('studio')}><img src="/media/interior.webp" alt="NEXORA concept living room in warm ivory and natural wood" loading="lazy"/><div><span className="eyebrow">Interior Styling Studio</span><h3>Style your space.</h3><p>Enter a room. Work with color, light, materials and furniture.</p><span className="editorial-arrow"><ArrowUpRight size={22}/></span></div></a><div className="home-feature-aside"><Tile to="command" tag="Virtual device control" title="Command Centre" description="Set lights, climate and devices. Watch room state and estimated load update together." icon={CircuitBoard}/><Tile to="energy" tag="Live estimates" title="Energy Intelligence" description="Model appliance runtime, tariffs and solar output. Inspect the machine learning forecast." icon={Zap}/></div></div>
  </section>
  <section className="research-band"><div className="wrap home-section"><div className="section-title"><div><span className="eyebrow">NEXORA Research & Intelligence</span><h2>Open the mathematics.</h2></div><a className="button" href={link('academy')}>All course topics <ArrowRight size={17}/></a></div><div className="tile-grid"><Tile icon={Layers3} to="gallery" tag="2D and 3D" title="Mathematical Universe" description="Rotate principal axes, inspect a regression plane and unfold the Swiss roll."/><Tile icon={Cpu} to="energybrain" tag="Semester project" title="EnergyBrain" description="Predict appliance energy with a complete, reproducible learning pipeline."/><Tile icon={FlaskConical} to="what-if" tag="What-if playground" title="NEXORA Time Machine" description="Compare two scenarios and work out what changed in the data or model."/></div></div></section>
  <section className="wrap home-section"><div className="section-title"><div><span className="eyebrow">NEXORA collection</span><h2>Featured intelligent products</h2></div><a className="back-link" href={link('store')}>Shop the collection <ArrowUpRight size={17}/></a></div><div className="tile-grid">{[products[0],products[2],products[3]].map((d,i)=><Tile key={d.id} to="store" tag={d.category} title={d.name} description={d.desc+' · PKR '+d.price.toLocaleString()} icon={[Sun,Sparkles,Activity][i]}/>)}</div></section>
  <section className="wrap home-section about-home"><div><span className="eyebrow">CASPAM · Bahauddin Zakariya University</span><h2>Machine learning<br/>you can demonstrate.</h2><p>A MATH 461 project by <strong>Zainab Akram</strong>, BS Mathematics, Semester VII. Roll number pending.</p></div><div><h3>Learning objectives</h3><ul><li>Translate mathematical models into working browser experiments.</li><li>Interpret changing model outputs and held-out metrics.</li><li>Connect the effects of data, assumptions and fitted algorithms to smart-home decisions.</li></ul><a href={link('judge')} className="button primary">Start Judge Mode <ArrowRight size={17}/></a></div></section>
  </>;
}
const judgeSteps=[
 ['home','Homepage and brand','Start with the fictional residence and explain its purpose.'],
 ['habitat','Interactive walkthrough','Orbit the exterior, enter the living room and toggle a device.'],
 ['studio','Interior styling','Apply Modern Pakistani, change one finish and save a room locally.'],
 ['command','Smart appliance control','Toggle the AC or select Away mode and inspect load.'],
 ['energy','Energy dashboard','Change tariff and runtime, then compare solar and grid estimates.'],
 ['multan','Multan Mode','Compare Summer and Heatwave with the same household budget.'],
 ['academy/math','Mathematical foundations','Work through Bayes or a gradient step with numerical inputs.'],
 ['gallery/knn','Interactive 2D experiment','Move the query point and compare Euclidean with Manhattan neighbors.'],
 ['gallery/pca/3d','Interactive 3D experiment','Rotate the principal axes and retain a different number of components.'],
 ['animations/linear','Algorithm animation','Replay gradient descent and explain the objective.'],
 ['what-if','What-if analysis','Change one assumption and explain the metric change.'],
 ['arena','Model comparison','Compare validation and held-out results for the three estimators.'],
 ['artifacts','Digital artifacts','Run Presence AI or inspect an image locally in Vision AI.'],
 ['energybrain','EnergyBrain semester project','Explain chronological splitting, lag features and residuals.'],
 ['datasets','Dataset provenance','Check UCI metadata, source archives and sample rules.'],
 ['declaration','GitHub and AI-use declaration','Open the public repository and explain your own verified contributions.']
];
const rubricRows=[
 ['Course coverage','10','19 topic pages and a question bank','academy'],['Mathematical correctness','15','Formulations, worked examples and live numerical calculations','academy/math'],['2D visualization','7','Decision regions, residuals, distributions and embeddings','gallery'],['3D visualization','8','Six rotatable mathematical views','gallery'],['Algorithm animations','8','Stepwise model states and real face detection windows','animations'],['Dynamic simulations','10','Browser-recomputed ML experiments','simulations'],['What-if analysis','10','Side-by-side scenarios','what-if'],['Digital artifacts','12','Prediction, detection, clustering, data and evaluation tools','artifacts'],['End-to-end ML project','5','EnergyBrain UCI data and chronological evaluation','energybrain'],['Design and UX','5','Commercial navigation and research sidebar','home'],['Technical quality','5','Source, model reproduction and tests','references'],['Originality and presentation','5','Smart home context and student declaration','declaration']
];
function Judge(){
  const [step,setStep]=useStored('judge-step',0), j=Math.max(0,Math.min(judgeSteps.length-1,step)),[path,title,note]=judgeSteps[j];
  return <><Head eyebrow="MATH 461 competition demonstration" title="Judge Mode" text="Work through the project in a guided sequence, then use the rubric evidence to locate each experiment."/><div className="wrap section-stack">
    <Card className="judge-current"><span className="eyebrow">Demonstration {j+1} of {judgeSteps.length}</span><h2>{title}</h2><p>{note}</p><div className="actions"><a className="button primary" href={link(path)}>Open this demonstration <ArrowRight size={17}/></a><button disabled={!j} onClick={()=>setStep(j-1)}>Previous</button><button disabled={j===judgeSteps.length-1} onClick={()=>setStep(j+1)}>Next demonstration</button><button onClick={()=>setStep(0)}>Restart</button></div></Card>
    <div className="judge-list">{judgeSteps.map(([id,t],i)=><button aria-pressed={i===j} key={id} onClick={()=>setStep(i)}><span>{i+1}</span>{t}</button>)}</div>
    <Card><h2>Competition readiness and evidence</h2><Table heads={['Criterion','Marks','Evidence to demonstrate']} rows={rubricRows.map(([c,m,d,l])=>[c,m,<a href={link(l)}>{d} <ArrowUpRight size={13}/></a>])}/><p>The rubric allocates 100 marks. This page links to working evidence for a judge to inspect without assigning itself a score. The repository provides the check results and known limitations.</p></Card>
    <Card><h2>Viva cues</h2><ul><li>Show your selected objective and define its notation. Derive one gradient descent update by hand.</li><li>Explain why a feature computed from the future would leak information into evaluation.</li><li>Explain why validation selected the forest and what the later linear-regression result reveals.</li><li>Pick an unexpected query and walk through an actual model decision path or neighbor vote.</li><li>Describe what you personally changed, tested and verified. Update the declaration with your own account.</li></ul></Card>
  </div></>;
}
function Xray(){
  const stages=[['Sensor data','Start with raw features and units. Use the measured or simulated provenance shown at each tool.'],['Preprocessing','Use train-fitted normalization where applicable, and keep inference transforms aligned with training.'],['Feature engineering','Add only information available at inference, such as a past Wh reading or cyclical time.'],['ML model','Trace coefficients, neighbors, splits, or ensemble elements.'],['Prediction','Inspect probability, vote, score or interval Wh as appropriate.'],['Interpretation','Contrast explanation with held-out error and a known limitation.'],['Intelligent home response','Apply a scenario threshold or explain a virtual device decision.']];
  const [stage,setStage]=useState(0);
  return <><Head eyebrow="Explain Intelligence" title="NEXORA X-Ray" text="Trace the numbers inside a prediction from raw readings to an action."/><div className="wrap section-stack"><div className="pipeline">{stages.map(([name],i)=><button key={name} aria-pressed={stage===i} onClick={()=>setStage(i)}>{name}</button>)}</div><Card><h2>{stages[stage][0]}</h2><p>{stages[stage][1]}</p></Card><div className="tile-grid"><Tile icon={Activity} to="presence" tag="Classifier" title="Probability and log odds" description="Inspect raw and scaled values, coefficient contributions and confusion counts."/><Tile icon={GitBranch} to="academy/tree" tag="Actual decision path" title="Recursive rules" description="Review split variable, threshold and information gain along the query path."/><Tile icon={Cpu} to="energybrain" tag="Ensemble and regression" title="Energy prediction" description="Inspect tree outputs, aggregate predictions and held-out residuals."/><Tile icon={ScanFace} to="vision" tag="Detection scores" title="Candidate windows" description="Replay detections with a changing confidence threshold."/><Tile icon={Sparkles} to="stylist" tag="Neighbor weights" title="Interior recommendations" description="See which synthetic examples matched and their learned distance ranking."/></div></div></>;
}
function Info({type}){
  const [contribution,setContribution]=useStored('original-work','');
  if(type==='declaration')return <><Head eyebrow="Transparency" title="AI-use declaration" text="Record assistance, cite the materials used, and identify the work you can demonstrate in the viva."/><div className="wrap feature-grid"><Card><h2>AI-assisted development</h2><p>ChatGPT assisted with the website architecture, interface implementation, generated architectural imagery, original procedural 3D code, lesson drafts, model training code, testing and deployment attempts. Reported evaluation values are computed from the cited dataset observations. See GitHub for source, methods, assets and verification results.</p><p>External data, model weights and dependencies are attributed in the repository. Synthetic examples are identified where used.</p><a href={GITHUB} className="button">Public GitHub repository <ArrowUpRight size={16}/></a></Card><Card><h2>Student contributions</h2><p>Use this local draft to record your concept development, design decisions, testing, changes and verification. Include the verified account in your competition submission.</p><label className="field"><span>Original work statement</span><textarea value={contribution} onChange={e=>setContribution(e.target.value)} placeholder="Describe your contribution in your own words." rows="8"/></label><p className="micro">Saved only in this browser. The repository README includes an editable declaration section.</p></Card></div></>;
  if(type==='student')return <><Head eyebrow="Student profile" title="Zainab Akram" text="BS Mathematics, Semester VII · CASPAM, Bahauddin Zakariya University, Multan, Pakistan."/><div className="wrap feature-grid"><Card><h2>MATH 461 Machine Learning</h2><p><strong>Roll number</strong> Pending</p><p><strong>Course instructor</strong> Prof. Dr. Imran Javaid</p><p><strong>Theme</strong> From Mathematical Knowledge to Interactive Digital Artifacts.</p></Card><Card><h2>Project overview</h2><p>NEXORA Smart Living connects home automation, interior design and energy management to a hands-on machine learning curriculum.</p><a className="button" href={link('judge')}>Open Judge Mode <ArrowRight size={16}/></a></Card></div></>;
  if(type==='about')return <><Head eyebrow="NEXORA Smart Living" title="Intelligence Begins at Home." text="Style Your Space. Control Your Home. Live Intelligently."/><div className="wrap feature-grid"><Card><h2>A Multan smart living concept</h2><p>NEXORA is a proposed technology company for intelligent home automation, energy management, interior styling, and smart product selection. The home and store are fully virtual demonstrations.</p></Card><Card><h2>A project you can interrogate</h2><p>Students and judges can move from a household action to its model, inspect the mathematical formulation, and repeat the result after changing a parameter.</p><a className="button" href={link('xray')}>Explore Explain Intelligence <ArrowRight size={16}/></a></Card></div></>;
  return <><Head eyebrow="Project information" title="References and acknowledgements" text="Find the data sources, learning references, libraries and attribution behind the website."/><div className="wrap feature-grid"><Card><h2>Mathematical and academic references</h2><ul><li>CASPAM, MATH 461 Website Competition Student Instructions, Fall 2026.</li><li><a href="https://www.statlearning.com/">James et al., An Introduction to Statistical Learning</a>.</li><li><a href="https://mml-book.github.io/">Deisenroth, Faisal and Ong, Mathematics for Machine Learning</a>.</li><li><a href="https://scikit-learn.org/stable/user_guide.html">Scikit-learn User Guide</a>.</li><li><a href={link('datasets')}>UCI dataset documentation and licenses</a>.</li></ul></Card><Card><h2>Software and visual assets</h2><p>React, Vite, Three.js, KaTeX, ml-matrix, Papa Parse, Lucide and face-api are credited with dataset attributions and reproduction instructions in the README. The fictional residence is modeled procedurally. The editorial room illustration uses AI-generated imagery.</p><a className="button" href={GITHUB}>View source and README <ArrowUpRight size={16}/></a></Card></div></>;
}
function App(){
  const read=()=>decodeURIComponent(location.hash.replace(/^#\/?/,'')).replace(/\/$/,'')||'home';
  const [route,setRoute]=useState(read), home=useHome();
  useEffect(()=>{const changed=()=>{setRoute(read());window.scrollTo(0,0);};window.addEventListener('hashchange',changed);return()=>window.removeEventListener('hashchange',changed);},[]);
  const [base,...rest]=route.split('/'),path=rest.join('/');
  useEffect(()=>{document.title=(route==='home'?'Intelligence Begins at Home':([ ...Object.values(menu).flat() ].find(([id])=>id===route)?.[1]??'Research Laboratory'))+' · NEXORA Smart Living';},[route]);
  const views={habitat:<Habitat home={home}/>,studio:<Studio home={home}/>,stylist:<Stylist/>,command:<Command home={home}/>,energy:<Energy home={home}/>,multan:<Multan/>,store:<Store home={home}/>,cart:<Cart home={home}/>,academy:path?<Lesson key={path} id={path}/>:<Academy/>,supervised:<Academy group="Supervised"/>,unsupervised:<Academy group="Unsupervised"/>,data:<DataLab/>,datasets:<Datasets/>,gallery:<Collection kind="gallery" path={path}/>,animations:<Collection kind="animations" path={path}/>,simulations:<Collection kind="simulations" path={path}/>,python:<PythonLab/>,assessment:<><Head eyebrow="NEXORA Academy" title="Assessment Centre" text="Build mathematical fluency across all 19 course topics. Answers, feedback and progress stay in this browser."/><div className="wrap"><Quiz/></div></>,arena:<Arena/>,energybrain:<EnergyBrain/>,presence:<Presence/>,vision:<Suspense fallback={<div className="wrap">Loading Vision AI…</div>}><Face/></Suspense>,'what-if':<WhatIf/>,applications:<Applications/>,artifacts:<Artifacts/>,xray:<Xray/>,judge:<Judge/>};
  const view=base==='home'?<HomePage home={home}/>:aboutRoutes.includes(base)?<Info type={base}/>:views[base]??<><Head eyebrow="NEXORA Smart Living" title="Page not found" text="Choose an available experience from the menu."/><div className="wrap"><a className="button primary" href={link('home')}>Return Home</a></div></>;
  const science=researchRoutes.includes(base);
  return <><a className="skip-link" href="#nexora-main" onClick={e=>{e.preventDefault();document.getElementById('nexora-main')?.focus();}}>Skip to main content</a><Header route={route} cart={home.cart}/><div className={science?'science-shell':''}>{science&&<Sidebar route={route}/>}<main id="nexora-main" tabIndex={-1} className={base==='home'?'homepage':'inner-page'} key={base}>{view}</main></div><Footer/></>;
}
createRoot(document.getElementById('root')).render(<App/>);
