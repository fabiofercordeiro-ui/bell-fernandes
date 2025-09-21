// new module: data.js
import { STORAGE_KEYS, loadData, saveData } from './storage.js';
import { uid } from './utils.js';

export let services = loadData(STORAGE_KEYS.SERVICES, [
  {id:uid('s'), title:'Manicure', price:25.00, duration:60, isPromo:false},
  {id:uid('s'), title:'Pedicure', price:30.00, duration:120, isPromo:false}
]);
export let clients = loadData(STORAGE_KEYS.CLIENTS, []);
export let appts = loadData(STORAGE_KEYS.APPTS, []);

export function addClient(c){ clients.push(c); saveClients(); }
export function saveClients(){ saveData(STORAGE_KEYS.CLIENTS, clients); }
export function addService(s){ services.push(s); saveServices(); }
export function saveServices(){ saveData(STORAGE_KEYS.SERVICES, services); }
export function addAppt(a){ appts.push(a); saveAppts(); }
export function saveAppts(){ saveData(STORAGE_KEYS.APPTS, appts); }
export function removeClientById(id){ clients = clients.filter(c=>c.id!==id); saveClients(); }
export function removeServiceById(id){ services = services.filter(s=>s.id!==id); saveServices(); }
export function removeApptById(id){ appts = appts.filter(a=>a.id!==id); saveAppts(); }