// ui/menu.js
import { renderClientsList, renderServicesList, renderConcluded } from './flow.js';

/* Menu, sidebar, hamburger and login handling moved here */
export default function initMenu(){
  const menuBtn = document.getElementById('menuBtn');
  const sidebar = document.getElementById('sidebar');
  const closeMenu = document.getElementById('closeMenu');
  const navLinks = document.querySelectorAll('.nav-link');
  const panels = document.querySelectorAll('.panel');

  menuBtn.onclick = ()=> { sidebar.classList.remove('hidden'); sidebar.setAttribute('aria-hidden','false') ; document.querySelector('.main').classList.add('blurred') }
  closeMenu.onclick = ()=> { sidebar.classList.add('hidden'); sidebar.setAttribute('aria-hidden','true') ; document.querySelector('.main').classList.remove('blurred') }
  navLinks.forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const panel = btn.getAttribute('data-panel');
      if(!panel) return; // ignore buttons that are not panel toggles (e.g. change logo)
      panels.forEach(p=>p.classList.add('hidden'));
      const target = document.querySelector(`#panel-${panel}`);
      if(target) target.classList.remove('hidden');
    })
  })

  // APK / PWA logo change handling
  const changeAppLogoBtn = document.getElementById('changeAppLogoBtn');
  const apkLogoInput = document.getElementById('apkLogoInput');
  changeAppLogoBtn && changeAppLogoBtn.addEventListener('click', ()=> apkLogoInput.click());
  apkLogoInput && apkLogoInput.addEventListener('change', async (e)=>{
    const f = e.target.files && e.target.files[0];
    if(!f) return;
    // create object URL for immediate use (avoids base64)
    const url = URL.createObjectURL(f);
    // update apple-touch-icon link
    const apple = document.querySelector('link[rel="apple-touch-icon"]');
    if(apple){ apple.href = url; }
    // update any existing icon link tags if present
    const icon192 = document.querySelector('link[rel="icon"][sizes="192x192"]');
    if(icon192) icon192.href = url;
    // update manifest dynamically: fetch original, modify icons to point to blob URL and replace manifest link
    try{
      const origHref = document.querySelector('link[rel="manifest"]').href;
      const manifestRes = await fetch(origHref);
      const manifest = await manifestRes.json();
      // replace icons entries with the uploaded blob URL (keep sizes/type)
      manifest.icons = manifest.icons.map(ic => ({ ...ic, src: url }));
      const blob = new Blob([JSON.stringify(manifest)], {type:'application/manifest+json'});
      const blobUrl = URL.createObjectURL(blob);
      const manLink = document.querySelector('link[rel="manifest"]');
      if(manLink) manLink.href = blobUrl;
      showTempMessage('Logo do app atualizada (sessão).');
    }catch(err){ console.warn('Manifest update failed', err); showTempMessage('Logo alterada, porém não foi possível atualizar o manifest.'); }
  });

  function showTempMessage(text){
    const t = document.getElementById('toast');
    if(!t) return;
    t.textContent = text;
    t.classList.remove('hidden');
    requestAnimationFrame(()=> t.classList.add('show'));
    clearTimeout(t._hideTimeout);
    t._hideTimeout = setTimeout(()=>{ t.classList.remove('show'); setTimeout(()=> t.classList.add('hidden'),400); }, 2200);
  }

  /* LOGIN overlay refs & handling */
  const loginOverlay = document.getElementById('loginOverlay');
  const loginPass = document.getElementById('loginPass');
  const loginBtn = document.getElementById('loginBtn');
  const loginMsg = document.getElementById('loginMsg');

  document.addEventListener('DOMContentLoaded', ()=>{
    document.querySelector('.main').classList.add('blurred');
    loginOverlay.setAttribute('aria-hidden','false');
    loginPass.focus();
  });

  loginBtn.onclick = attemptLogin;
  loginPass.addEventListener('keypress', (e)=> { if(e.key==='Enter') attemptLogin(); });

  function attemptLogin(){
    const val = (loginPass.value||'').trim();
    if(val === '0902'){
      loginOverlay.setAttribute('aria-hidden','true');
      loginOverlay.style.display = 'none';
      document.querySelector('.main').classList.remove('blurred');
      loginMsg.style.display = 'none';
      // perform initial renders now that login is done
      renderClientsList();
      renderServicesList();
      renderConcluded();
      const calendarEl = document.getElementById('calendar');
      calendarEl && calendarEl.focus && calendarEl.focus();
    }else{
      loginMsg.textContent = 'Senha incorreta';
      loginMsg.style.display = 'block';
      loginPass.value = '';
      loginPass.focus();
    }
  }
}