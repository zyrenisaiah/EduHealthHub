/* ---------- student detail ---------- */
function studentView(){
 const st=stu(S.sid), sec=curSec(st), p=P[S.user.role];
 const tabs=[['profile','Profile & files']]; if(p.exam)tabs.push(['exam','Health exam card']); if(p.dental)tabs.push(['dental','Dental service']);
 if(!tabs.find(t=>t[0]===S.tab))S.tab='profile';
 const body=S.tab==='exam'?examTab(st,p.exam==='edit'):S.tab==='dental'?dentalTab(st,p.dental==='edit'):profileTab(st,p.prof==='edit');
 return `<div><button class="btn sm" data-act="back">← Back to list</button></div>
 <section class="panel"><div class="sthead"><img class="av lg" src="${av(st).match(/src="([^"]+)"/)[1]}" alt="Photo of ${esc(fullName(st))}">
  <div style="min-width:0"><div class="eyebrow">LRN <span class="mono">${st.lrn}</span></div><h2>${esc(fullName(st))}</h2>
  <div class="muted">${esc(secLabel(sec))} · ${trackLabel(sec)} · SY ${CUR_SY}</div></div>
  ${S.user.role==='Teacher'?`<div style="margin-left:auto;display:grid;gap:6px;justify-items:start"><div class="trow"><button class="btn sm" data-act="pickphoto">${st.photo?'Change photo':'Upload photo'}</button>${st.photo?'<button class="btn sm danger" data-act="rmphoto">Remove photo</button>':''}</div><input id="photo-in" type="file" accept="image/*" data-bind="photo" hidden><span class="small muted">JPG or PNG. Cropped to a square.</span></div>`:''}
  ${p[S.tab==='profile'?'prof':S.tab]==='edit'?'':'<span class="ro">View only</span>'}</div></section>
 <div class="tabs" role="tablist">${tabs.map(t=>`<button role="tab" aria-selected="${S.tab===t[0]}" data-act="tab" data-t="${t[0]}">${t[1]}</button>`).join('')}</div>${body}`;
}
function profileTab(st,edit){
 const d=edit?'':'disabled', cur=enrOf(st,CUR_SY);
 const f=(k,l,t='text')=>`<div class="field"><label for="p-${k}">${l}</label><input class="inp" id="p-${k}" type="${t}" value="${esc(st[k])}" data-bind="prof" data-f="${k}" ${d}></div>`;
 return `<section class="panel"><div class="head"><h3>Student record</h3>${S.user.role==='Teacher'?`<button class="btn sm" data-act="exportone" data-id="${st.id}">Download alert card</button>`:''}</div><div class="kv">
  ${f('first','First name')}${f('last','Last name')}
  <div class="field"><label>LRN</label><input class="inp mono" value="${st.lrn}" disabled></div>
  <div class="field"><label for="p-sec">Section (advisory)</label><select class="inp" id="p-sec" data-bind="prof" data-f="section" ${edit?'':'disabled'}>${SECT_UI.map(s=>`<option value="${s.id}" ${cur.section===s.id?'selected':''}>${esc(secLabel(s))} · ${trackLabel(s)}</option>`).join('')}</select></div>
  ${f('birth','Birthdate','date')}
  <div class="field"><label for="p-sex">Sex</label><select class="inp" id="p-sex" data-bind="prof" data-f="sex" ${d}>${['Female','Male'].map(x=>`<option ${st.sex===x?'selected':''}>${x}</option>`).join('')}</select></div>
  ${f('guardian','Parent / guardian')}${f('contact','Contact number')}${f('blood','Blood type')}${f('allergies','Allergies')}${f('conditions','Known conditions')}
 </div></section>
 <section class="panel"><div class="head"><h3>Health files</h3><span class="small muted">Held per school year. Open a file to read it${canEditDocs()?', edit it, or use Word. You can also drag a .docx onto a row to replace that file':(S.user.role==='Teacher'?' or download it as PDF':'')}.</span></div><div class="tw"><table><thead><tr><th>School year</th><th>File</th><th>Filed on</th><th>Status</th><th></th></tr></thead><tbody>
 ${st.enr.map(e=>e.sy).sort().reverse().map(sy=>filesFor(st,sy,DOC_KINDS).map(f=>{const en=fileEntry(st,sy,f.name);return `<tr ${canEditDocs()?`data-drop="row" data-id="${st.id}" data-sy="${sy}" data-k="${esc(f.name)}"`:''}><td class="mono">${sy}</td><td>${esc(f.name)}${en&&en.doc?' '+pill('Edited','mute'):''}</td><td class="mono">${f.date||'-'}</td><td>${f.status==='On file'?pill('On file','good'):f.status==='Missing'?pill('Missing','warn'):pill('Not filed','mute')}</td><td><button class="btn sm" data-act="docopen" data-id="${st.id}" data-sy="${sy}" data-k="${esc(f.name)}">Open</button></td></tr>`}).join('')).join('')}
 </tbody></table></div></section>`;
}

/* ---------- health exam card ---------- */
function decode(f,val){
 const grp=GROUPS[f[3]]; let bad=false;
 const txt=val.split(/[,;]+/).map(t=>t.trim()).filter(Boolean).map(t=>{
  const L=t[0].toLowerCase(), it=grp.i[L.charCodeAt(0)-97];
  if(!it||!f[4].includes(L)){bad=true;return '? '+t}
  const rest=t.slice(1).replace(/^[\s:\-]+/,''); return L+'. '+it+(rest?': '+rest:'')}).join('; ');
 return {txt,bad};
}
function examTab(st,edit){
 const g=curSec(st).grade;
 const cell=(G,f)=>{
  const rec=st.exam[G]||{}, v=rec[f[0]]||'', ok=edit&&G<=g, d=ok?'':'disabled';
  const at=`data-bind="exam" data-g="${G}" data-f="${f[0]}" ${d} aria-label="${esc(f[1])}, Grade ${G}"`;
  if(f[2]==='date')return `<td><input class="inp" type="date" value="${esc(v)}" ${at}></td>`;
  if(f[2]==='num')return `<td><input class="inp" type="number" step="0.1" min="0" value="${esc(v)}" ${at}></td>`;
  if(f[2]==='code'){const dc=decode(f,v);return `<td><input class="inp mono ${dc.bad?'bad':''}" maxlength="40" placeholder="${G<=g||!edit?'letter, e.g. a':'-'}" value="${esc(v)}" data-code="1" ${at}><div class="dec" id="dec-${G}-${f[0]}">${esc(dc.txt)}</div></td>`}
  return `<td><input class="inp" type="text" value="${esc(v)}" placeholder="${esc(f[4]||'')}" ${at}></td>`;
 };
 return `<section class="panel"><div class="head"><div><h3>Medical examination</h3><div class="small muted">Record ailments by letter from the reference checklist below.${edit&&g<12?' Grade 12 opens once the learner is enrolled in it.':''}</div></div></div>
 <div class="tw"><table class="exam"><thead><tr><th>Examination</th><th>Grade 11</th><th>Grade 12</th></tr></thead><tbody>
 ${EXAM_FIELDS.map(f=>`<tr><td>${f[1]}</td>${cell(11,f)}${cell(12,f)}</tr>`).join('')}
 </tbody></table></div></section>
 <section class="panel"><div class="head"><h3>Other examinations and date</h3>${edit?'<button class="btn sm" data-act="addother">Add examination</button>':''}</div>
 <div class="tw"><table><thead><tr><th>Date</th><th>Examination and result</th><th></th></tr></thead><tbody>
 ${st.otherExams.map((o,i)=>`<tr><td><input class="inp" type="date" value="${esc(o.date)}" data-bind="other" data-i="${i}" data-f="date" ${edit?'':'disabled'}></td><td><input class="inp" value="${esc(o.text)}" data-bind="other" data-i="${i}" data-f="text" ${edit?'':'disabled'}></td><td>${edit?`<button class="btn sm danger" data-act="delother" data-i="${i}">Remove</button>`:''}</td></tr>`).join('')||'<tr><td colspan="3" class="muted">No other examinations recorded.</td></tr>'}
 </tbody></table></div></section>
 <section class="panel"><div class="head"><h3>Reference checklist for ailments</h3></div><div class="lists">
 ${Object.values(GROUPS).map(gr=>`<div><h3>${gr.t}</h3><ol>${gr.i.map((x,i)=>`<li><b>${String.fromCharCode(97+i)}.</b>${x}</li>`).join('')}</ol></div>`).join('')}
 </div></section>`;
}

