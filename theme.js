/* Light/dark theme: applied before first paint, remembered, follows the system until the user picks one. */
(function(){
 var K='ehh_theme',d=document.documentElement;
 function saved(){try{return localStorage.getItem(K)}catch(e){return null}}
 function sys(){return window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}
 function apply(t){d.setAttribute('data-theme',t);var m=document.querySelector('meta[name=color-scheme]');if(m)m.content=t;
  var b=document.getElementById('thbtn');if(b){b.setAttribute('aria-pressed',t==='dark');b.setAttribute('aria-label',t==='dark'?'Switch to light mode':'Switch to dark mode');b.title=b.getAttribute('aria-label')}}
 apply(saved()||sys());
 window.ehhTheme=function(t){t=t||(d.getAttribute('data-theme')==='dark'?'light':'dark');try{localStorage.setItem(K,t)}catch(e){}
  d.classList.add('thsw');apply(t);clearTimeout(window._thT);window._thT=setTimeout(function(){d.classList.remove('thsw')},450)};
 if(window.matchMedia)matchMedia('(prefers-color-scheme: dark)').addEventListener('change',function(){if(!saved())apply(sys())});
 function mount(){if(document.getElementById('thbtn'))return;var b=document.createElement('button');b.id='thbtn';b.type='button';b.className='thbtn';
  b.innerHTML='<svg class="th-sun" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><svg class="th-moon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  b.addEventListener('click',function(){window.ehhTheme()});document.body.appendChild(b);apply(d.getAttribute('data-theme'))}
 if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount);
})();
