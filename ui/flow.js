// ui/flow.js
import { services, clients, appts, addClient, addService, addAppt, removeClientById, removeServiceById, removeApptById } from '../data.js';
import { uid, dateToDayKey, formatTime } from '../utils.js';

/* Flow, renderers, forms, calendar and toast were moved here.
   Exported some render functions for menu init to call after login.
*/

const calendarEl = document.getElementById('calendar');
const dailyApptsEl = document.getElementById('dailyAppts');
const workflow = document.getElementById('workflow');
const stepTitle = document.getElementById('stepTitle');
const servicesGrid = document.getElementById('servicesGrid');
const timeSlots = document.getElementById('timeSlots');
const clientPhoto = document.getElementById('clientPhoto');
const clientsListEl = document.getElementById('clientsList');
const clientForm = document.getElementById('clientForm');
const servicesListEl = document.getElementById('servicesList');
const serviceForm = document.getElementById('serviceForm');
const servicePhoto = document.getElementById('servicePhoto');
const concludedList = document.getElementById('concludedList');
const financeFrom = document.getElementById('financeFrom');
const financeTo = document.getElementById('financeTo');
const calcFinance = document.getElementById('calcFinance');
const financeResult = document.getElementById('financeResult');
const openClientSearch = document.getElementById('openClientSearch');
const clientSearchPanel = document.getElementById('clientSearchPanel');
const clientSearchInput = document.getElementById('clientSearchInput');
const clientSearchResults = document.getElementById('clientSearchResults');
const closeClientSearch = document.getElementById('closeClientSearch');
const confirmation = document.getElementById('confirmation');
const confirmBtn = document.getElementById('confirmBtn');
const backBtn = document.getElementById('backBtn');
const toastEl = document.getElementById('toast');

let flow = {step:1, date:null, service:null, slotStart:null, clientId:null};
let selectedDate = null;

/* Calendar */
flatpickr(calendarEl, {
  inline: true,
  locale: 'pt',
  minDate: 'today',
  onChange: (selectedDates) => {
    selectedDate = selectedDates[0] || null;
    if(selectedDate) openWorkflowForDate(selectedDate);
    renderDailyAppts(selectedDate);
  }
});

export function openWorkflowForDate(date, presetAppt){
  flow = {step:1, date:date, service:null, slotStart:null, clientId:null};
  if(presetAppt){
    const svc = services.find(s=>s.id===presetAppt.serviceId);
    if(svc) flow.service = svc;
    if(presetAppt.clientId) flow.clientId = presetAppt.clientId;
  }
  workflow.classList.remove('hidden');
  showStep(1);
  renderServices();
}
function showStep(n){
  flow.step = n;
  document.querySelectorAll('#workflow .step').forEach(s=>{
    s.classList.remove('is-visible');
    s.classList.add('hidden');
  });
  const target = document.getElementById('step'+n);
  target.classList.remove('hidden');
  requestAnimationFrame(()=> requestAnimationFrame(()=> target.classList.add('is-visible')));
  stepTitle.textContent = `Etapa ${n}`
}
function resetFlow(){ workflow.classList.add('hidden'); flow={}; }

/* Renderers */
export function renderServices(){
  servicesGrid.innerHTML = '';
  services.forEach(s=>{
    const el = document.createElement('div');
    el.className = 'service-card';
    el.innerHTML = `${s.photo? `<img src="${s.photo}" alt="${s.title}"/>` : '' }<strong>${s.title}</strong><div style="font-size:13px;color:#666">R$ ${s.price.toFixed(2)} • ${s.duration} min ${s.isPromo? ' • PROMO':''}</div>`;
    el.onclick = ()=>{
      flow.service = s;
      showStep(2);
      renderTimeSlots();
    };
    servicesGrid.appendChild(el);
  });
}