/* ---------- dental service ---------- */
const ORDER=[TEETH.pu,TEETH.pl,TEETH.tu,TEETH.tl];
const ALLT=[].concat(...ORDER);
function toothName(n){
 const q=Math.floor(n/10),k=n%10,temp=q>=5,qq=temp?q-4:q;
 const side=(qq===1||qq===4)?'right':'left',jaw=qq<=2?'Upper':'Lower';
 const nm=temp?['','central incisor','lateral incisor','canine','first molar','second molar']:['','central incisor','lateral incisor','canine','first premolar','second premolar','first molar','second molar','third molar'];
 return `${jaw} ${side} ${temp?'temporary ':''}${nm[k]}`;
}
function statusLabel(s){const o=STATUS_OPTS.find(q=>q[0]===(s||''));return o&&s?o[1]:'Not examined'}
function pushUndo(d){S.undo=S.undo||[];S.undo.push(JSON.stringify(d.teeth));if(S.undo.length>40)S.undo.shift()}
function setTooth(n,f,v,toggle){
 const d=stu(S.sid).dental;pushUndo(d);
 const t=(d.teeth[n]=d.teeth[n]||{s:'',a:'',n:''});
 if(toggle&&t[f]===v)v='';
 t[f]=v;
 if(f==='s'&&['X','F','F2'].includes(v)&&!t.n)t.n=v==='X'?'Extraction':'Filling';
 if(!t.s&&!t.a&&!t.n)delete d.teeth[n];
 if(!d.date)d.date=today();
 save();
}
function archPts(rx,ry,n,N){
 const pts=[];let len=0;
 for(let i=0;i<=N;i++){const th=Math.PI*(1-i/N),c=Math.cos(th),s=Math.sin(th);
  const x=rx*Math.sign(c)*Math.pow(Math.abs(c),2/n),y=ry*Math.pow(Math.abs(s),2/n);
  if(i)len+=Math.hypot(x-pts[i-1].x,y-pts[i-1].y);pts.push({x,y,len});}
 return {pts,len};
}
function toothDims(n,temp){
 const k=n%10;
 if(temp){const f=1.2;return k<=2?['inc',22*f,20*f]:k===3?['can',24*f,28*f]:['mol',34,32]}
 return k<=2?['inc',22,20]:k===3?['can',24,28]:k<=5?['pm',26,26]:k===8?['mol',32,30]:['mol',38,36];
}
function archScene(d){
 const temp=S.dlayer==='temp',cx=365,f=v=>v.toFixed(1);
 const rx=temp?165:215,ry=temp?118:150,NS=2.4;
 const jaws=[{up:true,arr:temp?TEETH.tu:TEETH.pu,base:345},{up:false,arr:temp?TEETH.tl:TEETH.pl,base:428}];
 let out='';
 jaws.forEach(J=>{
  const {pts,len}=archPts(rx,ry,NS,600),sy=y=>J.up?J.base-y:J.base+y;
  let gum='';for(let i=0;i<=600;i+=6)gum+=(i?'L':'M')+f(cx+pts[i].x)+' '+f(sy(pts[i].y));
  out+=`<path class="gum" d="${gum}" stroke-width="${temp?50:56}"/>`;
  const dims=J.arr.map(n=>toothDims(n,temp)),tot=dims.reduce((a,x)=>a+x[1],0),inset=14,avail=len-2*inset;let cum=0;
  J.arr.forEach((n,i)=>{
   const [kind,w,h]=dims[i],s=inset+(cum+w/2)/tot*avail;cum+=w;
   let j=pts.findIndex(p=>p.len>=s);if(j<1)j=1;if(j>599)j=599;
   const p=pts[j],a=pts[j-1],b=pts[j+1],dx=b.x-a.x,dy=b.y-a.y,nl=Math.hypot(dx,dy),nx=-dy/nl,ny=dx/nl;
   const ox=nx,oy=J.up?-ny:ny,x=cx+p.x,y=sy(p.y),rot=Math.atan2(ox,-oy)*180/Math.PI;
   const t=d.teeth[n]||{},s0=t.s||'',tone=toothTone(s0);
   const cls=['og',tone,s0==='O'?'miss':'',S.tooth===n?'sel':''].join(' ');
   const body=kind==='can'?`<path class="cr" d="M0 ${-h/2}C${w/2} ${-h/4} ${w/2} ${h/3} 0 ${h/2}C${-w/2} ${h/3} ${-w/2} ${-h/4} 0 ${-h/2}Z"/>`:`<rect class="cr" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${kind==='inc'?4:kind==='pm'?w/2.5:9}"/>`;
   const fis=(kind==='pm'||kind==='mol')?`<path class="fis" d="M${-w*.26} 0H${w*.26}M0 ${-h*.26}V${h*.26}"/>`:'';
   const inner=s0==='HS'?`<rect class="hs" x="-4.5" y="-4.5" width="9" height="9" rx="1.5"/>`:s0==='OF'?`<rect class="of" x="-4.5" y="-4.5" width="9" height="9" rx="1.5"/>`:'';
   const nd=h/2+14;
   out+=`<g class="${cls}" data-act="tooth" data-n="${n}" tabindex="0" role="button" aria-pressed="${S.tooth===n}" aria-label="Tooth ${n}, ${toothName(n)}, ${statusLabel(s0)}">
    <g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})">${body}${fis}${inner}</g>
    ${s0&&s0!=='HS'&&s0!=='OF'?`<text class="sym" x="${f(x)}" y="${f(y)}">${esc(STATUS_SHOW[s0]||s0)}</text>`:''}
    ${t.a?`<circle class="acc" cx="${f(x+w/2-2)}" cy="${f(y-h/2+2)}" r="3.4"/>`:''}${t.n?`<circle class="need" cx="${f(x-w/2+2)}" cy="${f(y-h/2+2)}" r="3.4"/>`:''}
    <text class="num" x="${f(x+ox*nd)}" y="${f(y+oy*nd)}" text-anchor="middle" dominant-baseline="central">${n}</text></g>`;
  });
 });
 const U=temp?['55–51','61–65']:['18–11','21–28'],L=temp?['85–81','71–75']:['48–41','31–38'];
 const nm=temp?'PRIMARY':'';
 return `<svg class="odo" viewBox="0 100 730 530" role="group" aria-label="Arch odontogram, ${temp?'temporary':'permanent'} teeth">
  <line class="mid" x1="365" y1="150" x2="365" y2="590"/><text class="arch-l" x="365" y="140">MIDLINE</text>
  ${out}
  <text class="arch-l" x="365" y="305">UPPER · ${temp?'PRIMARY':'MAXILLARY'} ARCH</text><text class="arch-l" x="365" y="470">LOWER · ${temp?'PRIMARY':'MANDIBULAR'} ARCH</text>
  <text class="quad" x="24" y="122">UR · Upper Right (${U[0]})</text><text class="quad" x="706" y="122" text-anchor="end">UL · Upper Left (${U[1]})</text>
  <text class="quad" x="24" y="618">LR · Lower Right (${L[0]})</text><text class="quad" x="706" y="618" text-anchor="end">LL · Lower Left (${L[1]})</text></svg>`;
}
function toothTone(s){const o=STATUS_OPTS.find(q=>q[0]===(s||''));return o?o[2]:''}
function chartInner(d,edit){
 const mode=edit?(S.dmode||'inspect'):'inspect', c=countChart(d), br=S.brush||{};
 const chip=(f,v,label,tone,title)=>`<button type="button" class="chip ${tone||''}" data-act="brush" data-f="${f}" data-v="${esc(v)}" title="${esc(title||label)}" aria-pressed="${br.f===f&&br.v===v}">${esc(label)}</button>`;
 const t=S.tooth!=null?(d.teeth[S.tooth]||{}):null, dis=edit?'':'disabled';
 const palette=mode==='paint'?`<div class="trow"><span class="eyebrow">Status</span>${STATUS_OPTS.filter(o=>o[0]).map(o=>chip('s',o[0],STATUS_SHOW[o[0]]||o[0],o[2],o[1])).join('')}${chip('s','','Erase','','Erase status')}</div>
  <div class="trow"><span class="eyebrow">Accomplished</span>${ACC_OPTS.filter(Boolean).map(o=>chip('a',o,o,'info','Accomplishment: '+o)).join('')}</div>
  <div class="trow"><span class="eyebrow">Treatment need</span>${NEEDS.filter(Boolean).map(o=>chip('n',o,o,'warn')).join('')}</div>
  <div class="small muted">${br.f?'Click teeth to apply. Click the same value again to clear it.':'Pick a value above, then click teeth to apply it.'}</div>`:'';
 const insp=S.tooth==null?`<h3>No tooth selected</h3><p class="small muted" style="margin:0">Click a tooth on the chart to see and edit its details. Hover any tooth for its name.</p>`:
 `<div><div class="eyebrow">Tooth</div><div class="tno mono">${S.tooth}</div><div class="muted">${toothName(S.tooth)}</div></div>
  <div class="field"><label for="t-s">Status</label><select class="inp" id="t-s" data-bind="tooth" data-f="s" ${dis}>${STATUS_OPTS.map(o=>`<option value="${o[0]}" ${(t.s||'')===o[0]?'selected':''}>${esc(o[1])}</option>`).join('')}</select></div>
  <div class="field"><label for="t-a">Accomplishment</label><select class="inp" id="t-a" data-bind="tooth" data-f="a" ${dis}>${ACC_OPTS.map(o=>`<option value="${o}" ${(t.a||'')===o?'selected':''}>${o||'None'}</option>`).join('')}</select></div>
  <div class="field"><label for="t-n">Treatment need</label><select class="inp" id="t-n" data-bind="tooth" data-f="n" ${dis}>${NEEDS.map(o=>`<option value="${o}" ${(t.n||'')===o?'selected':''}>${o||'None'}</option>`).join('')}</select></div>
  <div class="trow">${edit?`<button class="btn sm" data-act="marksound1">Mark sound</button><button class="btn sm danger" data-act="cleartooth">Clear tooth</button>`:''}<button class="btn sm" data-act="tnav" data-d="-1" aria-label="Previous tooth">←</button><button class="btn sm" data-act="tnav" data-d="1" aria-label="Next tooth">→</button></div>
  ${edit?'<div class="small muted">Keys with a tooth focused: S sound, X extract, F fill, O missing, R root fragment, H filling, Delete clear, arrows move.</div>':''}`;
 const lay=S.dlayer==='temp'?'temp':'perm', list=lay==='temp'?TEETH.tu.concat(TEETH.tl):TEETH.pu.concat(TEETH.pl);
 const cnt={dam:0,mis:0,fil:0};list.forEach(n=>{const s=(d.teeth[n]||{}).s;if(['X','F','F2','RF'].includes(s))cnt.dam++;else if(s==='O')cnt.mis++;else if(s==='HS'||s==='OF')cnt.fil++});
 const healthy=Math.max(0,list.length-cnt.dam-cnt.mis-cnt.fil), D=lay==='temp'?'d':'D',M=lay==='temp'?'':'M',F=lay==='temp'?'f':'F';
 const tile=(cls,n,l)=>`<div class="sumtile ${cls}"><b>${n}</b><span>${l}</span></div>`;
 return `<div class="sumtiles">${tile('t-warn',cnt.dam,'Damaged')}${tile('t-ext',cnt.mis,'Extracted / missing')}${tile('t-fil',cnt.fil,'Filled')}${tile('t-ok',healthy,'Healthy')}
  <div class="sumtile t-dmft"><b>${cnt.dam+cnt.mis+cnt.fil}</b><span>${lay==='temp'?'dft':'DMFT'} index</span><small>${D}${cnt.dam} + ${lay==='temp'?'':M+cnt.mis+' + '}${F}${cnt.fil}</small></div></div>
 <div class="dtools">
  <div class="trow">${edit?`<div class="seg" role="group" aria-label="Mode"><button class="btn sm" data-act="dmode" data-v="inspect" aria-pressed="${mode==='inspect'}">Inspect</button><button class="btn sm" data-act="dmode" data-v="paint" aria-pressed="${mode==='paint'}">Paint</button></div>`:''}
   <div class="seg" role="group" aria-label="Dentition shown">${[['perm','Permanent teeth'],['temp','Temporary teeth']].map(x=>`<button class="btn sm" data-act="dlayer" data-v="${x[0]}" aria-pressed="${lay===x[0]}">${x[1]}</button>`).join('')}</div>
   ${edit?`<button class="btn sm" data-act="undo" ${(S.undo||[]).length?'':'disabled'}>Undo</button><button class="btn sm" data-act="marksound">Mark unexamined permanent teeth sound</button>`:''}</div>
  ${palette}</div>
 <div class="dgrid"><div class="dmain"><p class="small muted" style="margin:0 0 6px">Click any tooth to update its status, accomplishment and treatment need.<span class="swipe-hint"> Swipe the chart sideways to see every tooth.</span></p><div class="tw">${archScene(d)}</div>
  <div class="legend-row"><span><i class="sw sw-ok"></i>Healthy</span><span><i class="sw sw-warn"></i>Damaged</span><span><i class="sw sw-ext"></i>Extracted / missing</span><span><i class="sw sw-fil"></i>Filled</span><span><i class="sw sw-acc"></i>Accomplished dot</span><span><i class="sw sw-need"></i>Needs treatment dot</span></div></div>
  <aside class="dside" aria-live="polite">${insp}</aside></div>`;
}
function refreshChart(focus){
 const el=$('#dchart');if(!el)return;const st=stu(S.sid),edit=P[S.user.role].dental==='edit';
 el.innerHTML=chartInner(st.dental,edit);
 if(focus&&S.tooth!=null){const g=document.querySelector(`.og[data-n="${S.tooth}"]`);if(g)g.focus({preventScroll:true})}
}
function dentalTab(st,edit){
 const d=st.dental, dis=edit?'':'disabled';
 const tc=n=>{const t=d.teeth[n]||{}, o=STATUS_OPTS.find(x=>x[0]===(t.s||''));
  return `<button class="tooth ${o?o[2]:''} ${t.n?'need':''} ${S.tooth===n?'sel':''}" data-act="tooth" data-n="${n}" aria-label="Tooth ${n}"><span>${n}</span><b>${esc(STATUS_SHOW[t.s]||t.s||'')}</b><span>${esc(t.a||'')}</span></button>`};
 const row=(arr,cut)=>`<div class="row-t">${arr.map((n,i)=>(i===cut?'<span class="gap"></span>':'')+tc(n)).join('')}</div>`;
 const sel=S.tooth!=null?(d.teeth[S.tooth]||{}):null;
 const ed=S.tooth==null?`<p class="small muted" style="margin:10px 0 0">Select a tooth to set its status and treatment need.</p>`:
 `<div class="editor"><div><div class="eyebrow">Tooth</div><b class="mono" style="font-size:20px">${S.tooth}</b></div>
  <div class="field"><label for="t-s">Status (mouth examination)</label><select class="inp" id="t-s" data-bind="tooth" data-f="s" ${dis}>${STATUS_OPTS.map(o=>`<option value="${o[0]}" ${(sel.s||'')===o[0]?'selected':''}>${esc(o[1])}</option>`).join('')}</select></div>
  <div class="field"><label for="t-a">Accomplishment</label><select class="inp" id="t-a" data-bind="tooth" data-f="a" ${dis}>${ACC_OPTS.map(o=>`<option value="${o}" ${(sel.a||'')===o?'selected':''}>${o||'None'}</option>`).join('')}</select></div>
  <div class="field"><label for="t-n">Treatment need</label><select class="inp" id="t-n" data-bind="tooth" data-f="n" ${dis}>${NEEDS.map(o=>`<option value="${o}" ${(sel.n||'')===o?'selected':''}>${o||'None'}</option>`).join('')}</select></div></div>`;
 const hdr='<th></th>'+['1st','2nd','3rd','4th','5th','6th'].map(x=>`<th>${x} visit</th>`).join('');
 const vi=(k,i,f)=>`<td><input class="inp" ${f==='date'?'type="date"':'type="number" min="0"'} value="${esc(d.visits[k][i][f])}" data-bind="visit" data-k="${k}" data-i="${i}" data-f="${f}" ${dis} aria-label="${f} visit ${i+1}"></td>`;
 const tot=(k,i,m)=>`<td class="mono" id="${m}-${k}-${i}">${visitTotal(d,k,i,m)}</td>`;
 const six=[0,1,2,3,4,5];
 const fillrow=k=>edit?`<tr><td>Count from chart</td>${six.map(i=>`<td><button class="btn sm" data-act="fillvisit" data-k="${k}" data-i="${i}">Use chart</button></td>`).join('')}</tr>`:'';
 const lg=(t,rows)=>`<div class="panel" style="padding:0"><div class="tw"><table><thead><tr><th colspan="2">${t}</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table></div></div>`;
 return `<section class="panel"><div class="head"><div><h3>Dentition status and treatment needs</h3><div class="small muted">Right to left as the dentist faces the learner.</div></div>
  <div class="field"><label for="d-date">Date examined</label><input class="inp" id="d-date" type="date" value="${esc(d.date)}" data-bind="ddate" ${dis}></div></div>
  <div id="dchart">${chartInner(d,edit)}</div></section>
 <section class="panel"><div class="head"><h3>Treatment record</h3>${edit?'<button class="btn sm" data-act="addtreat">Add treatment</button>':''}</div>
  <div class="tw"><table><thead><tr><th>Date</th><th>Tooth no.</th><th>Nature of operation</th><th>Dentist</th><th></th></tr></thead><tbody>
  ${d.treat.map((t,i)=>`<tr><td><input class="inp" type="date" value="${esc(t.date)}" data-bind="treat" data-i="${i}" data-f="date" ${dis}></td><td><input class="inp mono" style="width:80px" value="${esc(t.tooth)}" data-bind="treat" data-i="${i}" data-f="tooth" ${dis}></td><td><input class="inp" value="${esc(t.op)}" data-bind="treat" data-i="${i}" data-f="op" ${dis}></td><td><input class="inp" value="${esc(t.dentist)}" data-bind="treat" data-i="${i}" data-f="dentist" ${dis}></td><td>${edit?`<button class="btn sm danger" data-act="deltreat" data-i="${i}">Remove</button>`:''}</td></tr>`).join('')||'<tr><td colspan="5" class="muted">No treatments recorded.</td></tr>'}
  </tbody></table></div></section>
 <section class="panel"><div class="head"><h3>Visit summaries and indices</h3></div>
  <div class="eyebrow" style="margin-bottom:6px">Temporary teeth (index d.f.t.)</div>
  <div class="tw"><table class="vis"><thead><tr>${hdr}</tr></thead><tbody>
   <tr><td>Date of visit</td>${six.map(i=>vi('t',i,'date')).join('')}</tr>
   <tr><td>No. T/decayed</td>${six.map(i=>vi('t',i,'d')).join('')}</tr>
   <tr><td>No. T/filled</td>${six.map(i=>vi('t',i,'f')).join('')}</tr>
   <tr><td>Total d.f.t.</td>${six.map(i=>tot('t',i,'tt')).join('')}</tr>${fillrow('t')}
  </tbody></table></div>
  <div class="eyebrow" style="margin:16px 0 6px">Permanent teeth (index D.M.F.T.)</div>
  <div class="tw"><table class="vis"><thead><tr>${hdr}</tr></thead><tbody>
   <tr><td>Date of visit</td>${six.map(i=>vi('p',i,'date')).join('')}</tr>
   <tr><td>No. T/decayed</td>${six.map(i=>vi('p',i,'d')).join('')}</tr>
   <tr><td>No. T/missing</td>${six.map(i=>vi('p',i,'m')).join('')}</tr>
   <tr><td>No. T/filled</td>${six.map(i=>vi('p',i,'f')).join('')}</tr>
   <tr><td>Total D.M.F.T.</td>${six.map(i=>tot('p',i,'tt')).join('')}</tr>
   <tr><td>Total sound teeth</td>${six.map(i=>tot('p',i,'ts')).join('')}</tr>${fillrow('p')}
  </tbody></table></div></section>
 <section class="panel"><div class="head"><h3>Symbols and legend guide</h3></div><div class="legend">
  ${lg('Symbols for mouth examination',LEG_MOUTH)}${lg('Artificial restoration',LEG_ART)}${lg('Symbols for accomplishment',LEG_ACC)}</div></section>`;
}
function visitTotal(d,k,i,m){
 const v=d.visits[k][i], n=x=>parseInt(x)||0, any=v.date||v.d||v.f||v.m;
 if(!any)return '';
 if(k==='t')return n(v.d)+n(v.f);
 const t=n(v.d)+n(v.m)+n(v.f); return m==='ts'?Math.max(0,32-t):t;
}

