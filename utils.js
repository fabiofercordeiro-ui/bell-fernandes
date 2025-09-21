export function uid(prefix='id'){ return prefix + Math.random().toString(36).slice(2,9) }

export function dateToDayKey(d){
  // normalize input to a Date object (accept Date, string, timestamp) and zero-pad month/day
  const dt = (d instanceof Date) ? d : new Date(d);
  const m = String(dt.getMonth()+1).padStart(2,'0');
  const day = String(dt.getDate()).padStart(2,'0');
  return `${dt.getFullYear()}-${m}-${day}`;
}

export function formatTime(d){ return d ? d.toLocaleTimeString('pt-BR', {hour:'2-digit',minute:'2-digit'}) : '' }