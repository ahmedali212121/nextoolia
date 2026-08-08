
(function(){
  var key='tbp-consent-v1';
  function get(){try{return localStorage.getItem(key)}catch(e){return null}}
  function save(v){try{localStorage.setItem(key,v)}catch(e){}; var b=document.getElementById('consent-banner'); if(b)b.remove();}
  function init(){
    if(get()) return;
    var b=document.createElement('aside'); b.id='consent-banner'; b.className='consent-banner show';
    b.setAttribute('role','dialog'); b.setAttribute('aria-label','Privacy choices');
    b.innerHTML='<strong>Privacy & cookies</strong><p>We use essential storage and may use analytics or advertising technologies after the required consent is provided. Read our <a href="privacy.html">Privacy Policy</a> and <a href="cookies.html">Cookie Policy</a>.</p><div class="consent-actions"><button class="consent-accept">Accept</button><button class="consent-reject">Reject non-essential</button></div>';
    document.body.appendChild(b);
    b.querySelector('.consent-accept').onclick=function(){save('accepted')};
    b.querySelector('.consent-reject').onclick=function(){save('rejected')};
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