/* ---------- teacher dashboard ---------- */
function teacherView(){
 const adv=secOf(S.user.adv), sy=S.sy;
 const mine=DB.students.filter(s=>{const e=enrOf(s,sy);return e&&e.section===adv.id});
 const exD=mine.filter(s=>examDone(s,adv.grade)).length, dnD=mine.filter(dentalDone).length;
 const L=S.tr||{lrn:'',dest:''};
 return `<div class="head"><div><div class="eyebrow">Advisory · ${esc(trackLabel(adv))}</div><h2>${esc(secLabel(adv))}</h2></div>
  <div class="field"><label for="sy">School year</label><select class="inp" id="sy" data-bind="sy">${SYS.map(y=>`<option ${sy===y?'selected':''}>${y}</option>`).join('')}</select></div></div>
 <div class="tiles"><div class="tile"><span class="eyebrow">Learners</span><b>${mine.length}</b></div>
  <div class="tile"><span class="eyebrow">Exam cards</span><b>${exD}/${mine.length}</b></div>
  <div class="tile"><span class="eyebrow">Dental charts</span><b>${dnD}/${mine.length}</b></div>
  <div class="tile"><span class="eyebrow">Files on record</span><b>${mine.reduce((a,s)=>a+filesFor(s,sy).filter(f=>f.date).length,0)}</b></div></div>
 <section class="panel" style="padding:0"><div class="tw stickytw"><table><thead><tr><th>Learner</th><th>LRN</th><th>Exam card</th><th>Dental</th><th>Files</th></tr></thead><tbody>
 ${mine.map(s=>{const fl=filesFor(s,sy);return `<tr class="click" data-act="open" data-id="${s.id}" data-tab="exam"><td><div class="who-cell">${av(s)}<b>${esc(fullName(s))}</b></div></td><td class="mono">${s.lrn}</td><td>${examDone(s,adv.grade)?pill('Complete','good'):pill('Pending','warn')}</td><td>${dentalDone(s)?pill('Charted','good'):pill('Pending','warn')}</td><td>${fl.filter(f=>f.date).length}/${fl.length}</td></tr>`}).join('')||`<tr><td colspan="5" class="muted">No learners were in this advisory for ${sy}.</td></tr>`}
 </tbody></table></div></section>
 <section class="panel"><div class="head"><div><h3>Send a learner to another section</h3><div class="small muted">Only learners in your own advisory can be moved out. Type the LRN, choose the section that receives the record, and it moves with them for ${sy}. To receive a learner, ask the sending adviser or the Doctor.</div></div></div>
  <div class="filters"><div class="field" style="flex:1 1 200px"><label for="tr-lrn">LRN</label><input class="inp mono" id="tr-lrn" inputmode="numeric" maxlength="12" placeholder="12-digit LRN of your learner" value="${esc(L.lrn)}" data-bind="trlrn"></div>
  <div class="field" style="flex:1 1 220px"><label for="tr-dest">Send to</label><select class="inp" id="tr-dest" data-bind="trdest">${SECT_UI.filter(s=>s.id!==adv.id).map(s=>`<option value="${s.id}" ${L.dest===s.id?'selected':''}>${esc(secLabel(s))}</option>`).join('')}</select></div></div>
  <div id="trprev" class="ro" style="margin:12px 0">${trPreview()}</div>
  <button class="btn primary" data-act="transfer">Send record</button></section>
 ${DB.transfers.length?`<section class="panel"><div class="head"><h3>Transfer log</h3></div><div class="tw"><table><thead><tr><th>When</th><th>Learner</th><th>LRN</th><th>From</th><th>To</th><th>SY</th></tr></thead><tbody>${DB.transfers.slice().reverse().map(t=>`<tr><td class="mono">${esc(t.when)}</td><td>${esc(t.name)}</td><td class="mono">${t.lrn}</td><td>${esc(t.from)}</td><td>${esc(t.to)}</td><td class="mono">${t.sy}</td></tr>`).join('')}</tbody></table></div></section>`:''}`;
}
function trPreview(){
 const L=S.tr||{lrn:''}; if(!L.lrn)return 'Type the LRN of a learner in your advisory.';
 const st=advList().find(s=>s.lrn===L.lrn.trim());
 if(!st)return L.lrn.length<12?'Keep typing, LRN has 12 digits.':'This LRN is not in your advisory for '+S.sy+'.';
 return `Found ${esc(fullName(st))}, in your advisory for ${S.sy}.`;
}
function doTransfer(){
 const L=S.tr||{lrn:'',dest:''}, adv=S.user.adv;
 const dest=L.dest||(SECT_UI.find(s=>s.id!==adv)||{}).id;
 const st=advList().find(s=>s.lrn===(L.lrn||'').trim());
 if(!st)return toast('This LRN is not in your advisory.');
 if(!dest||dest===adv)return toast('Choose another section to send the record to.');
 const e=enrOf(st,S.sy);if(!e||e.section!==adv)return toast('This learner is not in your advisory.');
 DB.transfers.push({when:new Date().toISOString().slice(0,16).replace('T',' '),name:fullName(st),lrn:st.lrn,from:secLabel(secOf(e.section)),to:secLabel(secOf(dest)),sy:S.sy});
 e.section=dest; save(); S.tr={lrn:'',dest}; toast('Record sent to '+secLabel(secOf(dest))); render();
}

/* ---------- my account ---------- */
function accountView(){
 const a=DB.accounts.find(x=>x.id===S.user.id);
 return `<div class="head"><div class="who-cell"><img class="role-ic lg" src="${ROLE_ICON[a.role]}" alt=""><div><div class="eyebrow">${a.role}</div><h2>My account</h2></div></div></div>
 <section class="panel" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:14px">
  <img class="role-ic lg" style="width:88px;height:88px;object-fit:cover" src="${a.photo||ROLE_ICON[a.role]}" alt="Your profile picture">
  <div style="display:grid;gap:8px"><h3 style="margin:0">Profile picture</h3><div class="small muted">Shown in the top bar. JPG or PNG.</div>
   <div class="trow"><button class="btn sm primary" type="button" data-act="pickaccphoto">${a.photo?'Change picture':'Upload picture'}</button>${a.photo?'<button class="btn sm" type="button" data-act="rmaccphoto">Remove</button>':''}</div>
   <input type="file" id="acc-photo" accept="image/*" hidden data-bind="accphoto"></div></section>
 ${twofaPanel(a)}
 ${gmailPanel(a)}
 <div class="grid2">
 <form class="panel" id="acctform" style="display:grid;gap:12px;align-content:start"><h3>Sign-in details</h3>
  <div class="field"><label>Name</label><input class="inp" value="${esc(a.name)}" disabled></div>
  ${a.role==='Teacher'&&a.adv?`<div class="field"><label>Assigned section (read-only)</label><input class="inp" value="${esc(secLabel(secOf(a.adv)))} · ${esc(trackLabel(secOf(a.adv)))}" disabled></div>`:''}
  <div class="field"><label for="ac-u">Username</label><input class="inp" id="ac-u" value="${esc(a.username)}" autocapitalize="off" required></div>
  <div class="field"><label for="ac-e">Email</label><input class="inp" id="ac-e" type="email" value="${esc(a.email)}" required></div>
  <div id="ac-msg" class="small" role="status"></div><div><button class="btn primary" type="submit">Save details</button></div></form>
 <form class="panel" id="pwform" style="display:grid;gap:12px;align-content:start"><h3>Change password</h3>
  <div class="field"><label for="pw-c">Current password</label><input class="inp" id="pw-c" type="password" autocomplete="current-password" required></div>
  <div class="field"><label for="pw-n">New password</label><input class="inp" id="pw-n" type="password" autocomplete="new-password" minlength="10" required><div class="small muted">At least 10 characters with a letter and a number. Capitals count.</div></div>
  <div class="field"><label for="pw-r">Repeat new password</label><input class="inp" id="pw-r" type="password" autocomplete="new-password" required></div>
  <div id="pw-msg" class="small" role="status"></div><div><button class="btn primary" type="submit">Change password</button></div></form>
 </div>`;
}
function twofaPanel(a){
 if(!CLOUD_ON)return '';
 const t=S.tf||{};let body;
 if(t.codes)body=`<div class="small muted">Your new recovery codes. The old ones no longer work. Each works once, and they are shown only now.</div>${codesHtml(t.codes)}<div class="trow"><button type="button" class="btn sm" data-act="tfcopy">Copy</button><button type="button" class="btn sm" data-act="tfdl">Download</button><button type="button" class="btn sm primary" data-act="tfclose">Done</button></div>`;
 else if(t.open)body=`<form id="tf-new" style="display:grid;gap:10px"><div class="small muted">Type the current 6-digit code from your app to get a fresh set of recovery codes. The old ones stop working.</div><div class="field"><label for="tf-c">6-digit code</label><input class="inp" id="tf-c" inputmode="numeric" autocomplete="one-time-code" maxlength="7" required></div>${t.err?`<div class="pill bad" role="alert" style="white-space:normal">${esc(t.err)}</div>`:''}<div class="trow"><button class="btn sm primary" type="submit">Get new codes</button><button type="button" class="btn sm" data-act="tfclose">Cancel</button></div></form>`;
 else body=`<div class="small muted">${a.totp?'Logging in needs your password and a 6-digit code from your authenticator app. If you lose your phone, a Doctor can reset it for you.':'Authenticator-app verification is not required in this pilot. Linking your Google account below adds an emailed 6-digit code to every login instead.'}</div>${a.totp?'<div><button class="btn sm" type="button" data-act="tfopen">New recovery codes</button></div>':''}`;
 return `<section class="panel" style="margin-bottom:14px;display:grid;gap:10px"><h3 style="margin:0">Two-step verification <span class="pill ${a.totp?'good':'warn'}">${a.totp?'On':'Off'}</span></h3>${body}</section>`}
function gmailPanel(a){
 if(!CLOUD_ON)return '';
 const g=S.gm||{};
 const msg=(g.err?`<div class="pill bad" role="alert" style="white-space:normal">${esc(g.err)}</div>`:'')+(g.ok?`<div class="pill good" role="status" style="white-space:normal">${esc(g.ok)}</div>`:'');
 const GL='<svg class="gicon" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2 1.4-4.9 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';
 let body;
 if(a.gmail_ok&&g.unlink)body=`<form id="gm-unlink" class="gm-confirm"><div><b>Remove ${esc(a.gmail)}?</b><div class="small muted">Logins will go back to password only. Enter your password to confirm.</div></div><div class="field"><label for="gm-pw">Password</label><input class="inp" id="gm-pw" type="password" autocomplete="current-password" required></div>${msg}<div class="trow"><button class="btn danger-solid" type="submit">Remove Gmail</button><button class="btn" type="button" data-act="gmcancel">Cancel</button></div></form>`;
 else if(a.gmail_ok)body=`<div class="gm-row">${GL}<div class="gm-info"><b>${esc(a.gmail)}</b><span class="small muted">Google account</span></div><span class="pill good">Connected</span><button class="btn sm" type="button" data-act="gmunlinkask">Remove</button></div><div class="small muted">Each login also asks for a 6-digit code sent to this Gmail.</div>${msg}`;
 else body=`<div style="display:grid;gap:8px"><div class="small muted">Link your Google account to protect this login. Every login will then ask you to confirm with a code sent to it.</div><div id="g-link" style="min-height:44px"></div>${msg}</div>`;
 return `<section class="panel gm-panel" style="margin-bottom:14px;display:grid;gap:10px"><h3 style="margin:0">Connected account ${a.gmail_ok?'':'<span class="pill warn">Not connected</span>'}</h3>${body}</section>`}
function accMsg(id,m,ok){const e=$('#'+id);e.textContent=m;e.style.color=ok?'var(--good)':'var(--bad)'}

/* ---------- photo cropper: move and zoom before saving ---------- */
function openCropper(file,done){
 if(!file)return;
 if(!/^image\//.test(file.type))return toast('Choose an image file (JPG or PNG).');
 if(file.size>15*1024*1024)return toast('That image is too large. Choose one under 15 MB.');
 const url=URL.createObjectURL(file),img=new Image();
 img.onerror=()=>{URL.revokeObjectURL(url);toast('That image could not be read.')};
 img.onload=()=>{
  const V=260,w=img.naturalWidth,h=img.naturalHeight,b=Math.max(V/w,V/h);let z=1,ox=(V-w*b)/2,oy=(V-h*b)/2;
  const ov=document.createElement('div');ov.className='crop-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Adjust your picture');
  ov.innerHTML='<div class="crop-box"><h3>Adjust your picture</h3><div class="small muted" style="justify-self:start">Drag the picture to move it. Use the slider or mouse wheel to zoom.</div><div class="crop-vp" id="cvp"><img alt=""></div><div class="crop-zoom"><span class="small muted">Zoom</span><input type="range" id="czoom" min="1" max="4" step="0.01" value="1" aria-label="Zoom"></div><div class="crop-act"><button class="btn" type="button" id="ccancel">Cancel</button><button class="btn primary" type="button" id="csave">Save picture</button></div></div>';
  document.body.appendChild(ov);
  const vp=ov.querySelector('#cvp'),im=vp.querySelector('img');im.src=url;
  const clamp=()=>{const k=b*z;ox=Math.min(0,Math.max(V-w*k,ox));oy=Math.min(0,Math.max(V-h*k,oy))};
  const draw=()=>{clamp();const k=b*z;im.style.width=w*k+'px';im.style.height=h*k+'px';im.style.transform='translate('+ox+'px,'+oy+'px)'};
  const setZ=nz=>{const k0=b*z,cx=(V/2-ox)/k0,cy=(V/2-oy)/k0;z=Math.min(4,Math.max(1,nz));const k=b*z;ox=V/2-cx*k;oy=V/2-cy*k;ov.querySelector('#czoom').value=z;draw()};
  draw();
  let drag=null;
  vp.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,ox,oy};vp.setPointerCapture(e.pointerId)});
  vp.addEventListener('pointermove',e=>{if(!drag)return;ox=drag.ox+(e.clientX-drag.x);oy=drag.oy+(e.clientY-drag.y);draw()});
  const end=()=>{drag=null};vp.addEventListener('pointerup',end);vp.addEventListener('pointercancel',end);
  vp.addEventListener('wheel',e=>{e.preventDefault();setZ(z+(e.deltaY<0?.1:-.1))},{passive:false});
  ov.querySelector('#czoom').addEventListener('input',e=>setZ(+e.target.value));
  const close=()=>{URL.revokeObjectURL(url);ov.remove();document.removeEventListener('keydown',onKey)};
  const onKey=e=>{if(e.key==='Escape')close()};document.addEventListener('keydown',onKey);
  ov.addEventListener('pointerdown',e=>{if(e.target===ov)close()});
  ov.querySelector('#ccancel').onclick=close;
  ov.querySelector('#csave').onclick=()=>{
   const cv=document.createElement('canvas');cv.width=cv.height=240;const f=240/V,k=b*z,c=cv.getContext('2d');
   c.fillStyle='#fff';c.fillRect(0,0,240,240);c.drawImage(img,0,0,w,h,ox*f,oy*f,w*k*f,h*k*f);
   let p;try{p=cv.toDataURL('image/jpeg',.88)}catch(e){return toast('That image could not be read.')}
   close();done(p)};
  ov.querySelector('#csave').focus()};
 img.src=url}