export function renderTimeSlots(){
  timeSlots.innerHTML = '';
  const date = flow.date;
  if(!date || !flow.service) return;
  const dayStr = dateToDayKey(date);
  const businessStart = 7, businessEnd = 22;
  const slots = [];
  for(let h=businessStart; h<businessEnd; h++){
    for(let m=0; m<60; m+=20){
      const start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), h, m, 0);
      slots.push(start);
    }
  }
  const nowMs = Date.now();
  slots.forEach(s=>{
    const el = document.createElement('div');
    el.className = 'time-slot';
    el.textContent = formatTime(s);
    const startMs = s.getTime();
    const endMs = startMs + flow.service.duration*60000;
    const isPast = startMs < nowMs && dateToDayKey(new Date()) === dayStr;
    const conflict = appts.some(a=>{
      if(a.dateKey !== dayStr) return false;
      const aStart = new Date(a.start).getTime();
      const aEnd = aStart + a.duration*60000;
      return (startMs < aEnd && endMs > aStart);
    });
    if(conflict){ el.classList.add('booked'); }
    else if(isPast){ el.classList.add('past'); }
    else { el.onclick = ()=> { flow.slotStart = s; showStep(3); renderClientSearchResults([]); } }
    timeSlots.appendChild(el);
  });
}

/* Clients UI & search */
function renderClientSearchResults(list){
  clientSearchResults.innerHTML = '';
  list.forEach(c=>{
    const el = document.createElement('div');
    el.className = 'client-search-item';
    el.innerHTML = `<img src="${c.photo||'https://via.placeholder.com/36'}" alt="foto"/><div><strong>${c.first} ${c.last}</strong><div style="font-size:12px;color:#666">${c.whatsapp||''}</div></div>`;
    el.onclick = ()=> { flow.clientId = c.id; clientSearchPanel.classList.add('hidden'); showStep(4); renderConfirmation(); };
    clientSearchResults.appendChild(el);
  });
}
export function renderClientsList(){
  clientsListEl.innerHTML = '';
  clients.forEach(c=>{
    const div = document.createElement('div');
    div.className = 'item';
    div.innerHTML = `<div style="display:flex;gap:8px;align-items:center"><img src="${c.photo||'https://via.placeholder.com/36'}" style="width:36px;height:36px;border-radius:50%"/><div>${c.first} ${c.last}<div style="font-size:12px;color:#666">${c.whatsapp||''}</div></div></div>
      <div>
        <button class="btn" data-id="${c.id}" data-action="del">Excluir</button>
      </div>`;
    clientsListEl.appendChild(div);
  });
  clientsListEl.querySelectorAll('button[data-action="del"]').forEach(b=>{
    b.onclick = ()=> { const id = b.getAttribute('data-id'); removeClientById(id); renderClientsList(); }
  });
}

export function renderServicesList(){
  servicesListEl.innerHTML = '';
  services.forEach(s=>{
    const div = document.createElement('div');
    div.className = 'item';
    div.innerHTML = `<div style="display:flex;align-items:center"><img class="services-list-thumb" src="${s.photo||'https://via.placeholder.com/36'}" alt="thumb"/><div><strong>${s.title}</strong><div style="font-size:12px;color:#666">R$ ${s.price.toFixed(2)} • ${s.duration} min ${s.isPromo? '• PROMO':''}</div></div></div>
      <div>
        <button class="btn" data-action="del" data-id="${s.id}">Excluir</button>
      </div>`;
    servicesListEl.appendChild(div);
  });
  servicesListEl.querySelectorAll('button[data-action="del"]').forEach(b=>{
    b.onclick = ()=> { const id = b.getAttribute('data-id'); removeServiceById(id); renderServicesList(); renderServices(); }
  });
}

