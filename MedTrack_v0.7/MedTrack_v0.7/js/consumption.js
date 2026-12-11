// Historical estimates are explicitly confirmed observations, never prescribed doses.
const norm=v=>typeof v==='string'?v.trim().toLowerCase():'';
export function historicalRate(item,today,dayNumber){
 const fail=reason=>({ok:false,reason});const s=item.forecastSettings||{},t=dayNumber(today),start=dayNumber(s.observedFrom),confirmed=dayNumber(s.observedVerified);
 if(t===null||start===null||confirmed===null||confirmed!==t||start>=t||t-start<7||t-start>365) return fail('Confirm a complete observation period of 7–365 days ending yesterday. Reconfirm each day.');
 if(!norm(item.unit)||norm(s.observedUnit)!==norm(item.unit))return fail('Confirm observation units again.');
 const tx=item.transactions;if(!Array.isArray(tx))return fail('No movement history.');
 const ids=new Map(),reversed=new Set();let total=0,count=0;
 for(const e of tx){
  if(!e||typeof e.id!=='string'||!e.id||ids.has(e.id)||typeof e.date!=='string'||!Number.isFinite(Date.parse(e.date)))return fail('Review invalid or duplicate movement records.');
  const d=new Date(e.date),date=`${d.getFullYear().toString().padStart(4,'0')}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,n=dayNumber(date);
  if(n>t)return fail('Future movement date detected.');
  if(n>=start&&n<=t&&(e.type==='Unit changed'||(e.unit!==undefined&&norm(e.unit)!==norm(item.unit))))return fail('Units changed during observation; choose a later period.');
  if(e.type==='Undo movement'){
   const id=e.reversesId??(typeof e.note==='string'?e.note.split(' · ').at(-1):null),original=ids.get(id);
   if(!original||reversed.has(id)||e.change!==-original.e.change||!['Received','Sold','Used','Discarded','Stocktake adjustment'].includes(original.e.type))return fail('Review unmatched reversal records.');
   reversed.add(id);
   if(original.inWindow&&original.e.type==='Used'){total+=original.e.change;count--;}
  }else if(e.type==='Used'&&n>=start&&n<t){
   if(typeof e.change!=='number'||!Number.isFinite(e.change)||e.change>=0||e.change< -1e12)return fail('Invalid usage entry.');
   total-=e.change;count++;
  }
  ids.set(e.id,{e,inWindow:n>=start&&n<t});
 }
 if(!(total>0)||count<1||!Number.isFinite(total))return fail('No positive unreversed usage in the observation period.');
 return {ok:true,rate:total/(t-start),total,count,days:t-start};
}
