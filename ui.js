// new module: ui.js
import { services, clients, appts, addClient, addService, addAppt, removeClientById, removeServiceById, removeApptById } from './data.js';
import { uid, dateToDayKey, formatTime } from './utils.js';
import { STORAGE_KEYS } from './storage.js';
import initMenu from './ui/menu.js';
import initFlow from './ui/flow.js';

export default function init(){
  // wire up lightweight startup: menu + flow modules handle their own initialization
  initMenu();
  initFlow();
}