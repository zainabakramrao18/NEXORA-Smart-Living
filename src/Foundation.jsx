import React,{useState} from 'react';
import {Card,Select,Slider,Metrics,Plot,Formula,pretty} from './ui.jsx';
const fmt=n=>pretty(n,3);
const base=[
 ['Scalars, vectors and matrices',String.raw`x\in\mathbb R,\ v\in\mathbb R^2,\ A\in\mathbb R^{2\times2}`,'Stack sensor rows into a matrix so a regression model can process them together.',(a,b)=>['Vector',`(${a}, ${b})`,'Scaled vector',`(${2*a}, ${2*b})`]],
 ['Vector spaces',String.raw`a u + b v \in \operatorname{span}(u,v)`,'Using basis vectors (1,1) and (1,−1) yields two independent directions, as in PCA.',(a,b)=>['Linear combination',`(${a+b}, ${a-b})`,'Basis coordinates',`(${a}, ${b})`]],
 ['Dot product',String.raw`u\cdot v=\sum_j u_jv_j`,'A linear classifier weights features by taking a dot product with its coefficients.',(a,b)=>['Dot with (2,−1)',2*a-b,'Terms',`${2*a} ${-b>=0?'+ ':'− '}${Math.abs(b)}`]],
 ['Matrix multiplication',String.raw`\begin{pmatrix}2&1\\-1&3\end{pmatrix}\begin{pmatrix}a\\b\end{pmatrix}`,'A linear map sends a two-dimensional input into a transformed feature space.',(a,b)=>['Output',`(${2*a+b}, ${-a+3*b})`,'det(A)',7]],
 ['Euclidean distance',String.raw`d_2=\sqrt{a^2+b^2}`,'kNN ranks examples by coordinate differences. Here the reference is (0,0).',(a,b)=>['Distance',fmt(Math.hypot(a,b)),'Squared distance',a*a+b*b]],
 ['Manhattan distance',String.raw`d_1=|a|+|b|`,'A different metric can give a different set of nearest neighbors.',(a,b)=>['Distance',Math.abs(a)+Math.abs(b),'Terms',`${Math.abs(a)} + ${Math.abs(b)}`]],
 ['Probability',String.raw`P(E)=n_E/n`,'An empirical prior can be estimated by counting occupied observations.',(a,b)=>['Occupied frequency',fmt(Math.abs(a)/(Math.abs(a)+Math.abs(b)||1)),'Total counts',Math.abs(a)+Math.abs(b)]],
 ['Conditional probability',String.raw`P(O\mid L)=P(O\cap L)/P(L)`,'Among observations with a light signal, estimate the fraction occupied. Counts use absolute values.',(a,b)=>['Conditional probability',a||b?fmt(Math.abs(a)/(Math.abs(a)+Math.abs(b))):'Undefined','Joint count',Math.abs(a)]],
 ['Bayes’ theorem',String.raw`P(O\mid L)=\frac{P(L\mid O)P(O)}{P(L\mid O)P(O)+P(L\mid O^c)P(O^c)}`,'Light likelihood is 0.8 under occupancy and 0.2 otherwise. The sliders set relative prior counts.',(a,b)=>{const p=(Math.abs(a)+1)/(Math.abs(a)+Math.abs(b)+2);return ['Posterior',fmt(.8*p/(.8*p+.2*(1-p))),'Smoothed prior',fmt(p)];}],
 ['Mean and variance',String.raw`\bar x=(a+b)/2,\qquad \sigma^2=\tfrac12\sum_i (x_i-\bar x)^2`,'Sensor baselines and variability determine feature centering and scaling.',(a,b)=>['Mean',(a+b)/2,'Population variance',(a-b)**2/4]],
 ['Covariance',String.raw`\operatorname{cov}(X,Y)=\sum_i(x_i-\bar x)(y_i-\bar y)/(n-1)`,'For paired sensors (a,1), (b,3), compute sample covariance. PCA uses an entire covariance matrix.',(a,b)=>['Sample covariance',b-a,'First-sensor mean',(a+b)/2]],
 ['Correlation',String.raw`r=\operatorname{cov}(X,Y)/(s_Xs_Y)`,'For sensors (a,1), (b,3), compare standardized linear association.',(a,b)=>['Pearson r',a===b?'Undefined':Math.sign(b-a),'Sample covariance',b-a]],
 ['Eigenvalues and eigenvectors',String.raw`A=\begin{pmatrix}a&b\\b&a\end{pmatrix},\quad \lambda_{\pm}=a\pm b`,'Directions (1,1)/√2 and (1,−1)/√2 stay parallel under this symmetric matrix.',(a,b)=>['Eigenvalue along (1,1)',a+b,'Eigenvalue along (1,−1)',a-b]],
 ['Derivatives',String.raw`\tfrac{d}{dx}(x-b)^2=2(x-b)`,'A derivative measures the local slope of a squared prediction error.',(a,b)=>['Slope at x = a',2*(a-b),'Loss at x = a',(a-b)**2]],
 ['Partial derivatives',String.raw`\partial_x(x^2+3y^2)=2x,\quad \partial_y(x^2+3y^2)=6y`,'Change one coefficient while holding other inputs fixed.',(a,b)=>['∂x at (a,b)',2*a,'∂y at (a,b)',6*b]],
 ['Gradients',String.raw`\nabla L(a,b)=(2a,6b)`,'The gradient points in the direction of steepest local increase of this loss.',(a,b)=>['Gradient',`(${2*a}, ${6*b})`,'Gradient norm',fmt(Math.hypot(2*a,6*b))]],
 ['Loss functions',String.raw`L_1=|a-b|,\qquad L_2=(a-b)^2`,'MAE penalizes residual magnitude while MSE emphasizes large residuals.',(a,b)=>['Absolute error',Math.abs(a-b),'Squared error',(a-b)**2]],
 ['Optimization',String.raw`\arg\min_x (x-b)^2=b`,'For a convex quadratic with positive curvature, a zero derivative identifies the unique global minimizer.',(a,b)=>['Minimizer',b,'Current loss',(a-b)**2]],
 ['Gradient descent',String.raw`x_{t+1}=x_t-\eta\,2(x_t-b)`,'Set x₀=a and η=0.15 to move toward the minimum of the squared loss.',(a,b)=>['Next parameter',fmt(a-.3*(a-b)),'Next loss',fmt((a-.3*(a-b)-b)**2)]],
 ['Normalization',String.raw`z=(x-x_{\min})/(x_{\max}-x_{\min})`,'Scale a into a reference interval bounded by −5 and b. Out-of-range values can map beyond [0,1].',(a,b)=>['Min-max value',b===-5?'Undefined':fmt((a+5)/(b+5)),'Reference range',b+5]],
 ['Standardization',String.raw`z=(x-\mu)/\sigma`,'Compare a against training mean b and standard deviation 2 without changing units of the original data.',(a,b)=>['z-score',(a-b)/2,'Raw deviation',a-b]]
];
export default function Foundation(){
  const [name,setName]=useState(base[0][0]),[a,setA]=useState(2),[b,setB]=useState(3);
  const [_,math,text,fn]=base.find(x=>x[0]===name), result=fn(a,b);
  const objective=base.findIndex(x=>x[0]===name)>=13&&base.findIndex(x=>x[0]===name)<=18;
  const values=objective?Array.from({length:61},(_,i)=>{const x=-5+i/6;return [x,(x-b)**2];}):[];
  return <div className="feature-grid"><Card><h2>Mathematics workbench</h2><Select label="Concept" value={name} options={base.map(i=>i[0])} onChange={setName}/><Slider label="Input a" value={a} min={-5} max={5} onChange={setA}/><Slider label="Input b" value={b} min={-5} max={5} onChange={setB}/><Formula math={math}/><p>{text}</p><Metrics items={[[result[0],result[1]],[result[2],result[3]]]}/></Card><Card><h2>{objective?'Squared-loss curve':'Vector view'}</h2>{objective?<Plot axes={['Parameter x','Loss']} lines={[{points:values}]} points={[{x:a,y:(a-b)**2},{x:b,y:0,c:1}]}/>:<Plot axes={['First coordinate','Second coordinate']} bounds={[-6,6,-6,6]} points={[{x:0,y:0},{x:a,y:b,c:1}]} segments={[[[0,0],[a,b]]]}/>}<p className="micro">{objective?'Blue is the current parameter and orange is the analytical minimizer.':'Orange marks the pair (a,b). The calculation card shows the selected operation on the same inputs.'}</p></Card></div>;
}
