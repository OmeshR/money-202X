const KEY='money2027-app-v1';
const N=['January','February','March','April','May','June','July','August','September','October','November','December'];
const SL=[
 ['rent','Rent',30000,'spend'],['gold','Gold redemption',26000,'spend'],['dates','Dates with girlfriend',15000,'spend'],
 ['gfmum',"Girlfriend's mother",10000,'spend'],['uncle','Uncle (Mama)',5000,'spend'],['trust','Trust fund',5000,'spend'],
 ['buffer','BNPL buffer (Feb to Dec)',17000,'spend'],['savings','Savings per month',50000,'save']];
const JAN=[['Big Deals Lanka',6544.17,'Due 21 Jan',1],['Cupbroker.com',4450,'Due 20 Jan',1],['Daraz',2152,'Due 10 Feb',1],
 ['Dinapala Group (Pay Easy)',1773.43,'',1],['Coco',1347,'',1],['Lastsana.com',1164.8,'Due 25 Jan',1],
 ['Flipteria.lk (Pay Easy)',928.96,'Due 5 Feb',1],["Girlfriend's outgoing payments",9000,'January only',0]];

function defaults(){
  const sl={};SL.forEach(s=>sl[s[0]]=s[2]);
  let id=1;const txs=[];
  for(let m=0;m<12;m++)txs.push({id:id++,m,type:'income',name:'Monthly income',amt:182420,bnpl:false});
  txs.push({id:id++,m:0,type:'income',name:'Air cooler sale (one-off)',amt:14000,bnpl:false});
  JAN.forEach(j=>txs.push({id:id++,m:0,type:'spending',name:j[0],amt:j[1],bnpl:!!j[3]}));
  return {sl,txs,nextId:id,locked:true};
}
let S=load();
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.sl&&d.txs){if(typeof d.locked!=='boolean')d.locked=true;return d;}}catch(e){}return defaults();}
function save(){localStorage.setItem(KEY,JSON.stringify(S));}
let cur=0;
const $=id=>document.getElementById(id);
const f=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function monthNums(m){
  const fixed=SL.filter(s=>s[3]==='spend'&&s[0]!=='buffer').reduce((t,s)=>t+S.sl[s[0]],0);
  const items=[];
  SL.filter(s=>s[3]==='spend').forEach(s=>{
    if(s[0]==='buffer'){ if(m>0) items.push({name:'BNPL buffer',amt:S.sl.buffer,note:'',bnpl:true}); }
    else items.push({name:s[1],amt:S.sl[s[0]],note:'',bnpl:false});
  });
  S.txs.filter(t=>t.m===m&&t.type==='spending').forEach(t=>items.push({name:t.name,amt:t.amt,note:'',bnpl:t.bnpl}));
  const inc=S.txs.filter(t=>t.m===m&&t.type==='income').reduce((a,t)=>a+t.amt,0);
  const sp=items.reduce((a,i)=>a+i.amt,0);
  const sav=S.sl.savings;
  return {m,inc,sp,sav,left:inc-sp-sav,items};
}
function bar(sp,sv,lf,t){
  const p=x=>t>0?Math.max(0,x)/t*100:0;
  return `<div class="bar"><i class="s" style="width:${p(sp)}%"></i><i class="v" style="width:${p(sv)}%"></i><i class="l" style="width:${p(lf)}%"></i></div>`;
}
function key(c,l,v){return `<div class="row"><span><i class="dot ${c}"></i>${l}</span><b>${f(v)}</b></div>`;}