/* ---------- student photo (teacher) ---------- */
function setPhoto(file){
 const sid=S.sid,st=stu(sid);if(!file||!st||S.user.role!=='Teacher')return;
 openCropper(file,p=>{const s=stu(sid);if(!s)return;s.photo=p;save();toast('Photo updated');render()})
}
/* ---------- my profile picture (all staff) ---------- */
function setAccPhoto(file,remove){
 const a=DB.accounts.find(x=>x.id===S.user.id);if(!a)return;
 const done=p=>{if(p)a.photo=p;else delete a.photo;S.user.photo=p||null;toast(p?'Profile picture updated':'Profile picture removed');render()};
 const store=p=>{if(CLOUD_ON)rpc('app_set_photo',{p_token:TOK,p_photo:p}).then(()=>done(p)).catch(e=>toast(cloudErr(e)));else{done(p);save()}};
 if(remove)return store(null);
 openCropper(file,store)}
/* ---------- record of files + export (teacher) ---------- */
S.sel=new Set();S.lrnText='';S.lrnMsg='';
function filesFor(st,sy,kinds){
 return (kinds||FILE_KINDS).map(k=>{
  const f=st.files.find(x=>x.sy===sy&&sameKind(x.name,k));let date=f?f.date:'';
  if(k==='Dental Record'&&sy===CUR_SY&&st.dental&&st.dental.date)date=st.dental.date;
  const missing=!date&&(f||(k==='Dental Record'&&sy===CUR_SY));
  return {name:k,date,status:date?'On file':missing?'Missing':'Not filed'};
 });
}
const pwWeak=(n,user,old)=>n.length<10?'New password needs at least 10 characters.':!/[A-Za-z]/.test(n)||!/[0-9]/.test(n)?'New password needs at least one letter and one number.':n.toLowerCase()===String(user).toLowerCase()?'New password cannot be your username.':n===old?'New password must be different from the current one.':'';
const advList=()=>DB.students.filter(s=>{const e=enrOf(s,S.sy);return e&&e.section===S.user.adv});
const exportList=()=>advList().filter(s=>!S.sel.size||S.sel.has(s.id));
const safeName=s=>String(s).replace(/[^A-Za-z0-9._-]+/g,'_').replace(/^_+|_+$/g,'');
function filesView(){
 const adv=secOf(S.user.adv),list=advList(),ex=exportList(),sy=S.sy;
 const FF=[['all','All'],['incomplete','Incomplete files'],...FILE_KINDS.map(k=>['m:'+k,'Missing '+k.replace('School Health Examination Card','exam card').replace(' Form','').toLowerCase()])];
 const ffk=S.ff||'all';
 const shown=list.filter(s=>{if(ffk==='all')return true;const fl=filesFor(s,sy);if(ffk==='incomplete')return fl.some(x=>!x.date);const k=ffk.slice(2);return !fl.find(x=>x.name===k).date});
 const stPill=s=>s==='On file'?pill(s,'good'):s==='Missing'?pill(s,'warn'):pill('Not filed','mute');
 const rows=shown.map(s=>{const fl=filesFor(s,sy),n=fl.filter(x=>x.date).length;
  return `<tr><td><input type="checkbox" data-act="sel" data-id="${s.id}" ${S.sel.has(s.id)?'checked':''} aria-label="Select ${esc(fullName(s))}"></td>
  <td><div class="who-cell">${av(s)}<a href="#" class="plain" data-act="open" data-id="${s.id}" data-tab="profile"><b>${esc(fullName(s))}</b></a></div></td><td class="mono">${s.lrn}</td>
  ${fl.map(x=>`<td>${stPill(x.status)}${x.date?`<div class="small muted mono">${x.date}</div>`:''}</td>`).join('')}
  <td class="mono">${n}/${fl.length}</td><td><button class="btn sm" data-act="exportone" data-id="${s.id}">Download alert card</button></td></tr>`}).join('');
 return `<div class="head"><div><div class="eyebrow">${esc(secLabel(adv))} · ${esc(trackLabel(adv))}</div><h2>Record of files</h2></div>
  <div class="field"><label for="sy">School year</label><select class="inp" id="sy" data-bind="sy">${SYS.map(y=>`<option ${sy===y?'selected':''}>${y}</option>`).join('')}</select></div></div>
 <section class="panel"><div class="head"><div><h3>Export</h3><div class="small muted">Pick learners in the table, or add them by LRN. With nothing picked, the whole advisory is exported.</div></div></div>
  <div class="filters"><div class="field" style="flex:2 1 280px"><label for="lrns">Add learners by LRN</label><input class="inp mono" id="lrns" data-bind="lrntext" placeholder="One or more 12-digit LRNs, e.g. 110001000001 110001000002" value="${esc(S.lrnText)}"></div>
   <div class="field" style="flex:0 0 auto;align-self:flex-end"><button class="btn" data-act="addlrn">Add</button></div></div>
  ${S.lrnMsg?`<div class="small" style="margin-top:8px;color:var(--muted)" role="status">${esc(S.lrnMsg)}</div>`:''}
  <div class="ro" style="margin:12px 0">${S.sel.size?`${ex.length} selected learner(s) will be exported.`:`All ${list.length} learner(s) in this advisory will be exported.`}${S.sel.size?' <button class="btn sm" data-act="selclear" style="margin-left:8px">Clear selection</button>':''}</div>
  <div class="trow"><button class="btn primary" data-act="exportpdf" ${ex.length?'':'disabled'}>Download record of files (PDF)</button><button class="btn" data-act="exportalert" ${ex.length?'':'disabled'}>Download health alert summary (PDF)</button></div></section>
 <div class="chips" role="group" aria-label="Filter learners by file status">${FF.map(([k,l])=>`<button type="button" class="chip${ffk===k?' on':''}" data-act="ffilt" data-k="${esc(k)}" aria-pressed="${ffk===k}">${esc(l)}</button>`).join('')}<span class="small muted" style="align-self:center">${shown.length} of ${list.length} learners</span></div>
 <section class="panel" style="padding:0"><div class="tw stickytw"><table class="wrapth"><thead><tr><th><input type="checkbox" data-act="selall" ${list.length&&S.sel.size===list.length?'checked':''} aria-label="Select all"></th><th>Learner</th><th>LRN</th>${FILE_KINDS.map(k=>`<th>${esc(k)}</th>`).join('')}<th>On file</th><th></th></tr></thead><tbody>
 ${rows||`<tr><td colspan="9" class="muted">${list.length?'No learners match this filter.':'No learners were in this advisory for '+sy+'.'}</td></tr>`}</tbody></table></div></section>`;
}
function browserSave(filename,data){
 const type=/\.pdf$/i.test(filename)?'application/pdf':/\.docx$/i.test(filename)?'application/vnd.openxmlformats-officedocument.wordprocessingml.document':'application/octet-stream';
 const blob=data instanceof Blob?data:new Blob([data],{type}),u=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=u;a.download=filename;a.style.display='none';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);
 toast('Downloaded '+filename);
}
async function saveFile(filename,data){
 let dl=null;try{dl=window.claude&&await claude.use('downloads')}catch(e){}
 if(!dl)return browserSave(filename,data);
 try{await dl.save({filename,data});toast('Ready to save '+filename)}
 catch(e){const c=e&&e.code;if(c==='declined')return;
  if(['unavailable','not_granted','capability_disabled','capability_removed'].includes(c))return browserSave(filename,data);
  toast('Could not save the file ('+(c||'error')+').')}
}
/* ---------- minimal PDF writer (no libraries) ---------- */
function pdfBuild(pages,W,H,images,pageImg){
 images=images||[];pageImg=pageImg||[];
 const enc=s=>{let o='';for(const ch of String(s)){const c=ch.charCodeAt(0);o+=c<256?ch:'?'}return o};
 const objs=[],add=s=>{objs.push(s);return objs.length};
 add('<< /Type /Catalog /Pages 2 0 R >>');
 add('<< /Type /Pages /Kids ['+pages.map((_,i)=>(5+2*i)+' 0 R').join(' ')+'] /Count '+pages.length+' >>');
 add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
 add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
 pages.forEach((c,i)=>{
  const xo=pageImg[i]!=null?` /XObject << /Im${pageImg[i]} ${5+2*pages.length+pageImg[i]} 0 R >>`:'';
  add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>${xo} >> /Contents ${6+2*i} 0 R >>`);
  const s=enc(c);add(`<< /Length ${s.length} >>\nstream\n${s}\nendstream`);
 });
 images.forEach(im=>add(`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.data.length} >>\nstream\n${im.data}\nendstream`));
 let out='%PDF-1.4\n',off=[];
 objs.forEach((o,i)=>{off.push(out.length);out+=`${i+1} 0 obj\n${o}\nendobj\n`});
 const x=out.length;
 out+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+off.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${objs.length+1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
 const u=new Uint8Array(out.length);for(let i=0;i<out.length;i++)u[i]=out.charCodeAt(i)&255;
 return new Blob([u],{type:'application/pdf'});
}
function exportPDF(){
 const adv=secOf(S.user.adv),ex=exportList(),sy=S.sy,W=842,H=595,M=40;
 const esc2=t=>String(t).replace(/[\\()]/g,'\\$&');
 const col=[22,84,128,112,112,112,112,50];
 const heads=[['#'],['LRN'],['Learner'],['School Health','Examination Card'],['Dental','Record'],['Immunization','Card'],['Purga','Consent Form'],['On file']];
 const X=[];col.reduce((a,w,i)=>(X[i]=a,a+w),M);
 const GREEN=[.114,.455,.267],AMBER=[.6,.34,0],GRAY=[.45,.5,.52],INK=[.06,.16,.18],TEAL=[.043,.498,.51];
 const pagesOps=[];let ops,y;
 const T=(x,yy,s,sz,bold,c)=>{ops.push(`BT /${bold?'F2':'F1'} ${sz} Tf ${(c||INK).join(' ')} rg ${x.toFixed(1)} ${(H-yy).toFixed(1)} Td (${esc2(enc0(s))}) Tj ET`)};
 const enc0=s=>String(s);
 const R=(x,yy,w,h,c)=>ops.push(`${c.join(' ')} rg ${x.toFixed(1)} ${(H-yy-h).toFixed(1)} ${w} ${h} re f`);
 const LN=(yy)=>ops.push(`0.8 0.85 0.86 RG 0.5 w ${M} ${(H-yy).toFixed(1)} m ${W-M} ${(H-yy).toFixed(1)} l S`);
 const header=()=>{R(M,y,W-2*M,34,TEAL);heads.forEach((h,i)=>h.forEach((ln,k)=>T(X[i]+5,y+(h.length>1?14:21)+k*11,ln,8.5,true,[1,1,1])));y+=34};
 const newPage=first=>{ops=[];pagesOps.push(ops);y=first?0:M;
  if(first){T(M,48,'Record of Files',20,true,INK);
   T(M,66,`${secLabel(adv)} (${trackLabel(adv)})  |  School year ${sy}  |  Adviser: ${S.user.name}`,9.5,false,GRAY);
   T(M,80,`Generated ${new Date().toISOString().slice(0,10)}  |  ${ex.length} learner${ex.length===1?'':'s'}  |  Confidential student health information`,9.5,false,GRAY);y=96}
  header()};
 newPage(true);
 const RH=30;
 ex.forEach((s,i)=>{
  if(y+RH>H-50)newPage(false);
  if(i%2)R(M,y,W-2*M,RH,[.95,.97,.97]);
  const fl=filesFor(s,sy),n=fl.filter(f=>f.date).length;
  T(X[0]+5,y+18,String(i+1),9,false,GRAY);T(X[1]+5,y+18,s.lrn,9,false,INK);
  T(X[2]+5,y+18,fullName(s).slice(0,28),9,true,INK);
  fl.forEach((f,k)=>{const c=f.status==='On file'?GREEN:f.status==='Missing'?AMBER:GRAY;
   T(X[3+k]+5,y+(f.date?13:18),f.status,9,f.status!=='Not filed',c);if(f.date)T(X[3+k]+5,y+24,f.date,8,false,GRAY)});
  T(X[7]+5,y+18,n+'/'+fl.length,9,false,INK);
  y+=RH;LN(y);
 });
 pagesOps.forEach((o,i)=>{ops=o;T(M,H-24,'EduHealthHub',8,true,GRAY);T(W-M-60,H-24,`Page ${i+1} of ${pagesOps.length}`,8,false,GRAY)});
 const blob=pdfBuild(pagesOps.map(o=>o.join('\n')),W,H);
 saveFile(`Record-of-Files_${safeName(secLabel(adv))}_${sy}.pdf`,blob);
}
/* ---------- emergency contact & health alert summary (PDF, teachers) ---------- */
function exportAlerts(list){
 const sy=S.sy,adv=secOf(S.user.adv),W=842,H=595,M=40;
 const clean=s=>String(s==null?'':s).replace(/[–—]/g,'-').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/…/g,'...').replace(/[\r\t\n]+/g,' ');
 const pe=s=>clean(s).replace(/[\\()]/g,'\\$&');
 const GRAY=[.45,.5,.52],INK=[.06,.16,.18],TEAL=[.043,.498,.51],RED=[.7,.15,.12];
 const col=[24,96,170,200,150,142],X=[];col.reduce((q,w,i)=>(X[i]=q,q+w),M);
 const pagesOps=[];let ops,y;
 const T=(x,yy,s,sz,bold,c)=>ops.push(`BT /${bold?'F2':'F1'} ${sz} Tf ${(c||INK).join(' ')} rg ${x.toFixed(1)} ${(H-yy).toFixed(1)} Td (${pe(s)}) Tj ET`);
 const R=(x,yy,w,h,c)=>ops.push(`${c.join(' ')} rg ${x.toFixed(1)} ${(H-yy-h).toFixed(1)} ${w} ${h} re f`);
 const cut=(s,w,sz,b)=>{s=clean(s);while(s.length>1&&pdfText(s,sz,b)>w-8)s=s.slice(0,-1);return s};
 const alertOf=s=>{const t=[s.conditions,s.allergies].map(x=>String(x||'')).join(' ; ');const f=[];if(/asthma/i.test(t))f.push('Asthma');if(/seizure|epilep/i.test(t))f.push('Seizure');return f};
 const head=()=>{R(M,y,W-2*M,26,TEAL);['#','LRN','Learner','Allergies','Health alerts','Parent / guardian contact'].forEach((h,i)=>T(X[i]+5,y+17,h,8.5,true,[1,1,1]));y+=26};
 const newPage=first=>{ops=[];pagesOps.push(ops);y=M;if(first){T(M,48,'Emergency Contact & Health Alert Summary',18,true,INK);T(M,66,`${secLabel(adv)} (${trackLabel(adv)})  |  School year ${sy}  |  Adviser: ${S.user.name}`,9.5,false,GRAY);T(M,80,`Generated ${new Date().toISOString().slice(0,10)}  |  ${list.length} learner${list.length===1?'':'s'}  |  Allergies, asthma/seizure alerts and contact numbers only. No clinical or dental records.`,9,false,GRAY);y=96}head()};
 newPage(true);
 list.forEach((s,i)=>{
  if(y+24>H-50)newPage(false);
  if(i%2)R(M,y,W-2*M,24,[.95,.97,.97]);
  const al=alertOf(s);
  T(X[0]+5,y+15,String(i+1),9,false,GRAY);T(X[1]+5,y+15,s.lrn,9);T(X[2]+5,y+15,cut(fullName(s),col[2],9,true),9,true);
  T(X[3]+5,y+15,cut(s.allergies&&s.allergies!=='None'?s.allergies:'None',col[3],9),9,false,s.allergies&&s.allergies!=='None'?RED:GRAY);
  T(X[4]+5,y+15,al.length?al.join(', '):'None',9,!!al.length,al.length?RED:GRAY);
  T(X[5]+5,y+15,cut((s.guardian?s.guardian+'  ':'')+(s.contact||''),col[5],9),9);
  y+=24;
 });
 pagesOps.forEach((o,i)=>{ops=o;T(M,H-24,'EduHealthHub  |  Confidential: for emergencies only',8,true,GRAY);T(W-M-60,H-24,`Page ${i+1} of ${pagesOps.length}`,8,false,GRAY)});
 saveFile(`Health-Alert-Summary_${safeName(secLabel(adv))}_${sy}.pdf`,pdfBuild(pagesOps.map(o=>o.join('\n')),W,H));
}
/* ---------- full health record (PDF) ---------- */
const HW=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
function pdfText(s,sz,bold){let w=0;for(const ch of String(s)){const c=ch.charCodeAt(0);w+=(c>=32&&c<=126?HW[c-32]:556)}return w*sz/1000*(bold?1.07:1)}
async function exportRecords(list){
 const sy=S.sy,adv=secOf(S.user.adv),W=595,H=842,M=40,CW=W-2*M;
 const GRAY=[.35,.42,.45],INK=[.06,.16,.18],TEAL=[.043,.498,.51],GREEN=[.114,.455,.267],AMBER=[.6,.34,0];
 const clean=s=>String(s==null?'':s).replace(/[–—]/g,'-').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/…/g,'...').replace(/[\r\t]+/g,' ');
 const pe=s=>clean(s).replace(/[\\()]/g,'\\$&');
 const images=[];
 for(const s of list){
  const m=s.photo&&/^data:image\/jpe?g;base64,(.+)$/.exec(s.photo);
  if(!m)continue;
  try{const dim=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res([i.naturalWidth,i.naturalHeight]);i.onerror=rej;i.src=s.photo});
   images.push({id:s.id,data:atob(m[1]),w:dim[0],h:dim[1]})}catch(e){}
 }
 const pagesOps=[];let ops,y,cur;
 const T=(x,yy,s,sz,bold,c)=>ops.push(`BT /${bold?'F2':'F1'} ${sz} Tf ${(c||INK).join(' ')} rg ${x.toFixed(1)} ${(H-yy).toFixed(1)} Td (${pe(s)}) Tj ET`);
 const R=(x,yy,w,h,c)=>ops.push(`${c.join(' ')} rg ${x.toFixed(1)} ${(H-yy-h).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re f`);
 const BOX=(x,yy,w,h)=>ops.push(`0.78 0.85 0.86 RG 0.5 w ${x.toFixed(1)} ${(H-yy-h).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re S`);
 const wrap=(s,w,sz,bold)=>{const out=[];clean(s).split('\n').forEach(par=>{
   let line='';par.split(' ').forEach(word=>{
    while(pdfText(word,sz,bold)>w&&word.length>1){let k=word.length-1;while(k>1&&pdfText(word.slice(0,k),sz,bold)>w)k--;if(line){out.push(line);line=''}out.push(word.slice(0,k));word=word.slice(k)}
    const t=line?line+' '+word:word;if(pdfText(t,sz,bold)<=w||!line)line=t;else{out.push(line);line=word}});
   out.push(line)});return out};
 const newPage=cont=>{ops=[];pagesOps.push(ops);y=M;
  if(cont){T(M,y+8,`${fullName(cur)}  |  LRN ${cur.lrn}  |  School year ${sy}  (continued)`,8.5,false,GRAY);y+=24}};
 const need=h=>{if(y+h>H-50)newPage(true)};
 const heading=t=>{need(60);y+=12;T(M,y+10,t.toUpperCase(),10,true,TEAL);y+=16;ops.push(`0.043 0.498 0.51 RG 0.8 w ${M} ${(H-y).toFixed(1)} m ${W-M} ${(H-y).toFixed(1)} l S`);y+=6};
 const note=t=>{need(16);T(M,y+10,t,9,false,GRAY);y+=18};
 /* a cell is a string or {t,b,c,sub,fill}; head may be null */
 const table=(widths,head,rows)=>{
  const sc=CW/widths.reduce((a,b)=>a+b,0),ws=widths.map(w=>w*sc),LH=11.5,PAD=4;
  const X=[];ws.reduce((a,w,i)=>(X[i]=a,a+w),M);
  const hdr=()=>{if(!head)return;R(M,y,CW,20,[.93,.96,.96]);head.forEach((h,i)=>T(X[i]+5,y+13.5,h,8.5,true,INK));BOX(M,y,CW,20);y+=20};
  need(head?50:30);hdr();
  rows.forEach(row=>{
   const cells=row.map((c,i)=>{c=typeof c==='object'?c:{t:c};return {c,L:wrap(c.t,ws[i]-10,9,c.b),S2:c.sub?wrap(c.sub,ws[i]-10,8,false):[]}});
   const h=Math.max(...cells.map(c=>c.L.length*LH+c.S2.length*10.5))+PAD*2;
   if(y+h>H-50){newPage(true);hdr()}
   cells.forEach((c,i)=>{if(c.c.fill)R(X[i],y,ws[i],h,[.93,.96,.96]);let ty=y+PAD+9;
    c.L.forEach(l=>{T(X[i]+5,ty,l,9,!!c.c.b,c.c.c||INK);ty+=LH});c.S2.forEach(l=>{T(X[i]+5,ty,l,8,false,GRAY);ty+=10.5});BOX(X[i],y,ws[i],h)});
   y+=h});
  y+=4};
 const lab=t=>({t,b:1,fill:1}),dash=v=>(v===0||v)&&String(v).trim()?String(v):'-';
 for(const s of list){
  cur=s;const en=enrOf(s,sy),sec=secOf(en.section),fl=filesFor(s,sy),d=s.dental,c=countChart(d);
  newPage(false);
  R(0,0,W,8,TEAL);y=34;
  T(M,y,'EDUHEALTHHUB',9,true,TEAL);y+=13;T(M,y,'Student Health Record',9,false,GRAY);y+=26;
  const img=images.find(x=>x.id===s.id),top=y;
  if(img){const sz=72,ix=W-M-sz;ops.push(`q ${sz} 0 0 ${sz} ${ix} ${(H-y+10-sz).toFixed(1)} cm /Im${images.indexOf(img)} Do Q`);BOX(ix,y-10,sz,sz);ops.imgIdx=images.indexOf(img)}
  wrap(fullName(s),CW-(img?90:0),20,true).forEach(l=>{T(M,y+6,l,20,true,INK);y+=24});
  T(M,y+6,`LRN ${s.lrn}`,10,false,GRAY);y+=14;
  T(M,y+6,`${secLabel(sec)} (${trackLabel(sec)})  |  School year ${sy}`,10,false,GRAY);y+=14;
  if(img)y=Math.max(y,top+72);
  heading('Profile');
  table([20,30,20,30],null,[[lab('Sex'),dash(s.sex),lab('Birthdate'),dash(s.birth)],[lab('Parent / guardian'),dash(s.guardian),lab('Contact'),dash(s.contact)],[lab('Blood type'),dash(s.blood),lab('Allergies'),dash(s.allergies)]]);
  table([20,80],null,[[lab('Known conditions'),dash(s.conditions)]]);
  heading('Record of files');
  table([50,25,25],['File','Status','Filed on'],fl.map(f=>[f.name,{t:f.status,b:f.status!=='Not filed',c:f.status==='On file'?GREEN:f.status==='Missing'?AMBER:GRAY},f.date||'-']));
  heading('School health examination');
  table([34,33,33],['Examination','Grade 11','Grade 12'],EXAM_FIELDS.map(f=>[{t:f[1],b:1},...[11,12].map(G=>{const v=(s.exam[G]||{})[f[0]]||'';const dc=f[2]==='code'&&v?decode(f,v).txt:'';return {t:v||'-',sub:dc}})]));
  heading('Other examinations');
  if(s.otherExams.length)table([20,80],['Date','Result'],s.otherExams.map(o=>[dash(o.date),dash(o.text)]));else note('None recorded.');
  heading('Dental service');
  table([30,70],null,[[lab('Date examined'),d.date||'Not yet examined'],[lab('Permanent teeth'),`Decayed ${c.p.d}   Missing ${c.p.m}   Filled ${c.p.f}   DMFT ${c.p.d+c.p.m+c.p.f}`],[lab('Temporary teeth'),`Decayed ${c.t.d}   Filled ${c.t.f}`]]);
  const teeth=ALLT.filter(n=>d.teeth[n]&&(d.teeth[n].s||d.teeth[n].a||d.teeth[n].n));
  if(teeth.length)table([9,24,22,22,23],['Tooth','Name','Status','Accomplished','Treatment need'],teeth.map(n=>{const t=d.teeth[n];return [String(n),toothName(n),statusLabel(t.s),t.a||'-',t.n||'-']}));else note('No tooth findings recorded.');
  if(d.treat.length){heading('Treatment record');table([18,12,45,25],['Date','Tooth','Operation','Dentist'],d.treat.map(t=>[dash(t.date),dash(t.tooth),dash(t.op),dash(t.dentist)]))}
 }
 pagesOps.forEach((o,i)=>{ops=o;T(M,H-26,'EduHealthHub  |  Confidential student health information',8,false,GRAY);T(W-M-60,H-26,`Page ${i+1} of ${pagesOps.length}`,8,false,GRAY)});
 const adv2=list.length===1?`Health-Record_${list[0].lrn}_${sy}.pdf`:`Health-Records_${safeName(secLabel(adv))}_${sy}.pdf`;
 saveFile(adv2,pdfBuild(pagesOps.map(o=>o.join('\n')),W,H,images,pagesOps.map(o=>o.imgIdx)));
}

/* ---------- render, events ---------- */
function skelShell(){
 const nav=PAGE==='Teacher'?4:PAGE==='Doctor'?5:4;
 const tiles=Array.from({length:4},()=>'<div class="tile"><div class="sk sk-t" style="width:60%"></div><div class="sk sk-n"></div><div class="sk sk-t" style="width:80%"></div></div>').join('');
 return `<div class="shell" aria-busy="true"><span class="sr" role="status">Loading your ${PAGE} page</span>
 <header class="topbar"><div class="sk sk-logo"></div><div class="spacer"></div><div class="sk sk-av"></div><div class="sk sk-t" style="width:110px"></div></header>
 <div class="layout"><nav class="nav" aria-hidden="true">${Array.from({length:nav},()=>'<div class="sk sk-nav"></div>').join('')}</nav>
 <main aria-hidden="true"><div class="sk sk-h"></div><section class="panel"><div class="sk sk-t" style="width:40%"></div><div class="sk sk-in"></div></section><div class="tiles">${tiles}</div>
 <div class="grid2"><section class="panel"><div class="sk sk-t" style="width:50%"></div>${'<div class="sk sk-row"></div>'.repeat(4)}</section><section class="panel"><div class="sk sk-t" style="width:50%"></div>${'<div class="sk sk-row"></div>'.repeat(4)}</section></div></main></div></div>`}
/* every password box gets a Show / Hide button */
function pwDecorate(){document.querySelectorAll('input[type=password]').forEach(i=>{if(i.parentNode.classList.contains('pwwrap'))return;const w=document.createElement('div');w.className='pwwrap';i.parentNode.insertBefore(w,i);w.appendChild(i);const b=document.createElement('button');b.type='button';b.className='btn sm';b.dataset.act='showpw';b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','Show password');b.textContent='Show';w.appendChild(b)})}
let _pgKey=null;
function render(){
 if(S.user&&(PAGE==='home'||PAGE!==S.user.role)){location.replace(ROLE_PAGE[S.user.role]);return}
 if(!S.user&&PAGE!=='home'){$('#root').innerHTML=skelShell();return}
 $('#root').innerHTML=S.user?shell():loginView();
 pwDecorate();
 appBackdrop();
 ntAfter();
 otpSync();
 landAfter(); if(window.seal3dInit)seal3dInit();
 if(!S.user)loginFX();
 if(typeof afterRender==='function')afterRender();
 pageIn() }
function pageIn(){const k=S.user?(S.view+'|'+S.tab+'|'+(S.sid||'')):'login|'+((S.login&&S.login.panel)||'');if(k===_pgKey)return;const first=_pgKey===null;_pgKey=k;if(first||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;const m=document.querySelector('.layout > main, .layout > section, .login');if(!m)return;m.classList.remove('pgin');void m.offsetWidth;m.classList.add('pgin');setTimeout(()=>m.classList.remove('pgin'),700)}
const goOpen=(id,tab)=>{logView(id);S.back=S.view;S.view='student';S.sid=id;S.tab=tab||'profile';S.tooth=null;S.undo=[];S.brush=null;render();window.scrollTo(0,0)};
const TSZ=[1,1.12,1.25];
function tszApply(){let i=0;try{i=+localStorage.getItem('ehh_tsz')||0}catch(e){}document.documentElement.style.zoom=TSZ[i]||1}
tszApply();
const ACT={
 fs:()=>{const d=document,e=d.documentElement;try{if(d.fullscreenElement)d.exitFullscreen();else if(e.requestFullscreen)e.requestFullscreen()}catch(x){}},
 tsz:()=>{let i=0;try{i=+localStorage.getItem('ehh_tsz')||0}catch(e){}i=(i+1)%TSZ.length;try{localStorage.setItem('ehh_tsz',i)}catch(e){}tszApply();toast(['Normal text size','Larger text','Largest text'][i])},
 clearf:()=>{S.f={q:'',grade:'',strand:'',section:''};render()},
 lpscroll:()=>{const l=document.getElementById('landing');if(l)l.scrollIntoView({behavior:'smooth',block:'start'})},lptop:()=>{window.scrollTo({top:0,behavior:'smooth'});const i=document.getElementById('lu');if(i)setTimeout(()=>i.focus({preventScroll:true}),400)},
 help:()=>helpOpen(),helpclose:()=>helpClose(),
 lpabout:()=>{S.login.panel='about';render();window.scrollTo(0,0)},lphelp:()=>{S.login.panel='help';render();window.scrollTo(0,0)},lphome:()=>{S.login.panel=null;render();window.scrollTo(0,0)},
 bell(){S.nt.open=!S.nt.open;ntPaint()},
 ntread(e){const id=+e.dataset.id;rpc('app_notif_read',{p_token:TOK,p_id:id}).then(ntLoad).catch(()=>{});const it=S.nt.items.find(x=>x.id===id);if(it){it.read=true;S.nt.unread=Math.max(0,S.nt.unread-1)}ntPaint()},
 ntall(){rpc('app_notif_read',{p_token:TOK}).then(ntLoad).catch(()=>{});S.nt.items.forEach(x=>x.read=true);S.nt.unread=0;ntPaint()},
 ntgo(){S.nt.open=false;ntPaint();const b=document.querySelector('[data-act="nav"][data-v="account"]');if(b)b.click()},
 nbx(){try{sessionStorage.setItem('ehh_nb','1')}catch(x){}const b=document.querySelector('.ntbanner');if(b)b.remove()},
 idlestay(){_lastAct=Date.now();idleHide()},
 errreload(){location.reload()},
 errback(){sessionStorage.clear();location.href="index.html"},
 fill:a=>{const d=DEMO.find(x=>x.id===a.dataset.id);$('#lu').value=d.username;$('#pw').value=d.pw;const acc=DB.accounts.find(x=>x.id===d.id);
  if(acc&&acc.pw!==pwHash(d.id,d.pw))toast('That account changed its password. Type the new one.');$('#pw').focus()},
 showpw:a=>{const i=a.parentNode.querySelector('input');if(!i)return;const on=i.type==='password';i.type=on?'text':'password';a.textContent=on?'Hide':'Show';a.setAttribute('aria-pressed',on);a.setAttribute('aria-label',(on?'Hide':'Show')+' password')},
 nav:a=>{S.view=a.dataset.v;render();window.scrollTo(0,0)},
 open:a=>goOpen(a.dataset.id,a.dataset.tab),
 back:()=>{S.view=S.back;render()},
 tab:a=>{S.tab=a.dataset.t;render()},
 logout:()=>{lockFree();if(CLOUD_ON)cloudLogout();ss.del('ehh_uid');ss.del('ehh_role');S.user=null;location.href='index.html'},
 seedcloud:()=>{seedCloud()},
 qty:a=>{const i=DB.stock.find(x=>x.id===a.dataset.id);i.qty=Math.max(0,i.qty+ +a.dataset.d);save();render()},
 delstock:a=>{DB.stock=DB.stock.filter(x=>x.id!==a.dataset.id);save();render();toast('Item removed')},
 addother:()=>{stu(S.sid).otherExams.push({date:today(),text:''});save();render()},
 delother:a=>{stu(S.sid).otherExams.splice(+a.dataset.i,1);save();render()},
 addtreat:()=>{stu(S.sid).dental.treat.push({date:today(),tooth:'',op:'',dentist:S.user.name});save();render()},
 deltreat:a=>{stu(S.sid).dental.treat.splice(+a.dataset.i,1);save();render()},
 tooth:a=>{const n=+a.dataset.n,edit=P[S.user.role].dental==='edit';S.tooth=n;
  if(edit&&S.dmode==='paint'&&S.brush&&S.brush.f)setTooth(n,S.brush.f,S.brush.v,true);refreshChart(true)},
 dmode:a=>{S.dmode=a.dataset.v;refreshChart()},
 dlayer:a=>{S.dlayer=a.dataset.v;refreshChart()},
 brush:a=>{const f=a.dataset.f,v=a.dataset.v;S.brush=(S.brush&&S.brush.f===f&&S.brush.v===v)?null:{f,v};refreshChart()},
 undo:()=>{const d=stu(S.sid).dental;if(!(S.undo||[]).length)return;d.teeth=JSON.parse(S.undo.pop());save();refreshChart();toast('Undone')},
 marksound:()=>{const d=stu(S.sid).dental;pushUndo(d);let n=0;TEETH.pu.concat(TEETH.pl).forEach(k=>{if(!d.teeth[k]||!d.teeth[k].s){d.teeth[k]=Object.assign({s:'✓',a:'',n:''},d.teeth[k]||{},{s:'✓'});n++}});if(!d.date)d.date=today();save();refreshChart();toast(n+' teeth marked sound')},
 marksound1:()=>{if(S.tooth!=null){setTooth(S.tooth,'s','✓');refreshChart()}},
 cleartooth:()=>{if(S.tooth==null)return;const d=stu(S.sid).dental;pushUndo(d);delete d.teeth[S.tooth];save();refreshChart()},
 tnav:a=>{const i=ALLT.indexOf(S.tooth);S.tooth=ALLT[(Math.max(0,i)+ +a.dataset.d+ALLT.length)%ALLT.length];refreshChart(true)},
 fillvisit:a=>{const d=stu(S.sid).dental,c=countChart(d),k=a.dataset.k,v=d.visits[k][+a.dataset.i];
  v.date=v.date||today();v.d=String(c[k].d);v.f=String(c[k].f);if(k==='p')v.m=String(c.p.m);save();render();toast('Counts copied from the chart')},
 transfer:()=>doTransfer(),
 pickphoto:()=>{const i=$('#photo-in');if(i)i.click()},
 signupopen:()=>{Object.assign(S.login,{signup:true,done:false,err:'',pending:null});render();const i=$('#su-name');if(i)i.focus()},
 signupback:()=>{Object.assign(S.login,{signup:false,done:false,err:''});render()},
 resendcode:()=>mailCode(),
 enrcopy:()=>{const E=S.login.enroll;if(E&&E.codes&&navigator.clipboard)navigator.clipboard.writeText(E.codes.join('\n')).then(()=>toast('Codes copied'),()=>toast('Could not copy. Select the codes and copy them.'))},
 enrdl:()=>{const E=S.login.enroll;if(E&&E.codes)browserSave('EduHealthHub-recovery-codes.txt',new Blob(['EduHealthHub recovery codes for '+E.username+'\nEach code works once.\n\n'+E.codes.join('\n')+'\n'],{type:'text/plain'}))},
 enrdone:()=>{const E=S.login.enroll;if(!E)return;const c=$('#en-ok');if(!c||!c.checked){E.err='Tick the box to confirm you saved the codes.';render();return}twofaFinish(E.token,E.acct,E.role)},
 tfopen:()=>{S.tf={open:true};render();const i=$('#tf-c');if(i)i.focus()},
 tfclose:()=>{S.tf=null;render()},
 tfcopy:()=>{const t=S.tf;if(t&&t.codes&&navigator.clipboard)navigator.clipboard.writeText(t.codes.join('\n')).then(()=>toast('Codes copied'),()=>toast('Could not copy.'))},
 tfdl:()=>{const t=S.tf;if(t&&t.codes)browserSave('EduHealthHub-recovery-codes.txt',new Blob(['EduHealthHub recovery codes for '+S.user.name+'\nEach code works once.\n\n'+t.codes.join('\n')+'\n'],{type:'text/plain'}))},
 codeback:()=>{if(S.login.enroll||S.login.totp)lockFree();S.login.totp=null;S.login.enroll=null;S.login.pending=null;S.login.err='';S.login.info='';render()},
 gmcancel:()=>{S.gm=null;render()},
 gmunlinkask:()=>{S.gm={unlink:true};render()},
 pickaccphoto:()=>{const i=$('#acc-photo');if(i)i.click()},
 rmaccphoto:()=>setAccPhoto(null,true),
 rmphoto:()=>{const st=stu(S.sid);if(!st||!st.photo)return;delete st.photo;save();toast('Photo removed');render()},
 grp:a=>{const id=a.dataset.id;S.open.has(id)?S.open.delete(id):S.open.add(id);render()},
 grpall:()=>{S.open=S.open.size?new Set():new Set(SECT_UI.map(x=>x.id));render()},
 sel:a=>{const id=a.dataset.id;S.sel.has(id)?S.sel.delete(id):S.sel.add(id);render()},
 selall:()=>{const l=advList();S.sel=S.sel.size===l.length?new Set():new Set(l.map(x=>x.id));render()},
 selclear:()=>{S.sel=new Set();render()},
 addlrn:()=>{const toks=S.lrnText.split(/[\s,;]+/).filter(Boolean),l=advList(),bad=[];let n=0;
  toks.forEach(t=>{const st=l.find(x=>x.lrn===t);if(st){S.sel.add(st.id);n++}else bad.push(t)});
  S.lrnMsg=!toks.length?'Type at least one LRN.':`${n} added.${bad.length?' Not found in your advisory for '+S.sy+': '+bad.join(', ')+'.':''}`;if(!bad.length)S.lrnText='';render()},
 exportpdf:()=>exportPDF(),
 exportfull:()=>exportAlerts(exportList()),
 exportalert:()=>exportAlerts(exportList()),
 ffilt:a=>{S.ff=a.dataset.k;render()},
 legal:a=>legalOpen(a.dataset.k),
 exportone:a=>exportAlerts([stu(a.dataset.id)])
};
Object.assign(ACT,HOME_ACT,DOC_ACT,CHAT_ACT);
Object.assign(ACT,PLAN_ACT);
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(a&&ACT[a.dataset.act])ACT[a.dataset.act](a)});
/* ---------- click a profile picture to see it enlarged ---------- */
const isPhoto=src=>/^data:image\/(jpeg|jpg|png|webp)/.test(src||'');
function zoomPhoto(src,name){
 const old=document.getElementById('zoomov');if(old)old.remove();
 const prev=document.activeElement;
 const ov=document.createElement('div');ov.id='zoomov';ov.className='zoomov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label',name||'Photo');
 const img=document.createElement('img');img.src=src;img.alt=name||'Photo';
 const x=document.createElement('button');x.type='button';x.className='zoomx';x.setAttribute('aria-label','Close photo');x.textContent='×';
 ov.append(img,x);document.body.appendChild(ov);x.focus();
 const close=()=>{ov.remove();document.removeEventListener('keydown',onKey);if(prev&&prev.focus)try{prev.focus()}catch(_){}};
 const onKey=ev=>{if(ev.key==='Escape')close()};document.addEventListener('keydown',onKey);
 ov.addEventListener('click',ev=>{if(ev.target!==img)close()});
}
document.addEventListener('click',e=>{
 const im=e.target.closest&&e.target.closest('img.av,img.role-ic,img.cav,img.mav');
 if(!im||im.closest('[data-act]')||!isPhoto(im.getAttribute('src')))return;
 zoomPhoto(im.getAttribute('src'),im.getAttribute('alt'));
});
const KEYS={s:'✓',x:'X',f:'F',o:'O',r:'RF',h:'HS'};
document.addEventListener('keydown',e=>{if(e.key==='/'&&!/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName||''))&&!e.ctrlKey&&!e.metaKey){const q=document.getElementById('q');if(q){e.preventDefault();q.focus()}}
 const g=e.target.classList&&e.target.classList.contains('og')?e.target:null;if(!g)return;
 const n=+g.dataset.n,edit=P[S.user.role].dental==='edit',k=e.key;
 if(k==='Enter'||k===' '){e.preventDefault();ACT.tooth(g);return}
 if(k==='ArrowRight'||k==='ArrowLeft'){e.preventDefault();const l=ORDER.find(a=>a.includes(n)),i=l.indexOf(n),m=l[(i+(k==='ArrowRight'?1:-1)+l.length)%l.length];S.tooth=m;refreshChart(true);return}
 if(k==='ArrowUp'||k==='ArrowDown'){e.preventDefault();const pairs={0:1,1:0,2:3,3:2},li=ORDER.findIndex(a=>a.includes(n)),l=ORDER[pairs[li]],i=ORDER[li].indexOf(n);S.tooth=l[Math.min(l.length-1,Math.round(i*(l.length-1)/(ORDER[li].length-1)))];refreshChart(true);return}
 if(!edit)return;
 if(k==='Delete'||k==='Backspace'){e.preventDefault();S.tooth=n;ACT.cleartooth();refreshChart(true);return}
 const v=KEYS[k.toLowerCase()];if(v&&!e.ctrlKey&&!e.metaKey){e.preventDefault();S.tooth=n;setTooth(n,'s',v);refreshChart(true)}
});
/* tooltip */
const tip=document.createElement('div');tip.id='tip';tip.hidden=true;document.body.appendChild(tip);
document.addEventListener('mouseover',e=>{const g=e.target.closest&&e.target.closest('.og');if(!g||!S.sid){tip.hidden=true;return}
 const n=+g.dataset.n,t=(stu(S.sid).dental.teeth[n])||{};tip.innerHTML=`<b>${n}</b> · ${toothName(n)}<br>${esc(statusLabel(t.s))}${t.n?' · needs '+esc(t.n.toLowerCase()):''}`;tip.hidden=false});
document.addEventListener('mousemove',e=>{if(!tip.hidden){tip.style.left=Math.min(innerWidth-250,e.clientX+14)+'px';tip.style.top=(e.clientY+16)+'px'}});
document.addEventListener('mouseout',e=>{if(!e.relatedTarget||!e.relatedTarget.closest||!e.relatedTarget.closest('.og'))tip.hidden=true});
function onBind(e){
 const el=e.target.closest('[data-bind]'); if(!el)return; const b=el.dataset.bind, ch=e.type==='change', v=el.value;
 const st=S.sid?stu(S.sid):null;
 if(b==='hq'){if(!ch)homeSearch(el);return}
 if(b==='acq'){if(ch)return;S.ac.q=v;const pos=el.selectionStart;render();const i=$('[data-bind=acq]');if(i){i.focus();i.setSelectionRange(pos,pos)}return}
 if(b==='docup'){if(ch)docUpload(el);return}
 if(b==='cq'){if(!ch){S.msg.q=el.value;chatResults()}return}
 if(b==='filter'){S.f[el.dataset.f]=v; if(ch||el.dataset.f==='q'){const pos=el.selectionStart;render();if(el.dataset.f==='q'){const q=$('#q');q.focus();q.setSelectionRange(pos,pos)}}return}
 if(b==='loginadv'){S.login.adv=v;return}
 if(b==='sy'){S.sy=v;S.sel=new Set();S.lrnMsg='';render();return}
 if(b==='lrntext'){S.lrnText=v;return}
 if(b==='photo'){if(ch){const f=el.files&&el.files[0];el.value='';setPhoto(f)}return}
 if(b==='accphoto'){if(ch){const f=el.files&&el.files[0];el.value='';setAccPhoto(f)}return}
 if(b==='trlrn'){S.tr=S.tr||{};S.tr.lrn=v.replace(/\D/g,'');const p=$('#trprev');if(p)p.innerHTML=trPreview();return}
 if(b==='trdest'){S.tr=S.tr||{};S.tr.dest=v;return}
 if(b==='stock'){if(!ch)return;const i=DB.stock.find(x=>x.id===el.dataset.id),f=el.dataset.f;i[f]=(f==='qty'||f==='min')?Math.max(0,parseInt(v)||0):v;save();render();return}
 if(b==='exam'){const G=+el.dataset.g,f=el.dataset.f;const rec=(st.exam[G]=st.exam[G]||{});rec[f]=v;
  if(el.dataset.code){const fd=EXAM_FIELDS.find(x=>x[0]===f),dc=decode(fd,v);$('#dec-'+G+'-'+f).textContent=dc.txt;el.classList.toggle('bad',dc.bad)}
  if(f==='date'&&v&&!rec.by){rec.by=S.user.name;const bi=$(`[data-g="${G}"][data-f="by"]`);if(bi)bi.value=rec.by}
  save();return}
 if(b==='prof'){const f=el.dataset.f;if(f==='section'){enrOf(st,CUR_SY).section=v;save();if(ch)render();return}st[f]=v;save();return}
 if(b==='other'){st.otherExams[+el.dataset.i][el.dataset.f]=v;save();return}
 if(b==='ddate'){st.dental.date=v;save();return}
 if(b==='treat'){st.dental.treat[+el.dataset.i][el.dataset.f]=v;save();return}
 if(b==='tooth'){if(S.tooth==null)return;setTooth(S.tooth,el.dataset.f,v);refreshChart();return}
 if(b==='visit'){const k=el.dataset.k,i=+el.dataset.i,d=st.dental;d.visits[k][i][el.dataset.f]=v;
  ['tt','ts'].forEach(m=>{const c=$(`#${m}-${k}-${i}`);if(c)c.textContent=visitTotal(d,k,i,m)});save();return}
}
document.addEventListener('input',onBind);document.addEventListener('change',onBind);
document.addEventListener('change',e=>{if(e.target.id==='su-role'){const f=$('#su-advf');if(f)f.hidden=e.target.value!=='Teacher'}
 if(e.target.id==='su-adv'){const t=$('#su-adv2');if(t){t.hidden=e.target.value!=='__other';if(!t.hidden)t.focus()}}});
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(S.user&&homeSubmit(e))return;
 if(S.user&&planSubmit(e))return;
 if(e.target.id==='loginform'){
  const held=lockOther();if(held){S.login.err=lockMsg(held);render();return}
  if(CLOUD_ON){cloudLogin($('#lu').value.trim(),$('#pw').value);return}
  const typed=$('#lu').value.trim(),id=typed.toLowerCase(),pw=$('#pw').value,L=S.login,f=S.fails[id]||{n:0,t:0};
  if(f.n>=5&&Date.now()-f.t<300000){L.err='Too many attempts. Wait 5 minutes and try again.';render();return}
  const acc=DB.accounts.find(x=>x.username===typed||x.email===typed);   /* username and password are both case-sensitive */
  if(!acc||acc.active===false||acc.pw!==pwHash(acc.id,pw)){S.fails[id]={n:f.n+1,t:Date.now()};L.err='Username or password is incorrect.';render();$('#lu').value=typed;return}
  delete S.fails[id];L.err='';
  lockWrite(acc);ss.set('ehh_uid',acc.id);ss.set('ehh_role',acc.role);location.href=ROLE_PAGE[acc.role];return}
 if(e.target.id==='signupform'){const L=S.login,v=id=>($('#'+id)||{}).value||'';
  const name=v('su-name').trim(),role=v('su-role'),adv=v('su-adv')==='__other'?v('su-adv2').trim():v('su-adv'),email=v('su-email').trim(),user=v('su-user'),pw=v('su-pw');
  const bad=name.length<2?'Enter your full name.':role==='Teacher'&&adv.length<2?'Write your advisory section.':user.length<3||user!==user.trim()?'Username needs 3 or more characters, with no space at the start or end.':!/^\S+@\S+\.\S+$/.test(email)?'Enter a valid email address.':pwWeak(pw,user,'')||(pw!==v('su-pw2')?'The passwords do not match.':'');
  const showErr=m=>{L.err=m;const e=$('#su-err');if(e)e.innerHTML=m?`<div class="pill bad" style="white-space:normal">${esc(m)}</div>`:'';const b=$('#signupform button[type=submit]');if(b){b.disabled=false;b.textContent='Send request'}};
  if(bad){showErr(bad);return}
  const fin=()=>{L.done=true;L.err='';render()},fail=x=>showErr(cloudErr(x));
  if(CLOUD_ON){const b=$('#signupform button[type=submit]');if(b){b.disabled=true;b.textContent='Sending...'}
   rpc('app_signup',{p_name:name,p_role:role,p_email:email,p_username:user,p_pw:pw,p_adv:role==='Teacher'?adv:null}).then(fin).catch(fail);return}
  if(DB.accounts.some(x=>normU(x.username)===normU(user)||normU(x.email)===normU(email))||(DB.signups||[]).some(x=>normU(x.username)===normU(user)||normU(x.email)===normU(email)))return fail({code:'DUPLICATE'});
  (DB.signups=DB.signups||[]).push({id:Date.now(),name,role,email,username:user,pw,adv:role==='Teacher'?adv:null,at:new Date().toISOString()});save();fin();return}
 if(e.target.id==='codeform'){verifyLoginCode();return}
 if(e.target.id==='totpform'){totpLogin();return}
 if(e.target.id==='enrollform'){twofaVerify();return}
 if(e.target.id==='tf-new'){const c=$('#tf-c').value;rpc('app_totp_new_codes',{p_token:TOK,p_code:c}).then(r=>{if(r.error){S.tf={open:true,err:cloudErr({code:r.error})}}else S.tf={codes:r.codes};render()}).catch(x=>{S.tf={open:true,err:cloudErr(x)};render()});return}
 if(e.target.id==='mustform'){const L=S.login,m=L.must,n=$('#mu-n').value,r=$('#mu-r').value;if(!m)return;
  const weak=pwWeak(n,'',m.old);if(weak){L.err=weak;render();return}if(n!==r){L.err='The new passwords do not match.';render();return}
  rpc('app_change_password',{p_token:m.token,p_old:m.old,p_new:n}).then(()=>{L.must=null;if(m.acct&&m.acct.need2fa)return twofaStart(m.token,m.acct,m.role);if(m.acct)lockWrite(m.acct);TOK=m.token;ss.set('ehh_tok',TOK);ss.set('ehh_role',m.role);location.href=ROLE_PAGE[m.role]}).catch(x=>{L.err=cloudErr(x);render()});return}
 if(e.target.id==='gm-unlink'){const pw=$('#gm-pw').value;rpc('app_unlink_gmail',{p_token:TOK,p_password:pw}).then(r=>{Object.assign(DB.accounts[0],r);S.gm=null;toast('Gmail unlinked');render()}).catch(x=>{S.gm=Object.assign(S.gm||{},{err:cloudErr(x)});render()});return}
 if(e.target.id==='acctform'){
  const a=DB.accounts.find(x=>x.id===S.user.id),u=$('#ac-u').value.trim(),m=$('#ac-e').value.trim();
  if(u.length<3)return accMsg('ac-msg','Username needs 3 or more characters.');
  if(!/^\S+@\S+\.\S+$/.test(m))return accMsg('ac-msg','Enter a valid email address.');
  if(DB.accounts.some(x=>x.id!==a.id&&(normU(x.username)===normU(u)||normU(x.email)===normU(m))))return accMsg('ac-msg','Another account already uses that username or email.');
  if(CLOUD_ON){rpc('app_update_account',{p_token:TOK,p_username:u,p_email:m}).then(r=>{Object.assign(a,r);accMsg('ac-msg','Saved. Use these to log in next time.',true)}).catch(x=>accMsg('ac-msg',x.code==='DUPLICATE'?'Another account already uses that username or email.':cloudErr(x)));return}
  a.username=u;a.email=m;save();accMsg('ac-msg','Saved. Use these to log in next time.',true);return}
 if(e.target.id==='pwform'){
  const a=DB.accounts.find(x=>x.id===S.user.id),c=$('#pw-c').value,n=$('#pw-n').value,r=$('#pw-r').value;
  const weak=pwWeak(n,a.username,c);if(weak)return accMsg('pw-msg',weak);
  if(n!==r)return accMsg('pw-msg','The new passwords do not match.');
  if(CLOUD_ON){const f=e.target;rpc('app_change_password',{p_token:TOK,p_old:c,p_new:n}).then(()=>{f.reset();accMsg('pw-msg','Password changed.',true)}).catch(x=>accMsg('pw-msg',x.code==='BAD_PASSWORD'?'Current password is incorrect.':cloudErr(x)));return}
  if(a.pw!==pwHash(a.id,c))return accMsg('pw-msg','Current password is incorrect.');
  a.pw=pwHash(a.id,n);save();e.target.reset();accMsg('pw-msg','Password changed.',true);return}
 if(e.target.id==='addstock'){
  const n=$('#ns-name').value.trim();if(!n)return;
  DB.stock.push({id:'I'+Date.now(),name:n,cat:$('#ns-cat').value.trim()||'General',unit:$('#ns-unit').value.trim()||'pcs',qty:parseInt($('#ns-qty').value)||0,min:5,exp:''});
  save();render();toast('Supply added')}
});
function localRestore(){
 const acc=DB.accounts.find(x=>x.id===ss.get('ehh_uid'));
 if(!acc)return false;
 S.user={id:acc.id,role:acc.role,name:acc.name,adv:acc.adv||null,photo:acc.photo||null};
 S.view=NAV[acc.role][0][0];S.back=S.view;return true}
function boot(){
 const role=ss.get('ehh_role');
 if(PAGE==='home'){ if(role&&ROLE_PAGE[role]&&(ss.get('ehh_tok')||ss.get('ehh_uid'))){location.replace(ROLE_PAGE[role]);return} render();return}
 render();
 const bad=()=>{ss.del('ehh_tok');ss.del('ehh_uid');ss.del('ehh_role');location.replace('index.html?role='+PAGE)};
 if(CLOUD_ON){cloudRestore().then(r=>{if(r==='ok'&&S.user)return;if(r==='none'||r==='expired'||(r&&(r.code==='PASSWORD_CHANGE_REQUIRED'||r.code==='TWOFA_SETUP_REQUIRED')))return bad();
  const m=cloudErr(r),c=(r&&r.code)||'error';
  $('#root').innerHTML='<div class="login"><div style="display:grid;gap:12px;max-width:420px"><h2>Could not open this page</h2><div class="pill bad" style="white-space:normal">'+esc(m)+' ('+esc(c)+')</div><div class="small muted">Your login is still active. Check the connection and try again.</div><div><button class="btn primary" data-act="errreload">Try again</button> <button class="btn" data-act="errback">Back to login</button></div></div></div>'})}
 else{if(localRestore())render();else bad()}
}
/* A session ends when the browser or tab is closed, after 8 hours, after 20 minutes without activity (with a 60-second warning), or when the person logs out. */
if(!S.user&&PAGE==='home'){try{if(sessionStorage.getItem('ehh_idle')){sessionStorage.removeItem('ehh_idle');S.login.err='You were logged out after 20 minutes of inactivity. Please log in again.'}}catch(e){}}
/* ---------- login page effects: parallax, rotating tagline, caps-lock hint ---------- */
let _tagT=null,_fxBound=false;
const TAGS=['Healthy Students. Brighter Futures.','Health records, one trusted place.','From the clinic to the classroom.','Care that follows every learner.'];
function appBackdrop(){
 let el=$('#appbg');
 if(!S.user){if(el)el.remove();return}
 if(!el){el=document.createElement('div');el.id='appbg';el.className='bg appbg';el.setAttribute('aria-hidden','true');
  el.innerHTML='<i class="blob b1"></i><i class="blob b2"></i><i class="blob b3"></i>'+[1,2,3,4,5,6,7].map(n=>'<i class="fx x'+n+'"></i>').join('');document.body.prepend(el)}
 el.dataset.role=S.user.role}
function loginFX(){
 clearInterval(_tagT);
 const t=$('#tagtxt');
 if(t&&!matchMedia('(prefers-reduced-motion: reduce)').matches){let i=0;_tagT=setInterval(()=>{if(!document.body.contains(t)){clearInterval(_tagT);return}i=(i+1)%TAGS.length;t.classList.add('out');setTimeout(()=>{t.textContent=TAGS[i];t.classList.remove('out')},350)},3800)}
 const pw=$('#pw'),caps=$('#caps');
 if(pw&&caps){const chk=e=>{caps.hidden=!(e.getModifierState&&e.getModifierState('CapsLock'))};pw.addEventListener('keyup',chk);pw.addEventListener('keydown',chk);pw.addEventListener('blur',()=>caps.hidden=true)}
 if(!_fxBound){_fxBound=true;
  if(matchMedia('(hover: hover) and (pointer: fine)').matches)addEventListener('pointermove',e=>{const mx=((e.clientX/innerWidth)-.5).toFixed(3),my=((e.clientY/innerHeight)-.5).toFixed(3);['.stage','#appbg'].forEach(q=>{const st=$(q);if(st){st.style.setProperty('--mx',mx);st.style.setProperty('--my',my)}})},{passive:true})}
}
boot();

/* keep the text-editor selection when a toolbar button is pressed (replaces an inline onmousedown, which the CSP blocks) */
document.addEventListener("mousedown",e=>{if(e.target.closest&&e.target.closest("[data-nofocus]"))e.preventDefault()});

/* ---------- notifications (bell in the top bar, plus a banner for accounts without a linked Google account) ---------- */
S.nt={items:[],unread:0,open:false};let _ntT=null;
async function ntLoad(){if(!CLOUD_ON||!S.user||!TOK)return;try{const r=await rpc('app_notifs',{p_token:TOK});S.nt.items=r.items||[];S.nt.unread=r.unread||0;S.nt.linked=!!r.linked;S.nt.loaded=true;const fresh=ntFresh();ntPaint();ntBanner();if(fresh)ntRing()}catch(e){}}
/* ---- bell: rings (sound + shake) when something new arrives ---- */
let _ntAudio=null;
function ntUnlockAudio(){try{if(!_ntAudio){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;_ntAudio=new C()}if(_ntAudio.state==='suspended')_ntAudio.resume()}catch(e){}}
['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,ntUnlockAudio,{passive:true}));
function ntChime(){
 try{ntUnlockAudio();const a=_ntAudio;if(!a||a.state!=='running')return;const t0=a.currentTime;
  [[880,0],[1175,.16],[880,.42],[1175,.58]].forEach(([f,d])=>{const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=f;o.connect(g);g.connect(a.destination);
   g.gain.setValueAtTime(0.0001,t0+d);g.gain.exponentialRampToValueAtTime(0.18,t0+d+.02);g.gain.exponentialRampToValueAtTime(0.0001,t0+d+.22);o.start(t0+d);o.stop(t0+d+.25)})}catch(e){}}
function ntFresh(){
 const seen=S.nt.seen||(S.nt.seen=new Set());let fresh=false;
 (S.nt.items||[]).forEach(n=>{if(!n.read&&n.kind!=='link_google'&&!seen.has(n.id)){fresh=true}seen.add(n.id)});
 return fresh}
function ntRing(){
 S.nt.ringing=true;ntChime();ntPaint();
 clearTimeout(S.nt.ringT);S.nt.ringT=setTimeout(()=>{S.nt.ringing=false;ntPaint()},2600)}
function ntPaint(){plBadge();const w=document.getElementById('bellwrap');if(!w)return;
 const it=S.nt.items,when=t=>{try{return new Date(t).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}catch(e){return ''}};
 const list=it.length?it.map(n=>`<div class="ntitem${n.read?'':' unread'}"><b>${esc(n.title)}</b><div class="small">${esc(n.body)}</div><div class="small muted">${esc(when(n.at))}</div><div class="trow">${n.kind==='link_google'&&!n.read?'<button type="button" class="btn sm primary" data-act="ntgo">Connect now</button>':''}${(n.kind==='announce'||n.kind==='schedule')?`<button type="button" class="btn sm primary" data-act="ntview" data-id="${n.id}" data-v="${n.kind==='announce'?'ann':'sched'}">View</button>`:''}${n.read?'':`<button type="button" class="btn sm" data-act="ntread" data-id="${n.id}">Mark as read</button>`}</div></div>`).join(''):'<div class="small muted" style="padding:12px">No notifications.</div>';
 w.innerHTML=`<button type="button" class="btn sm bellbtn iconbtn${S.nt.ringing?' ring':''}" data-act="bell" aria-label="Notifications${S.nt.unread?', '+S.nt.unread+' unread':''}" aria-expanded="${S.nt.open}"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>${S.nt.unread?`<span class="badge">${S.nt.unread}</span>`:''}</button>${S.nt.open?`<div class="ntpanel" role="dialog" aria-label="Notifications"><div class="nthead"><b>Notifications</b>${S.nt.unread?'<button type="button" class="btn sm" data-act="ntall">Mark all read</button>':''}</div>${list}</div>`:''}`}
function ntAfter(){
 if(!CLOUD_ON||!S.user)return;
 ntPaint();
 if(!_ntT){ntLoad();_ntT=setInterval(ntLoad,30000)}
 ntBanner()}
function ntBanner(){
 if(!CLOUD_ON||!S.user||!S.nt.loaded||S.nt.linked)return;
 let off=false;try{off=!!sessionStorage.getItem('ehh_nb')}catch(e){}
 const bar=document.querySelector('.topbar');
 if(bar&&!off&&!document.querySelector('.ntbanner'))bar.insertAdjacentHTML('afterend','<div class="ntbanner" role="status"><span><b>Connect your DepEd Google account.</b> Linking it protects your login with a one-time code.</span><span class="trow"><button type="button" class="btn sm primary" data-act="ntgo">Connect now</button><button type="button" class="btn sm" data-act="nbx" aria-label="Dismiss">Later</button></span></div>')}
document.addEventListener('click',e=>{if(S.nt&&S.nt.open&&e.target.isConnected&&!e.target.closest('#bellwrap')){S.nt.open=false;ntPaint()}});
/* ---------- idle logout: 20 minutes, warning for the last 60 seconds ---------- */
const IDLE_MS=20*60000,IDLE_WARN=60000;let _lastAct=Date.now(),_warn=false;
const idleTouch=()=>{if(!_warn)_lastAct=Date.now()};
['mousemove','mousedown','keydown','touchstart','scroll','wheel'].forEach(ev=>document.addEventListener(ev,idleTouch,{passive:true,capture:true}));
function idleHide(){_warn=false;const o=document.getElementById('idlewarn');if(o)o.remove()}
function idleShow(sec){let o=document.getElementById('idlewarn');
 if(!o){_warn=true;o=document.createElement('div');o.id='idlewarn';o.className='idleov';o.setAttribute('role','alertdialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Inactivity warning');
  o.innerHTML='<div class="idlebox"><h3>Still there?</h3><p>For your security you will be logged out in <b id="idlesec"></b> seconds because there has been no activity.</p><div class="trow"><button type="button" class="btn primary" data-act="idlestay">Stay logged in</button><button type="button" class="btn" data-act="logout">Log out now</button></div></div>';document.body.appendChild(o);const b=o.querySelector('button');if(b)b.focus()}
 const s=document.getElementById('idlesec');if(s)s.textContent=sec}
function idleCheck(){if(!S.user){idleHide();return}
 const idle=Date.now()-_lastAct;
 if(idle>=IDLE_MS){idleHide();try{sessionStorage.setItem('ehh_idle','1')}catch(e){}const role=S.user.role;lockFree();if(CLOUD_ON)cloudLogout();ss.del('ehh_uid');ss.del('ehh_role');S.user=null;location.href='index.html?role='+encodeURIComponent(role);return}
 if(idle>=IDLE_MS-IDLE_WARN)idleShow(Math.max(1,Math.ceil((IDLE_MS-idle)/1000)))}
setInterval(idleCheck,1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden){idleCheck();if(typeof ntLoad==='function')ntLoad()}});

