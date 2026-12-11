import {historicalRate} from './consumption.js';
import {validateSchedule} from './prescriptions.js';
const DAY=86400000;
// Civil calendar dates, independent of DST and time of day.
export function dayNumber(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;const d=new Date(value+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===value?+d/DAY:null;}
export function localToday(now=new Date()){return `${now.getFullYear().toString().padStart(4,'0')}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;}
function dateAt(n){return Number.isFinite(n)&&n>=-719162&&n<=2932896?new Date(n*DAY).toISOString().slice(0,10):null;}
export function validDays(n){return typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<=3650;}
export function forecast(item,today=localToday()){
 const unavailable=reason=>({ok:false,reason});const t=dayNumber(today),p=item.prescription;
 if(t===null)return unavailable('Invalid forecast date.');
 const mode=item.forecastSettings?.mode??'Prescription';
 if(!['Prescription','Historical','Manual'].includes(mode))return unavailable('Unknown forecast mode.');
 let rate,history;
 if(mode==='Prescription'){
 if(!p||p.scheduleType!=='Fixed')return unavailable('A verified fixed prescription schedule is required. As-needed use is not forecast.');
 const check=validateSchedule(p);if(!check.ok||check.empty)return unavailable('No valid recorded consumption amount.');
 const verification=dayNumber(p.verifiedDate);if(![p.instructions,p.source,p.verifiedBy].every(v=>typeof v==='string'&&v.trim())||verification===null||verification>t)return unavailable('Verify the current prescription record first.');
 if(typeof item.unit!=='string'||typeof p.scheduleUnit!=='string'||p.scheduleUnit.trim().toLowerCase()!==item.unit.trim().toLowerCase())return unavailable('Schedule and stock units must match exactly (ignoring case and surrounding spaces). No automatic conversions.');
 if(!['day','week'].includes(p.schedulePeriod))return unavailable('Unknown schedule period.');
 rate=Number(p.scheduleAmount)/(p.schedulePeriod==='week'?7:1);
 }else if(mode==='Historical'){history=historicalRate(item,today,dayNumber);if(!history.ok)return unavailable(history.reason);rate=history.rate;}else{const s=item.forecastSettings;const a=String(s.manualRate??'');if(!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(a)||a.length>40||!(Number(a)>0)||Number(a)>1e12||s.manualVerified!==today||typeof s.manualUnit!=='string'||s.manualUnit!==item.unit||!String(s.manualSource??'').trim())return unavailable('Confirm a positive observed daily usage rate, source and matching units today.');rate=Number(a);}
 const start=p?.startDate?dayNumber(p.startDate):null,end=p?.endDate?dayNumber(p.endDate):null,expiry=item.expiryDate?dayNumber(item.expiryDate):null;
 if((p?.startDate&&start===null)||(p?.endDate&&end===null)||(item.expiryDate&&expiry===null)||(start!==null&&end!==null&&start>end))return unavailable('Review recorded dates.');
 if(start!==null&&start>t)return unavailable('Recorded schedule has not started.');
 if(end!==null&&end<t)return unavailable('Recorded schedule has ended.');
 if(expiry!==null&&expiry<t)return unavailable('Recorded stock is expired.');
 const stock=item.quantity;
 if(typeof stock!=='number'||!Number.isFinite(stock)||stock<0||stock>1e12||!Number.isFinite(rate)||rate<=0)return unavailable('Invalid stock or consumption rate.');
 const lead=item.forecastSettings?.leadDays??0,buffer=item.forecastSettings?.bufferDays??0;
 if(!validDays(lead)||!validDays(buffer))return unavailable('Review forecast settings.');
 const days=stock/rate;if(!Number.isFinite(days))return unavailable('Forecast exceeds numerical limits.');
 const horizon=Math.min(end===null?Infinity:end-t+1,expiry===null?Infinity:expiry-t+1);
 const limited=days>=horizon&&Number.isFinite(horizon);const visibleDays=Math.min(days,horizon);
 const runout=limited?null:dateAt(t+Math.floor(days));
 const reorderDays=limited?null:Math.max(0,Math.floor(days-lead-buffer));
 return {ok:true,stock,rate,days,visibleDays,runout,reorderDays,reorder:reorderDays===null?null:dateAt(t+reorderDays),lead,buffer,limited,limitReason:limited?(end!==null&&end-t+1<= (expiry===null?Infinity:expiry-t+1)?'Recorded prescription ends before or at projected depletion.':'Recorded expiry is reached before or at projected depletion.'):'',mode,history,weekly:mode==='Prescription'&&p.schedulePeriod==='week'};
}
