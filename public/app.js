import data from './data/results.js';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
for(const id of ['positiveDots','negativeDots']) document.getElementById(id).innerHTML='<i></i>'.repeat(64);
const steps=[['Dataset','192 samples · GSE98793'],['Sample selection','128 MDD cases; 64/class'],['Probe mapping','GPL570 · 271 probes'],['Gene aggregation','Median · 97 genes'],['Feature selection','Top 10 ANOVA, training only'],['Model training','LR, SVM, RF and comparators'],['Cross-validation','5 folds × 10 repeats'],['Performance evaluation','Accuracy, balanced accuracy, AUC']];
$('#pipeline').innerHTML=steps.map(([name,desc],i)=>'<div class="step"><span class="num">'+(i+1)+'</span><b>'+name+'</b><small>'+desc+'</small></div>').join('');
$('#cvDiagram').innerHTML=Array.from({length:5},(_,i)=>'<div class="cvrow" aria-label="Example fold '+(i+1)+': four training folds, one held-out fold"><span>Split '+(i+1)+'</span>'+Array.from({length:5},(_,j)=>'<i class="'+(i===j?'held':'')+'"></i>').join('')+'</div>').join('');
const order=['Logistic Regression','Linear SVM','Random Forest - Top 10','Random Forest - All 97','Majority Baseline'];
const models=order.map(n=>data.models.find(m=>m.Model===n));
const names={'ROC_AUC':['ROC-AUC','Discrimination across decision thresholds.'],'Accuracy':['Accuracy','Proportion of correctly classified held-out samples.'],'Balanced_accuracy':['Balanced accuracy','Mean sensitivity across the two classes.']};
function format(m,k){return Number(m[k]).toFixed(k==='Balanced_accuracy_SD'?4:6)}
function chart(metric){
  $('#metricTitle').textContent=names[metric][0]+' across models';
  $('#metricDesc').textContent=names[metric][1];
  $$('.tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.metric===metric)));
  const rows=models.map(m=>{
    const mean=Number(m[metric+'_mean']),sd=Number(m[metric+'_SD']);
    const type=m.Model.includes('All 97')?'sensitivity':m.Model.includes('Baseline')?'baseline':'';
    return '<div class="perfrow"><div class="name">'+m.Model+'</div><div class="track" role="img" aria-label="'+m.Model+', mean '+mean.toFixed(6)+', SD '+sd.toFixed(metric==='Balanced_accuracy'?4:6)+'"><div class="reference-line"></div><div class="bar '+type+'" style="width:'+mean*100+'%"></div><div class="error" style="left:'+Math.max(0,(mean-sd)*100)+'%;width:'+Math.min(100,(2*sd)*100)+'%"></div><div class="mean-marker" style="left:'+mean*100+'%"></div></div><div class="value" title="Mean '+mean.toFixed(6)+' ± '+sd.toFixed(metric==='Balanced_accuracy'?4:6)+'">'+mean.toFixed(4)+'</div></div>';
  });
  $('#performanceChart').innerHTML='<div class="axis"><span>Model</span><div class="axislabels"><span>0</span><span>0.25</span><span>0.50</span><span>0.75</span><span>1</span></div><span style="text-align:right">Mean</span></div>'+rows.join('');
}
$$('.tabs button').forEach(b=>b.addEventListener('click',()=>chart(b.dataset.metric)));chart('ROC_AUC');
$('#performanceTable tbody').innerHTML=models.map(m=>'<tr><td>'+m.Model+'</td>'+['Accuracy','Balanced_accuracy','ROC_AUC'].map(k=>'<td>'+format(m,k+'_mean')+' ± '+format(m,k+'_SD')+'</td>').join('')+'</tr>').join('');
function renderGenes(){
  const query=$('#geneSearch').value.trim().toUpperCase(),limit=Number($('#geneLimit').value);
  const rows=query?data.genes.filter(g=>g.Gene.includes(query)):data.genes.slice(0,limit);
  $('#geneChart').innerHTML=rows.map(g=>{
    const p=Math.round(Number(g.Selection_frequency_percent)),highlight=data.genes.indexOf(g)<7?'highlight':'';
    return '<div class="generow"><div class="genename">'+g.Gene+'</div><div class="gene-track" role="img" aria-label="'+g.Gene+' selected '+g.Selection_count+' of 50 folds, '+p+' percent"><div class="gene-bar '+highlight+'" style="width:'+p+'%"></div></div><div class="genefreq"><b>'+p+'%</b> · '+g.Selection_count+'/50</div></div>';
  }).join('');
  $('#geneStatus').textContent=rows.length?'Showing '+rows.length+' of 40 genes selected at least once. Teal bars highlight the seven most frequently selected genes.':'No matching gene in the supplied nonzero selection-frequency table.';
}
$('#geneSearch').addEventListener('input',renderGenes);$('#geneLimit').addEventListener('change',renderGenes);renderGenes();
function evidence(){
 const mode=$('#evidenceFilter').value;
 $('#evidenceTable tbody').innerHTML=data.integrated.filter(g=>mode==='all'||g.Slide18_network_node.toLowerCase()===mode).map(g=>'<tr><td>'+g.Gene+'</td><td><div class="frequency-cell"><span class="mini-track"><i style="width:'+g.ML_selection_percent+'%"></i></span>'+g.ML_selection_percent+'%</div></td><td><span class="pill '+g.Slide18_network_node.toLowerCase()+'">'+g.Slide18_network_node+'</span></td><td>'+g.Slide17_descriptive_matched_terms+'</td><td>'+g.Interpretation+'</td></tr>').join('');
}
$('#evidenceFilter').addEventListener('change',evidence);evidence();
const menu=$('#menu'),side=$('#sidebar');
function toggleMenu(open){side.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open))}
menu.addEventListener('click',()=>toggleMenu(!side.classList.contains('open')));
document.addEventListener('click',e=>{if(side.classList.contains('open')&&!side.contains(e.target)&&!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
const links=$$('.sidebar nav a');
function active(id){links.forEach(a=>{const yes=a.hash==='#'+id;a.classList.toggle('active',yes);if(yes)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
links.forEach(a=>a.addEventListener('click',()=>{active(a.hash.slice(1));toggleMenu(false)}));
const io=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting)active(e.target.id)},{rootMargin:'-15% 0px -65% 0px'});
$$('main section').forEach(s=>io.observe(s));