/* ---------- emailed login code: six boxes over one real input (so typing, paste and one-time-code autofill all work) ---------- */
function otpSync(){const i=document.getElementById('lc');if(!i)return;const v=i.value.replace(/\D/g,'').slice(0,6);if(i.value!==v)i.value=v;
 document.querySelectorAll('.otp-cell').forEach((c,n)=>{c.textContent=v[n]||'';c.classList.toggle('filled',!!v[n]);c.classList.toggle('on',document.activeElement===i&&n===Math.min(v.length,5))});
 const go=document.getElementById('otpgo');if(go)go.disabled=v.length<6;return v}
function otpWrong(){const i=document.getElementById('lc'),b=document.getElementById('otpbox');if(i){i.value='';otpSync();i.focus();otpSync()}if(b){b.classList.add('bad','shake');setTimeout(()=>b.classList.remove('shake'),500)}}
async function otpPaste(fromButton){if(!navigator.clipboard||!navigator.clipboard.readText)return;
 try{const t=(await navigator.clipboard.readText()).replace(/\s/g,'');const m=t.match(/(?:^|\D)(\d{6})(?:\D|$)/);const i=document.getElementById('lc');if(!i||!m)return;
  if(!fromButton&&i.value)return;i.value=m[1];otpSync();otpAuto(i)}catch(e){}}
