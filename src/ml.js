import {Matrix, EigenvalueDecomposition} from 'ml-matrix';

export const sum = a => a.reduce((s,x) => s+x,0);
export const mean = a => sum(a)/a.length;
export const dot = (a,b) => sum(a.map((v,i)=>v*b[i]));
export const sqDist = (a,b) => sum(a.map((v,i)=>(v-b[i])**2));
export const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
export const sigmoid = x => 1/(1+Math.exp(-x));
export const columns = X => X[0].map((_,j)=>X.map(x=>x[j]));
export const seeded = seed => () => ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
export const seq = (n,fn) => Array.from({length:n},(_,i)=>fn(i));
export const standardize = X => {
  const groups=columns(X), centers=groups.map(mean), scales=groups.map((c,j)=>Math.sqrt(mean(c.map(v=>(v-centers[j])**2)))||1);
  return {centers,scales,apply:x=>x.map((v,j)=>(v-centers[j])/scales[j])};
};
export function sample(seed=461,n=56,kind='class',noise=.65) {
  const rng=seeded(seed);
  return seq(n,i=>{
    const x=rng()*6-3, y=rng()*6-3, err=(rng()+rng()+rng()-1.5)*noise;
    if(kind==='reg') return [x,y,52+7*x+4*y+err*8];
    if(kind==='ring') return [x,y,+(x*x+y*y+err>4)];
    return [x,y,+(x+.72*y+err>.15)];
  });
}
export function neighbors(rows,x,k,metric='Euclidean') {
  return rows.map((r,i)=>({i,label:r[2],distance:metric==='Manhattan'?sum(x.map((v,j)=>Math.abs(v-r[j]))):Math.sqrt(sqDist(x,r.slice(0,x.length)))})).sort((a,b)=>a.distance-b.distance||a.i-b.i).slice(0,k);
}
export function bayes(rows,prior){
  const stats=[0,1].map(c=>{const group=rows.filter(r=>r[2]===c);return columns(group.map(r=>r.slice(0,2))).map(a=>{const m=mean(a);return [m,Math.max(.001,mean(a.map(x=>(x-m)**2)))];});});
  const p=prior??mean(rows.map(r=>r[2]));
  function explain(x){
    const terms=stats.map((s,c)=>s.map(([m,v],j)=>-.5*(Math.log(2*Math.PI*v)+(x[j]-m)**2/v)));
    const logs=terms.map((s,c)=>sum(s)+Math.log(c?p:1-p));
    return {terms,logs,prob:sigmoid(logs[1]-logs[0])};
  }
  return {stats,prior:p,explain,predict:x=>explain(x).prob};
}
export function descend(rows,rate=.08,steps=40,logistic=false,initial){
  const n=rows.length, history=[initial??[0,0,0]];
  const loss=w=>mean(rows.map(([x,y,t])=>{const z=dot(w,[1,x,y]);return logistic?Math.max(z,0)-t*z+Math.log1p(Math.exp(-Math.abs(z))):(t-z)**2;}));
  for(let i=0;i<steps;i++){
    const w=history[i], gradient=[0,0,0];
    for(const [x,y,t] of rows){
      const features=[1,x,y], z=dot(w,features), residual=logistic?sigmoid(z)-t:2*(z-t);
      features.forEach((v,j)=>{gradient[j]+=v*residual/n;});
    }
    history.push(w.map((v,j)=>v-rate*gradient[j]));
  }
  return {history,loss};
}
export function svm(rows,C=1,gamma=.8,kernel='RBF',epochs=45){
  const X=rows.map(r=>r.slice(0,2)), y=rows.map(r=>r[2]*2-1), n=X.length;
  const k=kernel==='Linear'?dot:(x,z)=>Math.exp(-gamma*sqDist(x,z));
  const K=X.map(a=>X.map(b=>k(a,b)));
  // Cyclic dual coordinate ascent for L2-regularized hinge loss, with a fixed zero intercept.
  const a=Array(n).fill(0), scores=Array(n).fill(0), history=[[...a]];
  for(let epoch=0;epoch<epochs;epoch++){
    for(let i=0;i<n;i++){
      const next=clamp(a[i]+(1-y[i]*scores[i])/Math.max(K[i][i],1e-10),0,C);
      const delta=(next-a[i])*y[i]; a[i]=next;
      for(let j=0;j<n;j++) scores[j]+=delta*K[i][j];
    }
    if(epoch<8||epoch%5===4) history.push([...a]);
  }
  const predict=(x,alpha=a)=>sum(X.map((z,i)=>alpha[i]*y[i]*k(x,z)));
  return {predict,history,a,X,y,k};
}
export const impurity = (values,criterion) => {
  const m=mean(values);
  if(criterion==='MSE') return mean(values.map(v=>(v-m)**2));
  if(criterion==='Entropy') return m===0||m===1?0:-m*Math.log2(m)-(1-m)*Math.log2(1-m);
  return 2*m*(1-m);
};
export function tree(rows,depth=4,criterion='Gini',rng,minimum=3){
  const values=rows.map(r=>r.at(-1)), featureCount=rows[0].length-1;
  const node={value:mean(values),n:rows.length,impurity:impurity(values,criterion)};
  if(depth===0||rows.length<minimum*2||node.impurity<1e-12) return node;
  let features=seq(featureCount,i=>i);
  if(rng){
    for(let j=features.length-1;j>0;j--){const swap=Math.floor(rng()*(j+1)); [features[j],features[swap]]=[features[swap],features[j]];}
    features=features.slice(0,Math.max(1,Math.ceil(Math.sqrt(featureCount))));
  }
  let best;
  for(const f of features){
    const sorted=[...rows].sort((a,b)=>a[f]-b[f]);
    for(let i=minimum;i<=rows.length-minimum;i++){
      if(sorted[i-1][f]===sorted[i][f]) continue;
      const l=sorted.slice(0,i),r=sorted.slice(i);
      const gain=node.impurity-(i*impurity(l.map(x=>x.at(-1)),criterion)+(rows.length-i)*impurity(r.map(x=>x.at(-1)),criterion))/rows.length;
      if(gain>1e-12&&(!best||gain>best.gain)) best={f,t:(sorted[i-1][f]+sorted[i][f])/2,gain,l,r};
    }
  }
  if(best) Object.assign(node,{f:best.f,t:best.t,gain:best.gain,left:tree(best.l,depth-1,criterion,rng,minimum),right:tree(best.r,depth-1,criterion,rng,minimum)});
  return node;
}
export function traverse(model,x,max=Infinity){
  const path=[];
  while(model.left&&path.length<max){
    const left=x[model.f]<=model.t;
    path.push({f:model.f,t:model.t,gain:model.gain,left,value:x[model.f]});
    model=left?model.left:model.right;
  }
  return {value:model.value,path};
}
export function forest(rows,n=9,depth=4,criterion='MSE',seed=42){
  const rng=seeded(seed);
  return seq(n,()=>tree(seq(rows.length,()=>rows[Math.floor(rng()*rows.length)]),depth,criterion,rng));
}
function eigen(A){
  const e=new EigenvalueDecomposition(new Matrix(A),{assumeSymmetric:true});
  return e.realEigenvalues.map((value,i)=>({value,vector:e.eigenvectorMatrix.getColumn(i)})).sort((a,b)=>b.value-a.value);
}
export function pca(X,scale=false){
  const {centers,scales,apply}=standardize(X), features=X.map(x=>scale?apply(x):x.map((v,j)=>v-centers[j]));
  const C=columns(features), cov=C.map(a=>C.map(b=>dot(a,b)/(X.length-1)));
  const axes=eigen(cov);
  return {cov,axes,features,centers,scales,project:features.map(x=>axes.map(a=>dot(a.vector,x)))};
}
export function swiss(n=66){
  const rng=seeded(614);
  return seq(n,i=>{const t=1.5*Math.PI+3*Math.PI*i/(n-1);return [t*Math.cos(t),(rng()-.5)*12,t*Math.sin(t)];});
}
export function manifold(X,method='Isomap',k=8){
  const n=X.length, D=X.map(a=>X.map(b=>Math.sqrt(sqDist(a,b))));
  const near=D.map((d,i)=>seq(n,j=>j).filter(j=>j!==i).sort((a,b)=>d[a]-d[b]).slice(0,k));
  if(method==='LLE'){
    const W=Matrix.zeros(n,n);
    near.forEach((ids,i)=>{
      const offsets=ids.map(j=>X[j].map((v,c)=>v-X[i][c]));
      const C=offsets.map(a=>offsets.map(b=>dot(a,b)));
      const reg=Math.max(.001,.001*sum(C.map((row,j)=>row[j])));
      C.forEach((row,j)=>row[j]+=reg);
      const basis=eigen(C), weights=seq(k,j=>sum(basis.map(({vector,value})=>vector[j]*sum(vector)/value)));
      const total=sum(weights);
      ids.forEach((j,c)=>W.set(i,j,weights[c]/total));
    });
    const A=Matrix.eye(n).sub(W), axes=eigen(A.transpose().mmul(A).to2DArray());
    return {points:seq(n,i=>[axes[n-2].vector[i]*Math.sqrt(n),axes[n-3].vector[i]*Math.sqrt(n)]),disconnected:false};
  }
  const G=method==='MDS'?D:D.map((r,i)=>r.map((v,j)=>i===j||near[i].includes(j)||near[j].includes(i)?v:Infinity));
  if(method==='Isomap') for(let h=0;h<n;h++) for(let i=0;i<n;i++) for(let j=0;j<n;j++) G[i][j]=Math.min(G[i][j],G[i][h]+G[h][j]);
  if(G.some(row=>row.some(v=>!Number.isFinite(v)))) return {points:[],disconnected:true};
  const squares=G.map(r=>r.map(v=>v*v)), rowMeans=squares.map(mean), grand=mean(rowMeans);
  const B=squares.map((row,i)=>row.map((v,j)=>-.5*(v-rowMeans[i]-rowMeans[j]+grand)));
  const axes=eigen(B);
  return {points:seq(n,i=>axes.slice(0,2).map(v=>v.vector[i]*Math.sqrt(Math.max(0,v.value)))),disconnected:false};
}
export function clusterData(noise=.65,kind='Household profiles'){
  const rng=seeded(116);
  const centers=kind==='Balanced blobs'?[[-2,1,1],[2,1,-1],[0,-2,0]]:[[2,-2,-.7],[-1,2,1],[-2,-1,2],[1,2,-2]];
  return seq(76,i=>centers[i%centers.length].map(v=>v+(rng()+rng()+rng()-1.5)*noise));
}
export function kmeans(X,k,seed=43){
  const rng=seeded(seed), ids=seq(X.length,i=>i);
  for(let j=ids.length-1;j>0;j--){const s=Math.floor(rng()*(j+1));[ids[j],ids[s]]=[ids[s],ids[j]];}
  let centers=ids.slice(0,k).map(i=>X[i]);const frames=[];
  const assign=C=>X.map(x=>C.reduce((b,c,i)=>sqDist(x,c)<sqDist(x,C[b])?i:b,0));
  frames.push({centers,labels:assign(centers),action:'Assign initial observations to the closest seeded centroid'});
  for(let i=0;i<24;i++){
    const labels=assign(centers);
    const next=centers.map((c,j)=>{const pts=X.filter((_,a)=>labels[a]===j);return pts.length?columns(pts).map(mean):c;});
    frames.push({centers:next,labels,action:'Update each centroid to its assigned group mean'});
    if(next.every((p,j)=>sqDist(p,centers[j])<1e-12)) break;
    centers=next;
    frames.push({centers,labels:assign(centers),action:'Reassign every observation to the closest centroid'});
  }
  const last=frames.at(-1), labels=assign(last.centers);
  frames.push({centers:last.centers,labels,action:'Evaluate the final grouping'});
  return frames;
}
export function silhouette(X,labels){
  const groups=[...new Set(labels)].map(c=>X.map((_,i)=>labels[i]===c?i:-1).filter(i=>i>=0));
  if(groups.length<2) return null;
  return mean(X.map((x,i)=>{
    const own=groups.find(g=>g.includes(i)); if(own.length<=1)return 0;
    const dist=j=>Math.sqrt(sqDist(x,X[j]));
    const a=mean(own.filter(j=>j!==i).map(dist)),b=Math.min(...groups.filter(g=>g!==own).map(g=>mean(g.map(dist))));
    return Math.max(a,b)?(b-a)/Math.max(a,b):0;
  }));
}
export function classMetrics(actual,pred){
  const cm=[[0,0],[0,0]]; actual.forEach((v,i)=>cm[v][pred[i]]++);
  const [[tn,fp],[fn,tp]]=cm;
  const precision=tp/(tp+fp||1),recall=tp/(tp+fn||1);
  return {accuracy:(tp+tn)/actual.length,precision,recall,f1:2*precision*recall/(precision+recall||1),cm};
}
export function regressionMetrics(actual,pred){
  const errors=actual.map((v,i)=>v-pred[i]), total=sum(actual.map(v=>(v-mean(actual))**2));
  return {mae:mean(errors.map(Math.abs)),rmse:Math.sqrt(mean(errors.map(v=>v*v))),r2:total?1-sum(errors.map(v=>v*v))/total:null};
}
export function exportedPredict(params,features){
  if(params.trees){
    const paths=params.trees.map(nodes=>{
      let i=0;const steps=[];
      while(nodes[i][0]!==-1){
        const [l,r,f,t]=nodes[i], left=features[f]<=t;
        steps.push({f,t,left,value:features[f]}); i=left?l:r;
      }
      return {value:nodes[i][4],steps};
    });
    return {pred:mean(paths.map(p=>p.value)),paths};
  }
  const scaled=features.map((v,j)=>(v-params.mean[j])/params.scale[j]);
  const contributions=scaled.map((v,j)=>v*params.coef[j]);
  return {pred:params.bias+sum(contributions),scaled,contributions};
}