export function renderConcluded(){
  concludedList.innerHTML = '';
  const todayStart = new Date(); todayStart.setHours(0,0,0,0);
  const concluded = appts.filter(a=> new Date(a.start).getTime() >= todayStart.getTime() && (a.status==='concluido' || a.status==='agendado'));
  concluded.sort((a,b)=> new Date(b.start)-new Date(a.start));
  const grid = document.createElement('div');
  grid.className = 'concluded-grid';
  concluded.forEach(a=>{
    const s = services.find(x=>x.id===a.serviceId);
    const c = clients.find(x=>x.id===a.clientId);
    const card = document.createElement('div');
    card.className = 'concluded-card';
    card.innerHTML = `
      <div>
        <div class="title">${a.serviceName || (s? s.title : 'Serviço')}</div>
        <div class="meta">${new Date(a.start).toLocaleDateString('pt-BR')} • ${new Date(a.start).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</div>
        <div class="meta">${c? (c.first+' '+c.last) : ''}</div>
        <div class="meta" style="font-weight:500;color:#444;margin-top:6px">${a.serviceName ? 'Serviço escolhido: ' + a.serviceName : (s? 'Serviço: ' + s.title : '')}</div>
      </div>
      <div class="actions">
        <button class="btn small" data-id="${a.id}" data-act="re">Reagendar</button>
        <button class="btn small" data-id="${a.id}" data-act="ca">Cancelar</button>
        <button class="btn small" data-id="${a.id}" data-act="fa">Falta</button>
      </div>`;
    grid.appendChild(card);
  });
  concludedList.appendChild(grid);

   concludedList.querySelectorAll('button').forEach(b=>{
     b.onclick = ()=>{
       const act = b.getAttribute('data-act'), id = b.getAttribute('data-id');
       if(act==='ca'){ if(!confirm('Cancelar?')) return; removeApptById(id); renderConcluded(); }
       if(act==='re'){ const ap = appts.find(x=>x.id===id); if(!ap) return; removeApptById(id); openWorkflowForDate(new Date(ap.start)); }
       if(act==='fa'){ const ap = appts.find(x=>x.id===id); if(ap){ ap.status='falta'; renderConcluded(); } }
     }
   });
}

/* Confirmation & booking */
function renderConfirmation(){
  const s = flow.service;
  const c = clients.find(x=>x.id===flow.clientId);
  confirmation.innerHTML = `
    <div><strong>Serviço:</strong> ${s.title} — R$ ${s.price.toFixed(2)}</div>
    <div><strong>Data:</strong> ${flow.date.toLocaleDateString('pt-BR')}</div>
    <div><strong>Horário:</strong> ${formatTime(flow.slotStart)}</div>
    <div><strong>Cliente:</strong> ${c? `${c.first} ${c.last}` : ''}</div>
  `;
}
confirmBtn.onclick = ()=>{
  const ap = {
    id: uid('a'),
    dateKey: dateToDayKey(flow.date),
    start: flow.slotStart.toISOString(),
    duration: flow.service.duration,
    serviceId: flow.service.id,
    serviceName: flow.service.title,
    clientId: flow.clientId,
    price: flow.service.price,
    status: 'agendado'
  };
  addAppt(ap);
  showToast('Agendamento confirmado');
  const bookedDate = new Date(ap.start);
  resetFlow(); 
  renderDailyAppts(bookedDate);
  renderClientsList(); 
  renderServicesList(); 
  renderConcluded(); 
}

/* Toast */
function showToast(text, ms=2500){
  if(!toastEl) return;
  toastEl.textContent = text;
  toastEl.classList.remove('hidden');
  requestAnimationFrame(()=> toastEl.classList.add('show'));
  clearTimeout(toastEl._hideTimeout);
  toastEl._hideTimeout = setTimeout(()=>{
    toastEl.classList.remove('show');
    setTimeout(()=> toastEl.classList.add('hidden'), 400);
  }, ms);
}

/* Forms wiring */
clientForm.addEventListener('submit', e=>{
  e.preventDefault();
  const firstInput = clientForm.querySelector('[name="first"]');
  const lastInput = clientForm.querySelector('[name="last"]');
  const whatsappInput = clientForm.querySelector('[name="whatsapp"]');
  const first = (firstInput && firstInput.value || '').trim();
  const last = (lastInput && lastInput.value || '').trim();
  const whatsapp = (whatsappInput && whatsappInput.value || '').trim();
  const file = clientPhoto.files && clientPhoto.files[0];
  let photoUrl = null;
  if(file){ photoUrl = URL.createObjectURL(file); }
  if(!first || !last){ alert('Preencha nome e sobrenome do cliente.'); return; }
  addClient({id:uid('c'), first, last, whatsapp, photo:photoUrl});
  clientForm.reset();
  renderClientsList();
  showToast('Cliente salvo');
});

