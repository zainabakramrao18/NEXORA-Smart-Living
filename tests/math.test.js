import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bayes, classMetrics, descend, exportedPredict, kmeans, manifold, neighbors, pca, regressionMetrics, sample, sigmoid, silhouette, svm, swiss, traverse, tree} from '../src/ml.js';
import {defaults,experiments} from '../src/experiments.js';
import {dailyDevice,devicesSeed,devicePower,inSchedule,modeDevices,multanScenario,rateCost,totalPower} from '../src/home-state.js';
import {assessment,pythonExamples,topics} from '../src/course.js';
const close=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,`${a} ≠ ${b}`);
test('course and links to 19 worked lessons, examples and 40 assessments',()=>{
  assert.equal(topics.length,19);assert.equal(new Set(topics.map(t=>t.id)).size,19);
  assert.equal(assessment.length,40);assert.equal(Object.keys(pythonExamples).length,19);
  for(const topic of topics){
    assert.ok(topic.example&&topic.limits&&topic.formula&&pythonExamples[topic.id]);
    assert.ok(assessment.filter(q=>q.id===topic.id).length>=2);
  }
});
test('kNN ranks Euclidean and Manhattan distances correctly',()=>{
  const rows=[[3,0,1],[2,2,0],[0,2,1]];
  assert.deepEqual(neighbors(rows,[0,0],3).map(v=>v.i),[2,1,0]);
  assert.deepEqual(neighbors(rows,[0,0],3,'Manhattan').map(v=>v.i),[2,0,1]);
});
test('Gaussian posterior uses its model prior and stays normalized',()=>{
  const rows=sample();
  const a=bayes(rows,.1).predict([.6,.4]),b=bayes(rows,.7).predict([.6,.4]);
  assert.ok(a>0&&b<1&&b>a);
  assert.equal(sigmoid(0),.5);
});
test('gradient descent finds a known plane and reduces logistic loss',()=>{
  const rows=[[-1,-1,3],[1,-1,7],[-1,1,9],[1,1,13]];
  const m=descend(rows,.18,85),w=m.history.at(-1);
  close(w[0],8);close(w[1],2);close(w[2],3);close(m.loss(w),0);
  const log=descend(sample(),.15,50,true);
  assert.ok(log.loss(log.history.at(-1))<log.loss(log.history[0]));
});
test('linear SVM correctly classifies separable margin examples',()=>{
  const m=svm([[-2,-1,0],[-1,-2,0],[1,2,1],[2,1,1]],1,1,'Linear');
  assert.ok(m.predict([1,1])>0);assert.ok(m.predict([-1,-1])<0);
  assert.ok(m.a.some(x=>x>0));assert.ok(m.a.every(x=>x>=0&&x<=1));
});
test('tree split produces pure leaves on simple separable data',()=>{
  const m=tree([[-3,0,0],[-2,0,0],[-1,0,0],[1,0,1],[2,0,1],[3,0,1]],2);
  assert.equal(m.t,0);close(m.gain,.5);assert.equal(traverse(m,[.5,0]).value,1);
});
test('PCA eigenvalues and projected variance follow the covariance',()=>{
  const v=pca([[1,1],[2,2],[3,3]]);
  close(v.axes[0].value,2);close(v.axes[1].value,0);
  v.project.forEach(x=>close(x[1],0));
});
test('MDS, Isomap and LLE use two coordinates and report disconnected Isomap',()=>{
  const x=swiss(46);
  for(const method of ['MDS','Isomap','LLE']){
    const e=manifold(x,method,11);assert.equal(e.points.length,x.length);
    assert.ok(e.points.flat().every(Number.isFinite));
  }
  assert.equal(manifold([[0],[1],[20],[21]],'Isomap',1).disconnected,true);
});
test('k-means and silhouette separate two simple clusters',()=>{
  const x=[[0],[2],[8],[10]],m=kmeans(x,2,11).at(-1);
  assert.deepEqual(m.centers.map(a=>a[0]).sort((a,b)=>a-b),[1,9]);
  assert.ok(silhouette(x,m.labels)>.7);
});
test('classification and regression metrics match hand calculations',()=>{
  const m=classMetrics([0,0,1,1],[0,1,1,1]);
  assert.deepEqual(m.cm,[[1,1],[0,2]]);close(m.f1,.8);
  const r=regressionMetrics([4,10],[5,8]);close(r.mae,1.5);close(r.rmse,Math.sqrt(2.5));
});
test('exported model inference follows the fitted transformed and tree paths',()=>{
  const m=JSON.parse(readFileSync('public/data/energy-model.json'));
  assert.equal(m.split.reduce((a,b)=>a+b),m.original-6);
  for(const model of Object.values(m.models)){
    assert.ok(Number.isFinite(exportedPredict(model.params,m.medians).pred));
    assert.ok(model.test.rmse>=model.test.mae);assert.ok(Number.isFinite(model.test.r2));
  }
  assert.equal(m.winner,Object.keys(m.models).sort((a,b)=>m.models[a].validation.rmse-m.models[b].validation.rmse)[0]);
  const node=[[1,2,0,5,0],[-1,-1,-2,-2,10],[-1,-1,-2,-2,40]];
  assert.equal(exportedPredict({trees:[node]},[7]).pred,40);
});
test('all ten numerical labs produce finite plots and evaluation states',()=>{
  assert.equal(Object.keys(experiments).length,10);
  for(const [id,exp] of Object.entries(experiments)){
    const out=exp.run(defaults(id));
    assert.ok(out.frames.length>1,id);assert.ok(out.metrics.length>0,id);
    assert.ok(!String(out.output).includes('NaN'),id);
  }
});
test('device watts, schedules, daily kWh and tariff math follow units',()=>{
  close(rateCost(.75*4,45),135);
  assert.equal(devicePower({on:false,watts:1200}),0);
  close(dailyDevice({on:true,watts:750,hours:4}),3);
  assert.ok(totalPower(modeDevices(devicesSeed,'Away'))<totalPower(modeDevices(devicesSeed,'Home')));
  assert.ok(inSchedule('01:00','22:00','06:00'));assert.ok(!inSchedule('06:00','22:00','06:00'));
  const inputs={temp:35,humidity:50,outage:3,tariff:46,sun:6,people:4,budget:95000,battery:3,solarSize:3};
  const base=multanScenario(inputs),heat=multanScenario({...inputs,temp:45});
  assert.ok(heat.kwh>base.kwh);
  close(base.backup,3*.8*.9/(.145+4*.028));
});