function otpAuto(i){if(i.value.replace(/\D/g,'').length===6){const f=document.getElementById('codeform');if(f&&!(S.login.pending&&S.login.pending.busy))setTimeout(()=>{if(document.getElementById('lc')===i&&i.value.length>=6)f.requestSubmit?f.requestSubmit():f.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}))},180)}}
document.addEventListener('input',e=>{if(e.target.id==='lc'){otpSync();const t=e.inputType||'';if(t.startsWith('insert'))otpAuto(e.target)}});
document.addEventListener('paste',e=>{if(e.target.id==='lc'){const t=((e.clipboardData&&e.clipboardData.getData('text'))||'').replace(/\D/g,'');if(t.length>=6){e.preventDefault();e.target.value=t.slice(0,6);otpSync();otpAuto(e.target)}}});
document.addEventListener('focusin',e=>{if(e.target.id==='lc')otpSync()});document.addEventListener('focusout',e=>{if(e.target.id==='lc')setTimeout(otpSync,0)});
/* when you come back from Gmail with the code copied, fill it in */
window.addEventListener('focus',()=>{if(document.getElementById('lc'))otpPaste(false)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&document.getElementById('lc'))otpPaste(false)});
const OTP_LIFE=10*60000,OTP_COOLDOWN=30000;
function otpTick(){const P=S.login&&S.login.pending;if(!P||!document.getElementById('codeform'))return;
 const ago=document.getElementById('otp-ago'),ex=document.getElementById('otp-exp'),bar=document.getElementById('otp-barfill'),rs=document.getElementById('resendbtn');
 if(P.sentAt){const age=Date.now()-P.sentAt,s=Math.floor(age/1000),left=Math.max(0,OTP_LIFE-age);
  if(ago)ago.textContent='Code sent '+(s<10?'just now':s<60?s+' seconds ago':Math.floor(s/60)+(Math.floor(s/60)===1?' minute ago':' minutes ago'));
  if(ex){ex.textContent=left>0?'Expires in '+Math.floor(left/60000)+':'+String(Math.floor(left/1000)%60).padStart(2,'0'):'Expired. Send a new code.';ex.className=left>0?'':'exp'}
  if(bar)bar.style.width=(100*left/OTP_LIFE)+'%';
  if(rs&&!P.busy){const w=Math.ceil((OTP_COOLDOWN-age)/1000);rs.disabled=w>0;rs.textContent=w>0?'Send again in '+w+'s':'Send the code again'}}}
setInterval(otpTick,1000);

document.addEventListener('keydown',e=>{if(e.key==='Escape')helpClose()});
document.addEventListener('click',e=>{if(e.target&&e.target.id==='helpov')helpClose()});

/* ---------- immersive home: scroll-in animation and a reading-progress bar ---------- */
var _lio;
function landAfter(){const els=document.querySelectorAll('.landing .rv');if(!els.length)return;
 if(_lio){_lio.disconnect();_lio=null}
 if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches){els.forEach(e=>e.classList.add('in'));return}
 _lio=new IntersectionObserver((es,o)=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');o.unobserve(en.target)}}),{threshold:.14,rootMargin:'0px 0px -6% 0px'});
 els.forEach(e=>_lio.observe(e))}
function landProg(){const i=document.querySelector('.sprog i');if(!i)return;const d=document.documentElement,m=d.scrollHeight-innerHeight;i.style.width=(m>0?Math.min(100,100*scrollY/m):0)+'%'}
addEventListener('scroll',landProg,{passive:true});addEventListener('resize',landProg);

try{if(!document.fullscreenEnabled)document.documentElement.classList.add('nofs')}catch(e){}
