// Seeded toy process. Coefficients have no engineering interpretation.
const sigmoid = x => 1 / (1 + Math.exp(-x));
const dot = (a,b) => a.reduce((s,x,i) => s + x*b[i],0);
export function train(seed=42) {
  const random=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  const samples=Array.from({length:1000},()=>{
    const x=[1,random()*2-1,random()*2-1,random()*2-1];
    const y=Number(random()<sigmoid(dot(x,[-1.8,2,3,1.5])));
    return {x,y};
  });
  const w=[0,0,0,0];
  for(let epoch=0;epoch<75;epoch++){
    for(const {x,y} of samples.slice(0,800)){
      const error=y-sigmoid(dot(x,w));
      x.forEach((v,i)=>w[i]+=0.04*v*error/(1+epoch/8));
    }
  }
  const predict=(temp,vibration,hours)=>sigmoid(dot(w,[1,(temp-70)/30,(vibration-5)/5,(hours-1000)/1000]));
  const correct=samples.slice(800).filter(({x,y})=>Number(dot(w,x)>=0)===y).length;
  const baseline=samples.slice(800).filter(({y})=>!y).length;
  return {predict,correct,baseline};
}
function trend(values) {
  const mid=(values.length-1)/2;
  const axis=values.map((_,i)=>i-mid);
  const slope=dot(values,axis)/dot(axis,axis);
  const mean=values.reduce((a,b)=>a+b,0)/values.length;
  return i=>mean+slope*(i-mid);
}
export function forecast(csv) {
  const rows=csv.trim().split(/\r?\n/).map(row=>row.split(',').map(s=>s.trim()));
  if(rows.length<5 || rows.length>120 || rows.some(row=>row.length!==2 ||
      row.some(x=>!/^\d+(\.\d{1,2})?$/.test(x)||Number(x)>1e10)))
    throw Error('Enter 5–120 rows of income,expenses using positive numbers or zero. Omit headers and currency signs.');
  const net=rows.map(([a,b])=>Math.round((Number(a)-Number(b))*100)/100);
  const fit=trend(net);
  let error=0,naive=0;
  for(let i=3;i<net.length;i++){
    error+=Math.abs(trend(net.slice(0,i))(i)-net[i]);
    naive+=Math.abs(net[i-1]-net[i]);
  }
  return {net,next:[0,1,2].map(h=>fit(net.length+h)),mae:error/(net.length-3),naive:naive/(net.length-3)};
}
const terms=s=>s.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu)?.filter(x=>!['the','and','what','are','how','should','when','for','can','does','from','with'].includes(x))||[];
export function retrieve(text,question) {
  const passages=text.split(/\n+/).map(s=>s.trim()).filter(Boolean);
  const docs=passages.map(terms);
  const df=new Map();
  for(const doc of docs) for(const word of new Set(doc)) df.set(word,(df.get(word)||0)+1);
  function vector(tokens){
    const v=new Map();
    for(const word of tokens) v.set(word,(v.get(word)||0)+1);
    let norm=0;
    for(const [word,count] of v){
      const val=count*(1+Math.log((docs.length+1)/((df.get(word)||0)+1)));
      v.set(word,val);
      norm+=val**2;
    }
    for(const [word,x] of v) v.set(word,x/Math.sqrt(norm));
    return v;
  }
  const q=vector(terms(question));
  return docs.map((doc,i)=>{
    const v=vector(doc);
    const score=Array.from(q).reduce((s,[word,x])=>s+x*(v.get(word)||0),0);
    return {passage:i+1,text:passages[i],score};
  }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score).slice(0,3);
}
