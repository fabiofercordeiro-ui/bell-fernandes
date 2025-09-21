/* Basic single-file app logic using localStorage for persistence.
   Features implemented:
   - Inline calendar (flatpickr) to select date
   - Step flow: select service -> choose timeslot (20min blocks) -> pick client / create -> confirm
   - Services CRUD + promotions
   - Clients CRUD (create + list)
   - Sidebar with panels (Concluídos, Clientes, Serviços, Finanças)
   - Upcoming list + concluded list with reschedule / cancel / falta
   - Finances calculation by date range
*/

import initUI from './ui.js';
/* lightweight boot */
document.addEventListener('DOMContentLoaded', ()=>{
  initUI();

  // register service worker for PWA installability & offline support
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('/sw.js').catch(err=> console.warn('SW register failed', err));
  }
});