serviceForm.addEventListener('submit', e=>{
  e.preventDefault();
  const fd = new FormData(serviceForm);
  const title = fd.get('title').trim();
  const price = parseFloat(fd.get('price'))||0;
  const duration = parseInt(fd.get('duration'))||30;
  const isPromo = fd.get('isPromo')!==null;
  let photoUrl = null;
  const file = servicePhoto.files && servicePhoto.files[0];
  if(file) photoUrl = URL.createObjectURL(file);
  addService({id:uid('s'), title, price, duration, isPromo, photo: photoUrl});
  serviceForm.reset();
  renderServicesList();
  renderServices();
});

/* Finance calc */
calcFinance.onclick = ()=>{
  const from = financeFrom.value ? new Date(financeFrom.value) : null;
  const to = financeTo.value ? new Date(financeTo.value) : null;
  if(!from || !to){ financeResult.textContent='Defina intervalo válido.'; return; }
  to.setHours(23,59,59,999);
  const total = appts.filter(a=>{
    const t = new Date(a.start);
    return t>=from && t<=to && (a.status==='concluido' || a.status==='agendado');
  }).reduce((sum,a)=>{
    const svc = services.find(s=>s.id===a.serviceId);
    const price = (typeof a.price === 'number' && !isNaN(a.price)) ? a.price : (svc ? svc.price : 0);
    return sum + (price || 0);
  }, 0);
  financeResult.innerHTML = `<div>Total ganhos: <strong>R$ ${total.toFixed(2)}</strong></div>`;
}

/* client search panel behavior */
openClientSearch.onclick = ()=>{
  clientSearchPanel.classList.remove('hidden');
  clientSearchInput.value = '';
  clientSearchResults.innerHTML = ''; // require typing
  clientSearchInput.focus();
};
closeClientSearch.onclick = ()=> clientSearchPanel.classList.add('hidden');
clientSearchInput.addEventListener('input', ()=>{
  const q = clientSearchInput.value.trim().toLowerCase();
  clientSearchResults.innerHTML = '';
  if(!q) return;
  clients.filter(c=>{
    const full = (c.first + ' ' + c.last + ' ' + (c.whatsapp||'')).toLowerCase();
    return full.includes(q);
  }).forEach(c=> renderClientSearchResults([c]));
});

/* Back button */
backBtn.onclick = ()=>{
  if(flow.step>1) showStep(flow.step-1);
  else { workflow.classList.add('hidden') }
}

/* new: render appointments for a given date below calendar */
export function renderDailyAppts(date){
  dailyApptsEl.innerHTML = '';
  if(!date) return;
  const key = dateToDayKey(date);
  const list = appts.filter(a=> a.dateKey === key).sort((a,b)=> new Date(a.start)-new Date(b.start));
  if(list.length===0){ dailyApptsEl.innerHTML = '<div class="item">Nenhum agendamento nesta data.</div>'; return; }
  list.forEach(a=>{
    const s = services.find(x=>x.id===a.serviceId);
    const c = clients.find(x=>x.id===a.clientId);
    const div = document.createElement('div');
    div.className = 'item';
    const serviceLabel = a.serviceName || (s ? s.title : '');
    const clientLabel = c ? (c.first + ' ' + c.last) : '';
    div.innerHTML = `<div><strong>${serviceLabel || (clientLabel || 'Agendamento')}</strong><div style="font-size:13px;color:#666">${new Date(a.start).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}${clientLabel? ' — ' + clientLabel : ''}</div></div>
      <div>
        <button class="btn small" data-id="${a.id}" data-act="re">Reagendar</button>
        <button class="btn small" data-id="${a.id}" data-act="ca">Cancelar</button>
      </div>`;
    dailyApptsEl.appendChild(div);
  });
  dailyApptsEl.querySelectorAll('button').forEach(b=>{
    b.onclick = ()=>{
      const act = b.getAttribute('data-act'), id = b.getAttribute('data-id');
      if(act==='ca'){ if(!confirm('Cancelar?')) return; removeApptById(id); renderDailyAppts(date); renderConcluded(); }
      if(act==='re'){ const ap = appts.find(x=>x.id===id); if(!ap) return; removeApptById(id); openWorkflowForDate(new Date(ap.start), ap); renderDailyAppts(new Date(ap.start)); }
    }
  });
}

/* initial render */
export default function init(){
  renderClientsList();
  renderServicesList();
  renderConcluded();
  renderDailyAppts(new Date());
}