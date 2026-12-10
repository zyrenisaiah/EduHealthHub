/* Clinic overview, redesigned: dot-matrix readouts, gradient hero cards, ring gauge, priority learner queue and a slide-in learner drawer.
   Read-only on the real data; the "Reviewed" marks and the drawer checklist are stored in this browser only. */
(function(){
 const G={'0':'01110 10001 10011 10101 11001 10001 01110','1':'00100 01100 00100 00100 00100 00100 01110','2':'01110 10001 00001 00010 00100 01000 11111','3':'11110 00001 00001 01110 00001 00001 11110','4':'00010 00110 01010 10010 11111 00010 00010','5':'11111 10000 11110 00001 00001 10001 01110','6':'00110 01000 10000 11110 10001 10001 01110','7':'11111 00001 00010 00100 01000 01000 01000','8':'01110 10001 10001 01110 10001 10001 01110','9':'01110 10001 10001 01111 00001 00010 01100','/':'00001 00010 00010 00100 01000 01000 10000','%':'11001 11010 00010 00100 01000 01011 10011'};
 function dots(txt,d){d=d||5;txt=String(txt);const gap=d*1.1,pw=5*d+4*(gap-d)+d,w=txt.length*(pw+d*1.6);let c='',x=0,n=0;
  for(const ch of txt){const g=(G[ch]||'').split(' ');g.forEach((row,r)=>{for(let k=0;k<5;k++)if(row[k]==='1'){c+=`<circle cx="${x+k*gap+d/2}" cy="${r*gap+d/2}" r="${d/2.1}" style="animation-delay:${(n++%40)*14}ms"/>`}});x+=pw+d*1.6}
  const h=6*gap+d;return `<svg class="mq-dots" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(txt)}" fill="currentColor">${c}</svg>`}
 const REV_K='ehh_reviewed';
 const rev={get(){try{return JSON.parse(localStorage.getItem(REV_K)||'{}')}catch(e){return{}}},set(o){try{localStorage.setItem(REV_K,JSON.stringify(o))}catch(e){}}};
 let Q=[],qi=0;
 const rm=r=>{const c=(r&&r.remarks)||'';return /a/.test(c)?'Referred':/d/.test(c)?'Observation':/c/.test(c)?'Further evaluation':''};
 const nsLabel=r=>r&&r.nutri?GROUPS.ns.i[r.nutri.charCodeAt(0)-97]:'';
 function queue(){return DB.students.map(s=>{const r=s.exam&&s.exam[curSec(s).grade];return{s,r,t:rm(r)}}).filter(x=>x.t&&/Referred|Observation/.test(x.t)).sort((a,b)=>(a.t==='Referred'?0:1)-(b.t==='Referred'?0:1)).slice(0,12)}
 window.overviewView=function(){
  const all=DB.students,ex=all.filter(s=>examDone(s,curSec(s).grade)),dn=all.filter(dentalDone);
  const low=DB.stock.filter(i=>stockState(i)[1]!=='good');
  const ns={a:0,b:0,c:0,d:0,e:0};ex.forEach(s=>{const k=s.exam[curSec(s).grade].nutri;if(ns[k]!=null)ns[k]++});
  const mx=Math.max(1,...Object.values(ns));
  const needs=all.filter(s=>s.dental&&Object.values(s.dental.teeth).some(t=>t.n));
  const pend=all.filter(s=>!examDone(s,curSec(s).grade));
  const pc=n=>all.length?Math.round(n/all.length*100):0, ep=pc(ex.length), dp=pc(dn.length);
  const normal=ex.length?Math.round(ns.c/ex.length*100):0;
  const secBars=SECT_UI.map(sec=>{const a=all.filter(s=>curSec(s).id===sec.id);return a.length?a.filter(s=>examDone(s,curSec(s).grade)).length/a.length:0});
  const secD=SECT_UI.map(sec=>{const a=all.filter(s=>curSec(s).id===sec.id);return a.length?a.filter(dentalDone).length/a.length:0});
  const line=(arr,w,h)=>{const n=arr.length;return arr.map((v,i)=>`${(i/(Math.max(1,n-1))*w).toFixed(1)},${(h-6-v*(h-18)).toFixed(1)}`).join(' ')};
  const ring=(()=>{const N=40,on=Math.round(normal/100*N);let c='';for(let i=0;i<N;i++){const a=i/N*Math.PI*2-Math.PI/2;c+=`<circle cx="${(60+48*Math.cos(a)).toFixed(1)}" cy="${(60+48*Math.sin(a)).toFixed(1)}" r="3" class="${i<on?'on':''}" style="animation-delay:${i*18}ms"/>`}return `<svg viewBox="0 0 120 120" class="mq-ring">${c}</svg>`})();
  Q=queue();const revd=rev.get();
  return `<div class="head"><div><div class="eyebrow">Clinic overview · School year ${CUR_SY}</div><h2>Good ${new Date().getHours()<12?'morning':new Date().getHours()<18?'afternoon':'evening'}${S.user&&S.user.name?', '+esc(String(S.user.name).split(' ')[0]):''}</h2></div></div>
  <div class="mq-strip">
   <div><span class="eyebrow">Learners</span>${dots(all.length,4)}<small>${SECTIONS.length} sections</small></div>
   <div><span class="eyebrow">Exam cards</span>${dots(ex.length,4)}<small>${pend.length} pending</small></div>
   <div><span class="eyebrow">Dental charts</span>${dots(dn.length,4)}<small>${needs.length} need treatment</small></div>
   <div class="${low.length?'warn':''}"><span class="eyebrow">To restock</span>${dots(low.length,4)}<small>low, out or expiring</small></div>
   <div class="${Q.length?'warn':''}"><span class="eyebrow">Priority</span>${dots(Q.length,4)}<small>referred or observed</small></div>
  </div>
  ${cloudPanel()}
  <div class="mq-hero">
   <section class="mq-card g1"><div class="mq-top"><span>Exam cards</span><em>${ex.length}/${all.length}</em></div>${dots(ep+'%',7)}
    <div class="mq-eq" aria-hidden="true">${secBars.map((v,i)=>`<i style="height:${8+v*92}%;animation-delay:${i*40}ms"></i>`).join('')}</div><small>Completion by section</small></section>
   <section class="mq-card g2"><div class="mq-top"><span>Dental charts</span><em>${dn.length}/${all.length}</em></div>${dots(dp+'%',7)}
    <svg class="mq-line" viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true"><polyline points="${line(secD,300,80)}" pathLength="1"/></svg><small>Completion by section</small></section>
   <section class="mq-card plain"><div class="mq-top"><span>Normal nutrition</span><em>${ex.length} examined</em></div>
    <div class="mq-ringbox">${ring}<div class="mq-ringnum">${dots(normal+'%',4)}</div></div></section>
  </div>
  <div class="grid2">
   <section class="panel"><div class="head"><h3>Nutritional status</h3><span class="small muted">${ex.length} examined</span></div>
    <div class="bars">${Object.keys(ns).map(k=>`<div class="bar"><span>${GROUPS.ns.i[k.charCodeAt(0)-97]}</span><div class="tr"><i style="width:${ns[k]/mx*100}%"></i></div><b class="mono">${ns[k]}</b></div>`).join('')}</div></section>
   <section class="panel"><div class="head"><h3>Supply alerts</h3><button class="btn sm" data-act="nav" data-v="stock">Open stock</button></div>
    <div class="tw"><table><thead><tr><th>Item</th><th>Qty</th><th>Status</th></tr></thead><tbody>
    ${low.map(i=>{const s=stockState(i);return `<tr><td>${esc(i.name)}</td><td class="mono">${i.qty} ${esc(i.unit)}</td><td>${pill(s[0],s[1])}</td></tr>`}).join('')||'<tr><td colspan="3" class="muted">All supplies are stocked.</td></tr>'}
    </tbody></table></div></section>
  </div>
  <section class="panel"><div class="head"><h3>Priority learner queue</h3><span class="small muted">Referred and under observation · tap a card to review</span></div>
   <div class="mq-queue">${Q.map((x,i)=>`<button type="button" class="mq-q ${x.t==='Referred'?'crit':''} ${revd[x.s.id]?'done':''}" data-mq="open" data-i="${i}">
     <span class="mq-qtop">${pill(x.t,x.t==='Referred'?'bad':'warn')}${revd[x.s.id]?'<span class="mq-rv">✓ Reviewed</span>':''}</span>
     <span class="who-cell">${av(x.s)}<b>${esc(fullName(x.s))}</b></span>
     <span class="small muted">${esc(secLabel(curSec(x.s)))} · ${esc(nsLabel(x.r)||'No nutrition data')}</span><span class="mq-go">Open chart →</span></button>`).join('')||'<p class="muted" style="margin:6px 0">No learners are currently referred or under observation.</p>'}</div></section>
  <section class="panel"><div class="head"><h3>Exam cards still to complete</h3><button class="btn sm" data-act="nav" data-v="students">All students</button></div>
   <div class="tw"><table><thead><tr><th>Learner</th><th>LRN</th><th>Section</th></tr></thead><tbody>
   ${pend.slice(0,12).map(s=>`<tr class="click" data-act="open" data-id="${s.id}" data-tab="exam"><td><div class="who-cell">${av(s)}${esc(fullName(s))}</div></td><td class="mono">${s.lrn}</td><td>${esc(secLabel(curSec(s)))}</td></tr>`).join('')+(pend.length>12?`<tr><td colspan="3" class="muted">and ${pend.length-12} more. Use Students to see everyone.</td></tr>`:'')}
   </tbody></table></div></section>`};
 /* drawer */
 function drawer(){let d=document.getElementById('mqd');if(!d){d=document.createElement('aside');d=Object.assign(d,{id:'mqd',className:'mq-drawer'});d.setAttribute('role','dialog');d.setAttribute('aria-label','Learner review');document.body.appendChild(d);
  const sc=document.createElement('div');sc.id='mqs';sc.className='mq-scrim';sc.addEventListener('click',closeD);document.body.appendChild(sc)}return d}
 function paint(){const d=drawer(),x=Q[qi];if(!x)return;const s=x.s,g=curSec(s).grade,ex=examDone(s,g),dn=dentalDone(s),rv=rev.get(),ck=(rv['c'+s.id]||{});
  const item=(k,t,sub,auto)=>{const on=auto||ck[k];return `<li class="${on?'on':''}"><button type="button" data-mq="chk" data-k="${k}" ${auto?'disabled':''} aria-pressed="${!!on}"><i></i></button><div><b>${t}</b><small>${sub}</small></div></li>`};
  d.innerHTML=`<div class="mq-dh"><button class="btn sm" data-mq="prev" aria-label="Previous learner" ${qi?'':'disabled'}>←</button><button class="btn sm" data-mq="next" aria-label="Next learner" ${qi<Q.length-1?'':'disabled'}>→</button><span class="small muted">Learner ${qi+1} of ${Q.length}</span><span class="grow"></span><button class="btn sm" data-mq="close" aria-label="Close">✕</button></div>
  <div class="mq-who">${av(s)}<div><div class="mq-name">${esc(fullName(s))}</div><div class="small muted">LRN ${s.lrn} · ${esc(secLabel(curSec(s)))}</div><div class="mq-chips">${pill(x.t,x.t==='Referred'?'bad':'warn')}${nsLabel(x.r)?pill(esc(nsLabel(x.r)),'good'):''}${rv[s.id]?'<span class="mq-rv">✓ Reviewed</span>':''}</div></div></div>
  <div class="mq-metrics"><div><span class="eyebrow">Nutrition</span><b>${esc(nsLabel(x.r)||'—')}</b></div><div><span class="eyebrow">Remarks</span><b>${esc(x.t)}</b></div><div><span class="eyebrow">Exam card</span><b>${ex?'Complete':'Pending'}</b></div><div><span class="eyebrow">Dental</span><b>${dn?'Complete':'Pending'}</b></div></div>
  <h4 class="mq-h">Today</h4><ul class="mq-today">${item('a','Exam card complete',ex?'Recorded this school year':'Open the record to finish it',ex)}${item('b','Dental chart complete',dn?'Recorded':'Open the record to finish it',dn)}${item('c','Parent / guardian informed','Tick when done (saved on this device)',false)}${item('d','Follow-up checked','Tick when done (saved on this device)',false)}</ul>
  <div class="mq-act"><button class="btn primary" data-mq="rev">${rv[s.id]?'Mark as not reviewed':'Mark as reviewed'}</button><button class="btn" data-mq="rec">Open full record</button></div>`;}
 function openD(i){qi=i;paint();document.getElementById('mqd').classList.add('on');document.getElementById('mqs').classList.add('on');document.documentElement.classList.add('mq-lock');const c=document.querySelector('#mqd [data-mq=close]');if(c)c.focus()}
 function closeD(){const d=document.getElementById('mqd');if(d)d.classList.remove('on');const s=document.getElementById('mqs');if(s)s.classList.remove('on');document.documentElement.classList.remove('mq-lock')}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-mq]');if(!b)return;const a=b.dataset.mq;
  if(a==='open')openD(+b.dataset.i);else if(a==='close')closeD();else if(a==='prev'&&qi>0){qi--;paint()}else if(a==='next'&&qi<Q.length-1){qi++;paint()}
  else if(a==='rev'){const r=rev.get(),id=Q[qi].s.id;r[id]?delete r[id]:r[id]=Date.now();rev.set(r);paint();if(typeof render==='function')render()}
  else if(a==='chk'){const r=rev.get(),id='c'+Q[qi].s.id;r[id]=r[id]||{};r[id][b.dataset.k]=!r[id][b.dataset.k];rev.set(r);paint()}
  else if(a==='rec'){const id=Q[qi].s.id;closeD();goOpen(id,'exam')}});
 document.addEventListener('keydown',e=>{const d=document.getElementById('mqd');if(!d||!d.classList.contains('on'))return;if(e.key==='Escape')closeD();else if(e.key==='ArrowRight'&&qi<Q.length-1){qi++;paint()}else if(e.key==='ArrowLeft'&&qi>0){qi--;paint()}});
})();
