import {train,forecast,retrieve} from './models.mjs';
const model=train(), $=s=>document.querySelector(s);
function chart(values,cut,description){
  const lo=Math.min(0,...values),hi=Math.max(1,...values);
  const point=(v,i)=>[8+i*384/(values.length-1),122-110*(v-lo)/(hi-lo)];
  const coords=values.map(point);
  return '<svg viewBox="0 0 400 135" role="img" aria-label="'+description+'">'+
    [12,49,86,122].map(y=>'<path d="M8 '+y+'h384" stroke="#38625f"/>').join('')+
    '<polyline fill="none" stroke="#9cdfcb" stroke-width="3" points="'+coords.slice(0,cut).join(' ')+'"/>'+
    '<polyline fill="none" stroke="#cefa85" stroke-dasharray="5 4" stroke-width="3" points="'+coords.slice(cut-1).join(' ')+'"/>'+
    coords.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="3.6" fill="'+(i<cut?'#9cdfcb':'#cefa85')+'"/>').join('')+'</svg>';
}
function risk(){
  const [t,v,h]=Array.from(document.querySelectorAll('input[type=range]'),(el,i)=>{
    el.previousElementSibling.textContent=el.value+[' °C',' mm/s',' h'][i];
    el.setAttribute('aria-valuetext',el.value+[' degrees Celsius',' millimeters per second',' hours'][i]);
    return Number(el.value);
  });
  const pct=x=>(x*100).toFixed(1)+'%';
  const values=Array.from({length:11},(_,i)=>model.predict(t,i,h));
  $('#maintenance article').innerHTML='<small>Simulated probability</small><strong>'+pct(model.predict(t,v,h))+'</strong>'+
    chart(values,11,'Predicted risk as vibration increases')+'<div class="row"><small>0 mm/s</small><small>Vibration</small><small>10 mm/s</small></div><hr><p>Trained on 800 synthetic readings. On 200 held-out samples, the classifier got '+model.correct+' right. Always predicting no failure got '+model.baseline+' right.</p><p>For demonstration only. Unsuitable for equipment decisions.</p>';
}
function cash(){
  const out=$('#finance article'),money=n=>Math.round(n).toLocaleString('en-US');
  try{
    const f=forecast($('#finance textarea').value);
    out.innerHTML='<small>Next month · net MAD</small><strong>'+money(f.next[0])+'</strong>'+
      chart([...f.net,...f.next],f.net.length,'Monthly net cash flow and three forecast months')+
      '<small>Solid · observed &nbsp; / &nbsp; dashed · forecast</small><p>Next three months (MAD) &nbsp; '+f.next.map(money).join(' → ')+'</p><hr><p>Average absolute error on past months was '+money(f.mae)+' MAD for a linear trend and '+money(f.naive)+' MAD for repeating the previous month. Each estimate uses only earlier rows.</p>';
  }catch(e){out.textContent=e.message}
}
function search(){
  const out=$('#documents article');
  const hits=retrieve($('#documents textarea').value,$('#documents input').value);
  out.replaceChildren();
  const heading=document.createElement('h2');
  heading.textContent=hits.length?'Matching passages':'No matching words';
  out.append(heading);
  for(const hit of hits){
    const label=document.createElement('small'),body=document.createElement('p');
    label.textContent='Passage '+hit.passage+' · similarity '+hit.score.toFixed(3);
    body.textContent=hit.text;
    out.append(document.createElement('hr'),label,body);
  }
  if(!hits.length)out.append('Try a term that appears in the notes.');
}
for(const [id,update] of Object.entries({maintenance:risk,finance:cash,documents:search})){
  $('#'+id).addEventListener('input',update);update();
}
function route(){
  const id=['#finance','#documents'].includes(location.hash)?location.hash:'#maintenance';
  document.querySelectorAll('section').forEach(s=>s.hidden='#'+s.id!==id);
  document.querySelectorAll('nav a').forEach(a=>{
    if(a.hash===id) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
  scrollTo(0,0);
}
window.addEventListener('hashchange',route);route();
