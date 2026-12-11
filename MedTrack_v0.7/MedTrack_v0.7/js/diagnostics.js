import {forecast} from './forecast.js';
// Pure fixtures: never read or write the real inventory or localStorage.
export function runDiagnostics(){
 const today='2026-12-08',base={quantity:120,unit:'units',expiryDate:'',prescription:null,forecastSettings:{mode:'Historical',observedFrom:'2026-12-01',observedVerified:today,observedUnit:'units',leadDays:2,bufferDays:1},transactions:[]};
 const tx=(id,type,change,day,extra={})=>({id,type,change,date:`2026-12-${day}T12:00:00`,unit:'units',...extra});
 base.transactions=[tx('a','Used',-14,'01'),tx('b','Received',50,'02'),tx('c','Discarded',-8,'03'),tx('d','Sold',-5,'04'),tx('e','Stocktake adjustment',-10,'05'),tx('f','Used',-9,'06'),tx('g','Undo movement',9,'08',{reversesId:'f'}),tx('h','Used',-3,'08')];
 const run=(changes={},settings={})=>forecast({...base,...changes,forecastSettings:{...base.forecastSettings,...settings}},today);
 const checks=[
 ['Historical usage excludes non-use, reversals and today',()=>{const r=run();return r.ok&&r.rate===2&&r.history.count===1&&r.days===60&&r.reorderDays===57;}],
 ['Zero-use days included',()=>run().history.days===7],
 ['No positive use rejected',()=>!run({transactions:[]}).ok],
 ['Short observation rejected',()=>!run({},{observedFrom:'2026-12-04'}).ok],
 ['Stale confirmation rejected',()=>!run({},{observedVerified:'2026-12-07'}).ok],
 ['Wrong unit rejected',()=>!run({unit:'mL'}).ok],
 ['Changed unit within period rejected',()=>!run({transactions:[...base.transactions,tx('i','Unit changed',0,'08')]}).ok],
 ['Duplicate transaction ID rejected',()=>!run({transactions:[...base.transactions,base.transactions[0]]}).ok],
 ['Unmatched reversal rejected',()=>!run({transactions:[...base.transactions,tx('i','Undo movement',1,'08',{reversesId:'unknown'})]}).ok],
 ['Legacy reversal link supported',()=>run({transactions:base.transactions.map(e=>e.id==='g'?{...e,reversesId:undefined,note:'Reversal of Used · f'}:e)}).rate===2],
 ['Future movement rejected',()=>!run({transactions:[...base.transactions,tx('i','Used',-1,'09')]}).ok],
 ['Invalid usage rejected',()=>!run({transactions:[tx('i','Used',1,'01')]}).ok],
 ['Historical expiry boundary respected',()=>run({expiryDate:'2026-12-10'}).limited],
 ['Historical PRN observation allowed',()=>run({prescription:{scheduleType:'PRN'}}).ok],
 ['Manual confirmed rate',()=>run({},{mode:'Manual',manualRate:'4',manualVerified:today,manualUnit:'units',manualSource:'Fictional usage log'}).days===30],
 ['Manual missing source rejected',()=>!run({},{mode:'Manual',manualRate:'4',manualVerified:today,manualUnit:'units'}).ok],
 ['Manual stale confirmation rejected',()=>!run({},{mode:'Manual',manualRate:'4',manualVerified:'2026-12-07',manualUnit:'units',manualSource:'Test'}).ok],
 ['Unknown source rejected',()=>!run({},{mode:'Unknown'}).ok],
 ['Expired stock rejected',()=>!run({expiryDate:'2026-12-07'}).ok],
 ['Zero stock immediately due',()=>run({quantity:0}).reorderDays===0],
 ];
 return checks.map(([name,fn])=>{try{return {name,pass:!!fn()};}catch(error){return {name,pass:false,error:String(error)};}});
}
export function setupDiagnostics(){const b=document.getElementById('run-diagnostics'),out=document.getElementById('diagnostics-output');if(!b||!out)return;b.onclick=()=>{const rows=runDiagnostics();out.textContent=`${rows.filter(r=>r.pass).length}/${rows.length} checks passed\n`+rows.map(r=>`${r.pass?'PASS':'FAIL'} ${r.name}${r.error?' — '+r.error:''}`).join('\n');};}
