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
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import 'katex/dist/katex.min.css';
import './style.css';
import './villa.css';
import './nexora-ai.css';
import {Card,Head,Metrics,Table,Tile,link,pk,pretty,useStored} from './ui.jsx';
import {Academy,Applications,Artifacts,Collection,Lesson,PythonLab,Quiz} from './Academic.jsx';
import {Arena,EnergyBrain,Presence,WhatIf} from './Applied.jsx';
import {DataLab,Datasets} from './Data.jsx';
import {Habitat,Command,Energy,Multan,Stylist,Studio,Store,Cart,ProductDetails,useHome,products} from './Living.jsx';
import {totalPower} from './home-state.js';
import {roomImage, rooms, spaces} from './villa-design.js';
import {DemoGallery} from './RoomCompare.jsx';
import {designStyles} from './design-data.js';
const Redesign=lazy(()=>import('./Redesign.jsx'));
const FloorPlan=lazy(()=>import('./Redesign.jsx').then(module=>({default:module.FloorPlan})));
const Face=lazy(()=>import('./Face.jsx'));
export const GITHUB='https://github.com/zainabakramrao18/NEXORA-Smart-Living';

const menu={
 'Smart Living':[['home','Home'],['redesign','AI Room Redesign'],['habitat','NEXORA Habitat'],['floor-plan','Floor Plan Reference'],['studio','Interior Styling Studio'],['stylist','AI Interior Stylist'],['command','Command Centre'],['energy','Energy Intelligence'],['multan','Multan Mode'],['store','Smart Technology Store'],['cart','Shopping Cart']],
 'Research & Intelligence':[['xray','NEXORA X-Ray'],['academy/math','ML and Mathematical Foundations'],['data','Data Laboratory'],['supervised','Supervised Learning'],['unsupervised','Unsupervised Learning'],['gallery','2D and 3D Visualization Gallery'],['animations','Animation Laboratory'],['simulations','Simulation Laboratory'],['what-if','What-if Playground'],['arena','Model Arena'],['artifacts','Digital Artifacts'],['applications','Real-world Applications']],
 'Academy':[['academy','All Course Topics'],['python','Python & Scikit-learn Laboratory'],['datasets','Dataset Repository'],['assessment','Assessment Centre'],['energybrain','EnergyBrain Semester Project']],
 'Information':[['judge','Judge Mode'],['student','Student Profile'],['about','About NEXORA'],['references','References'],['declaration','AI-use Declaration'],[GITHUB,'GitHub Repository']]
};
const href=id=>id.startsWith('http')?id:link(id);
const researchRoutes=['xray','academy','data','supervised','unsupervised','gallery','animations','simulations','what-if','arena','artifacts','applications','python','datasets','assessment','energybrain','presence','vision'];
const aboutRoutes=['student','about','references','declaration'];
const mainlinks=[['redesign','AI Design'],['habitat','Habitat'],['energy','Energy'],['store','Store']];
function Brand(){return <a className="brand" href={link('home')} aria-label="NEXORA Smart Living home"><img src="/icon.svg" width="38" height="38" alt=""/><span><strong>NEXORA <em>AI</em></strong><small>SMART LIVING</small></span></a>;}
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
function Footer(){return <footer className="footer"><div className="wrap footer-grid"><div><Brand/><p>Intelligence Begins at Home.</p><p>Multan, Pakistan · MATH 461</p></div><div><h2>Explore</h2><a href={link('redesign')}>AI Room Redesign</a><a href={link('habitat')}>Habitat</a><a href={link('academy')}>ML Academy</a><a href={link('energybrain')}>EnergyBrain</a></div><div><h2>Project</h2>{menu.Information.map(([id,label])=><a key={id} href={href(id)}>{label}</a>)}</div><div><h2>Student</h2><p>Zainab Akram<br/>BS Mathematics · Semester VII<br/>CASPAM, Bahauddin Zakariya University</p></div></div><div className="wrap footer-note">NEXORA Smart Living · University competition demonstration</div></footer>;}

