// Run with Node 22+: node tests/smoke.mjs (no dependencies)
import assert from 'node:assert/strict';
import {gradientValue,motionValues} from '../js/gradients.js';
import {detectProfanity} from '../js/profanity.js';
import {remember,historyEnabled} from '../js/input-history.js';
import {recycleItem,restoreItem,deletedItems} from '../js/recycle.js';
import {applyMovement,undoLastMovement} from '../js/transactions.js';
import {loadItems,saveItems,STORAGE_KEY} from '../js/storage.js';
const data=new Map();globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
const colors=['#ff0000','#0000ff'];let checks=0;
function check(name,fn){fn();checks++;console.log('PASS '+name);}
check('linear at 175°, 180° and 0° uses animated stop coordinates',()=>{for(const a of [175,180,0]){const v=gradientValue(colors,a,'1','linear',{moving:true});assert(v.includes(a+'deg'));assert(v.includes('--mt-phase'));assert(motionValues(a,'follow','1').phase===100);}});
check('stripe flow preserves repeat count',()=>assert(gradientValue(colors,90,'2','stripes',{moving:true}).includes('25%')));
check('radial centre movement and pulsing',()=>{const v=gradientValue(colors,90,'1','radial',{moving:true,x:20,y:60,radialMode:'both'});assert(v.includes('20% + var(--mt-x'));assert(v.includes('--mt-phase'));assert(!gradientValue(colors,90,'1','radial',{moving:true,radialMode:'pulse'}).includes('--mt-x'));assert(!gradientValue(colors,90,'1','radial',{moving:true,radialMode:'move'}).includes('--mt-phase'));});
check('conic rotates, static conic remains static',()=>{assert(gradientValue(colors,90,'1','conic',{moving:true}).includes('--mt-rotation'));assert(!gradientValue(colors,90,'1','conic').includes('--mt-rotation'));});
check('500 and extremely long repeat counts blend',()=>{for(const n of ['500','000500','999999999999999999999999999999999999999999'])assert.equal(gradientValue(colors,0,n),'#800080');assert(gradientValue(colors,0,'499').startsWith('repeating'));});
check('direction reverse and perpendicular fallback',()=>{assert.equal(motionValues(180,'0','1').phase,-100);assert.equal(motionValues(180,'90','1').perpendicular,true);});
const settings={mode:'warn',level:'standard',allow:'',block:''};
check('filter catches ordinary, capital and stretched profanity',()=>{for(const v of ['fuck','FUCK','fuuuuuuck','shit!','fucking'])assert(detectProfanity(v,settings).length);});
check('filter allows medical/anatomical and censored words',()=>{for(const v of ['fuc-k','d1ck','t3sticles','cocaine','testicles','penis','gay','Scunthorpe','classical','WEREGAYASF--K','f__k'])assert.equal(detectProfanity(v,settings).length,0);});
check('custom allowlist, blocklist and off mode',()=>{assert.equal(detectProfanity('fuck',{...settings,allow:'fuck'}).length,0);assert(detectProfanity('banana',{...settings,block:'banana'}).length);assert.equal(detectProfanity('fuck',{...settings,mode:'off'}).length,0);});
check('history deduplicates and retains latest ten',()=>{for(let i=0;i<15;i++)remember('inventory:name','Item '+i);remember('inventory:name','Item 10');const h=JSON.parse(data.get('medtrack-input-history-v1'))['inventory:name'];assert.equal(h.recent.length,10);assert.equal(h.recent[0],'Item 10');assert.equal(new Set(h.recent).size,10);});
check('history opt out',()=>{data.set('medtrack-input-history-enabled','off');assert.equal(historyEnabled(),false);remember('inventory:unit','tablet');assert(!JSON.parse(data.get('medtrack-input-history-v1'))['inventory:unit']);});
const item={id:'test',name:'Test',quantity:20,unit:'tablets',category:'Medicine',hidden:false,lowStockThreshold:5,expiryDate:'',prescription:{instructions:'Exact label'},prescriptionVersions:[],transactions:[]};const items=[item];
check('inventory storage key unchanged',()=>{assert.equal(STORAGE_KEY,'medtrack-v02');assert(saveItems(items));assert.deepEqual(loadItems(),items);});
check('movement and auditable undo',()=>{assert(applyMovement(items,'test','Used',3,'test').ok);assert.equal(item.quantity,17);assert(undoLastMovement(items,'test').ok);assert.equal(item.quantity,20);assert.equal(item.transactions.length,2);assert.equal(item.transactions[1].type,'Undo movement');assert(!undoLastMovement(items,'test').ok);});
check('recycle/restore preserves ID, history and prescription',()=>{assert(recycleItem(items,'test'));assert.equal(items.length,0);assert.equal(deletedItems()[0].item.prescription.instructions,'Exact label');assert(restoreItem(items,'test'));assert.equal(items[0].id,'test');assert.equal(items[0].transactions.length,2);assert.equal(deletedItems().length,0);});
console.log(`${checks} checks passed.`);
