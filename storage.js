export const STORAGE_KEYS = {
  SERVICES: 'manicure.services',
  CLIENTS: 'manicure.clients',
  APPTS: 'manicure.appts'
};

export function loadData(key, fallback){
  try{
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  }catch(e){
    return fallback;
  }
}
export function saveData(key, val){
  try{
    localStorage.setItem(key, JSON.stringify(val));
  }catch(e){
    console.error('Failed saving', e);
  }
}