function HomePage({home}){
  const active=home.devices.filter(d=>d.on).length;
  const enter=(route,room)=>({href:link(route),onClick:()=>home.setRoom(room)});
  return <>
    <section className="nx-hero">
      <div className="nx-hero-copy">
        <span className="eyebrow"><Sparkles size={14}/> AI interior design and smart living</span>
        <h1>Reimagine Your Space.<br/><em>Redefine Your Life.</em></h1>
        <p>Design your dream interior, explore intelligent spaces and bring your home to life with AI.</p>
        <div className="actions"><a className="button primary" href={link('redesign')}>Redesign My Room <ArrowRight size={18}/></a><a className="button nx-outline" {...enter('habitat','')}>Explore 3D Home <ArrowUpRight size={17}/></a></div>
      </div>
      <figure className="nx-hero-visual">
        <picture className="nx-hero-image">
          <source media="(max-width: 650px)" srcSet="/media/villa/hero-small.webp"/>
          <img src="/media/villa/hero.webp" alt="Travertine and walnut NEXORA villa at dusk beside its infinity pool" width="1774" height="887" fetchPriority="high"/>
        </picture>
        <figcaption><span>NEXORA Residence · Architectural concept</span><a {...enter('habitat','')} aria-label="Visit NEXORA Habitat"><ArrowUpRight size={19}/></a></figcaption>
      </figure>
    </section>
    <section className="wrap nx-redesign-feature">
      <div className="nx-redesign-intro"><span className="eyebrow">AI Interior Design Studio</span><h2>Same room.<br/><em>A new point of view.</em></h2><p>Compare five transformations, then use your own photo to explore finishes, palettes and pieces that fit your budget.</p><a className="back-link" href={link('redesign')}>Open the photo studio <ArrowUpRight size={17}/></a></div>
      <DemoGallery/>
    </section>
    <section className="residence-status"><div className="wrap"><div><span>Virtual devices active</span><strong>{active}</strong></div><div><span>Estimated live load</span><strong>{pretty(totalPower(home.devices)/1000,2)} <small>kW</small></strong></div><div><span>Connected spaces</span><strong>{rooms.length}</strong></div><div><a href={link('academy')}><span>Machine learning academy</span><strong>19 <small>topics</small> <ArrowUpRight size={17}/></strong></a></div></div></section>
    <section className="wrap villa-editorial" id="residence-rooms">
      <div className="residence-section-head"><div><span className="eyebrow">NEXORA Habitat</span><h2>Explore your intelligent home.</h2></div><a className="back-link" {...enter('habitat','')}>Open the live 3D villa <ArrowUpRight size={17}/></a></div>
      <div className="residence-feature-grid">
        {['Living room','Kitchen','Master bedroom','Bathroom'].map((room,i)=><a className={'villa-feature-tile '+(i===0?'villa-feature-lead':'')} key={room} {...enter('habitat',room)}>
          <img src={roomImage(room)} alt={spaces[room].title+' architectural concept'} width="480" height="358" loading="lazy"/>
          <div><div><h3>{spaces[room].title}</h3><p>{spaces[room].style}</p></div><ArrowUpRight size={22}/></div>
        </a>)}
      </div>
    </section>
    <section className="residence-studio-band"><div className="wrap residence-studio-inner">
      <picture><img src="/media/villa/dining.webp" alt="Walnut dining table and sculptural bronze chandelier in the NEXORA villa concept" width="480" height="358" loading="lazy"/></picture>
      <div><span className="eyebrow">Interior Styling Studio</span><h2>Make it your own.</h2><p>Compare ten interior styles in the live model. Change the finishes, furniture and lighting, then save a design or shop the pieces that fit.</p><div className="actions"><a className="button villa-primary" {...enter('studio','Dining room')}>Start styling <ArrowRight size={18}/></a><a className="button villa-secondary" href={link('floor-plan')}>Use a floor plan <ArrowUpRight size={16}/></a></div></div>
    </div></section>
    <section className="wrap nx-style-gallery">
      <div className="residence-section-head"><div><span className="eyebrow">Popular interior styles</span><h2>Find your design language.</h2></div><a className="back-link" href={link('redesign')}>All studio options <ArrowUpRight size={17}/></a></div>
      <div className="nx-style-grid">{designStyles.map(style=><a key={style.name} href={link('redesign/'+style.name.toLowerCase().replaceAll(' ','-'))}><img src={style.photo} alt="" width="410" height="248" loading="lazy"/><div><h3>{style.name}</h3><ArrowUpRight size={16}/></div></a>)}</div>
    </section>
    <section className="nx-shop-band"><div className="wrap nx-shop">
      <div className="residence-section-head"><div><span className="eyebrow">NEXORA Store</span><h2>Shop the look.</h2></div><a className="back-link" href={link('store')}>Explore the catalog <ArrowUpRight size={17}/></a></div>
      <div className="nx-shop-grid">{['sofa','lume','curtain'].map(id=>products.find(product=>product.id===id)).filter(Boolean).map(product=><a key={product.id} href={link('store/'+product.id)}><img src={'/media/catalog/'+product.id+'.webp'} alt="" width="420" height="300" loading="lazy"/><div><span>{product.name}<small>{pk(product.price)}</small></span><ArrowUpRight size={17}/></div></a>)}</div>
    </div></section>
    <section className="wrap home-section residence-modules"><div className="residence-section-head"><div><span className="eyebrow">Smart home and research</span><h2>See how the home responds.</h2></div><a className="back-link" href={link('judge')}>Competition walkthrough <ArrowUpRight size={16}/></a></div>
    <div className="tile-grid"><Tile to="command" title="Smart Home Automation" description="Try Morning, Movie or Sleep and see the simulated devices react." icon={CircuitBoard}/><Tile to="energy" title="Energy Intelligence" description="Compare estimated power, solar production and battery backup." icon={Zap}/><Tile to="academy" title="Machine Learning Academy" description="Connect the villa’s features to datasets, algorithms and 3D math experiments." icon={FlaskConical}/></div>
    </section>
    <section className="wrap home-section about-home"><div><span className="eyebrow">CASPAM · Bahauddin Zakariya University</span><h2>Machine learning<br/>you can demonstrate.</h2><p>A MATH 461 project by <strong>Zainab Akram</strong>, BS Mathematics, Semester VII. Roll number pending.</p></div><div><h3>Learning objectives</h3><ul><li>Translate mathematical models into working browser experiments.</li><li>Interpret changing model outputs and held-out metrics.</li><li>Connect the effects of data, assumptions and fitted algorithms to smart-home decisions.</li></ul><a href={link('judge')} className="button primary">Start Judge Mode <ArrowRight size={17}/></a></div></section>
  </>;
}
const judgeSteps=[
 ['home','Homepage and brand','Start with the fictional residence and explain its purpose.'],
 ['habitat','Interactive walkthrough','Orbit the exterior, enter the living room and toggle a device.'],
 ['studio','Interior styling','Apply Contemporary Pakistani, change one finish and save a room locally.'],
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
  const views={redesign:<Suspense fallback={<div className="wrap">Loading the room studio…</div>}><Redesign key={path} home={home} preferred={path}/></Suspense>,'floor-plan':<Suspense fallback={<div className="wrap">Loading the floor plan tools…</div>}><FloorPlan/></Suspense>,habitat:<Habitat home={home}/>,studio:<Studio home={home}/>,stylist:<Stylist home={home}/>,command:<Command home={home}/>,energy:<Energy home={home}/>,multan:<Multan/>,store:path?<ProductDetails key={path} id={path} home={home}/>:<Store home={home}/>,cart:<Cart home={home}/>,academy:path?<Lesson key={path} id={path}/>:<Academy/>,supervised:<Academy group="Supervised"/>,unsupervised:<Academy group="Unsupervised"/>,data:<DataLab/>,datasets:<Datasets/>,gallery:<Collection kind="gallery" path={path}/>,animations:<Collection kind="animations" path={path}/>,simulations:<Collection kind="simulations" path={path}/>,python:<PythonLab/>,assessment:<><Head eyebrow="NEXORA Academy" title="Assessment Centre" text="Build mathematical fluency across all 19 course topics. Answers, feedback and progress stay in this browser."/><div className="wrap"><Quiz/></div></>,arena:<Arena/>,energybrain:<EnergyBrain/>,presence:<Presence/>,vision:<Suspense fallback={<div className="wrap">Loading Vision AI…</div>}><Face/></Suspense>,'what-if':<WhatIf/>,applications:<Applications/>,artifacts:<Artifacts/>,xray:<Xray/>,judge:<Judge/>};
  const view=base==='home'?<HomePage home={home}/>:aboutRoutes.includes(base)?<Info type={base}/>:views[base]??<><Head eyebrow="NEXORA Smart Living" title="Page not found" text="Choose an available experience from the menu."/><div className="wrap"><a className="button primary" href={link('home')}>Return Home</a></div></>;
  const science=researchRoutes.includes(base);
  return <><a className="skip-link" href="#nexora-main" onClick={e=>{e.preventDefault();document.getElementById('nexora-main')?.focus();}}>Skip to main content</a><Header route={route} cart={home.cart}/><div className={science?'science-shell':''}>{science&&<Sidebar route={route}/>}<main id="nexora-main" tabIndex={-1} className={base==='home'?'homepage':'inner-page'} key={base}>{view}</main></div><Footer/></>;
}
createRoot(document.getElementById('root')).render(<App/>);
