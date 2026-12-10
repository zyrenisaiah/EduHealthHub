/* Neon top navigation for the start page (Home / Services / Features / About / Contact / Login). Shown only while logged out. */
(function(){
 if(document.body.dataset.page!=='home')return;
 var items=[['home','Home'],['services','Services'],['features','Features'],['about','About'],['contact','Contact']],cur='home';
 var h=document.createElement('header');h.className='lnav';h.id='lnav';
 h.innerHTML='<a class="lnav-brand" href="#" data-ln="home" aria-label="EduHealthHub, back to the top"><img class="ln-dk" src="assets/logo-emblem-light.webp" width="56" height="50" alt=""><img class="ln-lt" src="assets/logo-emblem-dark.webp" width="56" height="50" alt=""><span>Edu<b>Health</b>Hub</span></a>'
  +'<nav class="lnav-links" id="lnavlinks" aria-label="Sections">'+items.map(function(i){return '<a href="#'+i[0]+'" data-ln="'+i[0]+'"'+(i[0]==='home'?' aria-current="true"':'')+'>'+i[1]+'</a>'}).join('')+'</nav>'
  +'<button type="button" class="lnav-login" data-ln="login">Login <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>'
  +'<button type="button" class="lnav-burger" aria-label="Menu" aria-expanded="false" data-ln="menu"><i></i><i></i><i></i></button>';
 document.body.appendChild(h);document.documentElement.classList.add('has-lnav');
 function hasLanding(){return !!document.getElementById('landing')}
 function target(k){
  var L=document.getElementById('landing');if(!L)return null;var secs=L.querySelectorAll('.lsec');
  function byText(t){for(var i=0;i<secs.length;i++){var e=secs[i].querySelector('.eyebrow');if(e&&e.textContent.trim().toLowerCase()===t)return secs[i]}return null}
  if(k==='about')return secs[0];if(k==='features')return byText('what it does');if(k==='services')return byText('who uses it')||byText('how it works');
  if(k==='contact')return L.querySelector('.lcontact')||L.querySelector('.lcta');return null}
 function go(k){
  var m=document.getElementById('lnav');m.classList.remove('open');m.querySelector('.lnav-burger').setAttribute('aria-expanded','false');
  if(k==='home'){window.scrollTo({top:0,behavior:'smooth'});return}
  if(k==='login'){window.scrollTo({top:0,behavior:'smooth'});setTimeout(function(){var i=document.querySelector('.login-card input:not([type=hidden])');if(i)i.focus({preventScroll:true})},450);return}
  var t=target(k);if(t){var y=t.getBoundingClientRect().top+scrollY-76;window.scrollTo({top:y,behavior:'smooth'})}}
 h.addEventListener('click',function(e){var a=e.target.closest('[data-ln]');if(!a)return;e.preventDefault();var k=a.getAttribute('data-ln');
  if(k==='menu'){var o=h.classList.toggle('open');a.setAttribute('aria-expanded',o);return}go(k)});
 function spy(){h.classList.toggle('solid',scrollY>20);var y=scrollY+120,best='home';
  ['about','features','services','contact'].forEach(function(k){var t=target(k);if(t&&t.getBoundingClientRect().top+scrollY<=y)best=k});
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-6&&target('contact'))best='contact';
  var L=document.getElementById('landing');if(L&&L.getBoundingClientRect().top+scrollY>y)best='home';
  if(best!==cur){cur=best;h.querySelectorAll('.lnav-links a').forEach(function(a){if(a.dataset.ln===cur)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}}
 addEventListener('scroll',spy,{passive:true});spy();
 /* hide on pages that replace the start page (logged in) */
 new MutationObserver(function(){var inApp=!!document.querySelector('.shell');h.hidden=inApp;document.documentElement.classList.toggle('has-lnav',!inApp)}).observe(document.getElementById('root')||document.body,{childList:true});
})();