function renderYear(){
  const ms=[...Array(12)].map((_,i)=>monthNums(i));
  const inc=ms.reduce((a,m)=>a+m.inc,0), sp=ms.reduce((a,m)=>a+m.sp,0), sav=ms.reduce((a,m)=>a+m.sav,0), left=inc-sp-sav;
  $('year').innerHTML=`<p class="sub">Left over in 2027</p><div class="big">${f(left)}</div>
    <p class="sub">from ${f(inc)} income (months with income entered)</p>${bar(sp,sav,left,inc)}
    ${key('s','Spending',sp)}${key('v','Savings',sav)}${key('l','Left over',left)}`;
}
function renderSliders(){
  $('sliders').innerHTML=SL.map(s=>{
    const v=S.sl[s[0]];
    return `<div class="slider"><label for="sl-${s[0]}"><span>${s[1]}</span><span id="v-${s[0]}">${f(v)}</span></label>
      <input type="range" id="sl-${s[0]}" min="0" max="100000" step="500" value="${v}" ${S.locked?'disabled':''}></div>`;
  }).join('');
  $('lock').checked=!S.locked;
  SL.forEach(s=>{
    const el=$('sl-'+s[0]);
    // Label follows the finger; the value is only saved when the finger is lifted.
    el.addEventListener('input',e=>{$('v-'+s[0]).textContent=f(Number(e.target.value));});
    el.addEventListener('change',e=>{
      S.sl[s[0]]=Number(e.target.value);
      save();renderYear();renderMonths();renderDetail();
    });
  });
}
$('lock').addEventListener('change',e=>{
  S.locked=!e.target.checked;save();renderSliders();
});
function renderMonths(){
  $('months').innerHTML=[...Array(12)].map((_,i)=>{
    const m=monthNums(i);
    return `<button data-i="${i}" aria-pressed="${i===cur}"><b>${N[i].slice(0,3)}</b><small>${f(m.left)} left</small></button>`;
  }).join('');
  $('months').querySelectorAll('button').forEach(b=>b.onclick=()=>{cur=Number(b.dataset.i);renderMonths();renderDetail();});
}
function renderDetail(){
  const m=monthNums(cur);
  const list=m.items.slice().sort((a,b)=>b.amt-a.amt);
  const max=list.length?list[0].amt:1;
  $('detail').innerHTML=`<h2>${N[cur]}</h2><div class="card">${bar(m.sp,m.sav,m.left,m.inc)}
    ${key('s','Spending',m.sp)}${key('v','Savings',m.sav)}${key('l','Left over',m.left)}
    <p class="small">Income ${f(m.inc)}</p></div>
    <h2>Where the spending goes</h2><div class="card">${list.map(x=>`<div class="row"><span>${esc(x.name)}${x.bnpl?'<span class="tag">BNPL</span>':''}</span><b>${f(x.amt)}</b></div>
    <div class="bar" style="height:6px"><i class="s" style="width:${x.amt/max*100}%"></i></div>`).join('')||'<p class="small">Nothing yet.</p>'}</div>`;
}
function renderTxs(){
  const list=S.txs.slice().sort((a,b)=>a.m-b.m||a.type.localeCompare(b.type));
  $('txs').innerHTML=list.map(t=>`<div class="row"><span>${N[t.m].slice(0,3)} · ${t.type==='income'?'Income':'Spending'} · ${esc(t.name)}${t.bnpl?'<span class="tag">BNPL</span>':''}</span>
    <span><b>${f(t.amt)}</b> <button class="del" data-id="${t.id}" aria-label="Delete">✕</button></span></div>`).join('')||'<p class="small">No transactions.</p>';
  $('txs').querySelectorAll('.del').forEach(b=>b.onclick=()=>{
    S.txs=S.txs.filter(t=>t.id!==Number(b.dataset.id));save();renderAll();
  });
}
function renderAll(){renderYear();renderSliders();renderMonths();renderDetail();renderTxs();}

$('fmonth').innerHTML=N.map((n,i)=>`<option value="${i}">${n}</option>`).join('');
$('fmonth').value=cur;
$('addform').addEventListener('submit',e=>{
  e.preventDefault();
  const amt=Number($('famt').value);
  if(!(amt>=0))return;
  const type=$('ftype').value;
  S.txs.push({id:S.nextId++,m:Number($('fmonth').value),type,name:$('fname').value.trim(),amt,bnpl:type==='spending'&&$('fbnpl').checked});
  save();
  $('fname').value='';$('famt').value='';$('fbnpl').checked=false;
  renderAll();
});
$('export').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,2)],{type:'application/json'}));
  a.download='money-2027-backup.json';a.click();
};
$('reset').onclick=()=>{
  if(confirm('Reset all sliders and transactions to the original budget?')){S=defaults();save();renderAll();}
};
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
renderAll();
