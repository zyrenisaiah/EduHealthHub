/* Navigation polish: icons, sliding active marker, layout modes (sidebar / rail / floating dock). Works on the rendered DOM, no data changes. */
(function(){
 var K='ehh_nav',MODES=['side','rail','dock'],d=document.documentElement;
 var IC={home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',overview:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',students:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.2A6.5 6.5 0 0 1 21.5 20"/>',stock:'<path d="M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>',accounts:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',activity:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',account:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',dash:'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',files:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h6"/>'};
 function mode(){var m=null;try{m=localStorage.getItem(K)}catch(e){}return MODES.indexOf(m)>-1?m:'side'}
 function setMode(m){d.setAttribute('data-nav',m);try{localStorage.setItem(K,m)}catch(e){}place()}
 d.setAttribute('data-nav',mode());
 function svg(p){return '<svg class="ni" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
 function place(){var n=document.querySelector('.nav');if(!n)return;var a=n.querySelector('[aria-current="page"]');if(!a){n.style.setProperty('--mk-o','0');return}
  n.style.setProperty('--mk-o','1');n.style.setProperty('--mk-x',a.offsetLeft+'px');n.style.setProperty('--mk-y',a.offsetTop+'px');n.style.setProperty('--mk-w',a.offsetWidth+'px');n.style.setProperty('--mk-h',a.offsetHeight+'px')}

 /* ---- grouped sidebar: brand, search, section labels, user card; breadcrumbs in the top bar ---- */
 var GRP={home:'Workspace',chat:'Workspace',overview:'Workspace',dash:'Workspace',students:'Records',stock:'Records',files:'Records',accounts:'Account',activity:'Account',account:'Account'};
 function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function structure(n){
  if(n.getAttribute('data-grp'))return;n.setAttribute('data-grp','1');
  var tb=document.querySelector('.topbar'),logo=tb&&tb.querySelector('.logo-chip img'),av=tb&&tb.querySelector('.role-ic'),who=tb&&tb.querySelector('.who');
  var brand='<div class="nbrand" role="button" tabindex="0" data-act="nav" data-v="about" title="Home: About EduHealthHub" aria-label="EduHealthHub, Home (About us)"><span class="nlogo">'+(logo?'<img src="'+esc(logo.getAttribute('src'))+'" alt="">':'')+'</span><span class="nbt">EduHealthHub</span></div>';
  var first=n.querySelector('button[data-act="nav"][data-v="students"]')||n.querySelector('button[data-act="nav"][data-v="dash"]');
  var search=first?'<button type="button" class="nsearch" data-act="nav" data-v="'+first.getAttribute('data-v')+'"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/></svg><span>Search learners</span></button>':'';
  n.insertAdjacentHTML('afterbegin',brand+search);
  var last='';n.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('nbrand')){e.preventDefault();e.target.click()}});n.querySelectorAll('button[data-act="nav"][data-v]').forEach(function(b){if(b.classList.contains('nsearch'))return;var g=GRP[b.getAttribute('data-v')]||'Workspace';if(g!==last){b.insertAdjacentHTML('beforebegin','<div class="ngrp">'+g+'</div>');last=g}});
  var nm=n.querySelector('.navmode');
  var wn=who?(who.querySelector('b')||{}).textContent:'',wr=who?(who.querySelector('span')||{}).textContent:'';
  n.insertAdjacentHTML('beforeend','<div class="nuser">'+(av?'<img src="'+esc(av.getAttribute('src'))+'" alt="">':'')+'<div class="nut"><b>'+esc(wn)+'</b><span>'+esc(wr)+'</span></div><button type="button" class="nout" data-act="logout" aria-label="Log out" title="Log out"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4M16 8l4 4-4 4M20 12H9"/></svg></button></div>');
  if(nm)n.insertBefore(nm,n.querySelector('.nuser'));
 }
 function crumbs(){var tb=document.querySelector('.topbar'),n=document.querySelector('.nav');if(!tb||!n)return;var a=n.querySelector('[aria-current="page"] .nl'),t=a?a.textContent:'';
  var c=tb.querySelector('.crumbs');if(!c){c=document.createElement('div');c.className='crumbs';tb.insertBefore(c,tb.firstChild)}
  var g=a?(GRP[a.parentNode.getAttribute('data-v')]||'Workspace'):'Workspace';c.innerHTML='<span>'+g+'</span><i>/</i><b>'+esc(t||'Overview')+'</b>'}
 function enhance(){var n=document.querySelector('.nav');if(!n||n.getAttribute('aria-hidden')==='true')return;
  if(!n.querySelector('.navmode')){
   n.querySelectorAll('button[data-act="nav"]').forEach(function(b){if(b.querySelector('.ni'))return;var k=b.getAttribute('data-v'),t=b.firstChild&&b.firstChild.nodeType===3?b.firstChild:null;
    var lab=document.createElement('span');lab.className='nl';if(t){lab.textContent=t.textContent;b.replaceChild(lab,t)}b.insertAdjacentHTML('afterbegin',svg(IC[k]||IC.dash));b.title=lab.textContent||'';});
   var m=document.createElement('button');m.type='button';m.className='navmode';m.setAttribute('aria-label','Change menu layout');m.title='Change menu layout (sidebar / icons / floating dock)';
   m.innerHTML=svg('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>')+'<span class="nl">Layout</span>';
   m.addEventListener('click',function(){var c=MODES.indexOf(mode());setMode(MODES[(c+1)%3]);if(window.toast)try{toast({side:'Sidebar',rail:'Icon rail',dock:'Floating dock'}[mode()])}catch(e){}});
   n.insertBefore(m,n.firstChild);
  }
  structure(n);crumbs();place();}
 var mo=new MutationObserver(function(){requestAnimationFrame(enhance)});
 function start(){var r=document.getElementById('root');if(!r){return}mo.observe(r,{childList:true,subtree:true});enhance();window.addEventListener('resize',place);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(place)}
 if(document.readyState!=='loading')start();else document.addEventListener('DOMContentLoaded',start);
})();