test('villa brief parsing preserves budget, room and material preferences',async()=>{
  const {parseBrief,rooms,palettes}=await import('../src/villa-design.js');
  const p=parseBrief('Design my living room in warm beige and walnut with modern luxury furniture, a budget of PKR 300,000 and energy-efficient lighting.');
  assert.equal(p.room,'Living room');
  assert.equal(p.style,'Organic Modern');
  assert.equal(p.budget,300000);
  assert.equal(p.light,'Adjustable scenes');
  assert.equal(parseBrief('A Japandi kitchen with PKR 2.5 lakh, 31 sqm').budget,250000);
  assert.equal(rooms.length,12);
  assert.equal(Object.keys(palettes).length,10);
});

test('villa mode changes share device state, power, and migrated schedules',async()=>{
  const {migrateDevices,modeNight}=await import('../src/home-state.js');
  const migrated=migrateDevices([{id:'ac',on:false,level:28,start:'19:30',scheduled:true}]);
  const lookup=(all,id)=>all.find(d=>d.id===id);
  assert.equal(lookup(migrated,'ac').start,'19:30');
  assert.equal(lookup(migrated,'washer').kind,'washer');
  const morning=modeDevices(migrated,'Morning');
  const movie=modeDevices(morning,'Movie');
  assert.equal(lookup(morning,'blinds').on,true);
  assert.equal(lookup(movie,'curtains').on,false);
  assert.equal(lookup(movie,'lume').level,18);
  assert.equal(lookup(movie,'tv').on,true);
  assert.equal(lookup(modeDevices(movie,'Productivity'),'office-ac').on,true);
  assert.equal(modeNight('Sleep'),true);
  assert.equal(modeNight('Morning'),false);
  assert.ok(totalPower(modeDevices(movie,'Energy saving'))<totalPower(modeDevices(movie,'Home')));
});
