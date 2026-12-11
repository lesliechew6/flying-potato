import {saveItems} from './storage.js';
export const RECYCLE_KEY='medtrack-recycle-v1';
export function deletedItems(){try{const a=JSON.parse(localStorage.getItem(RECYCLE_KEY)||'[]');return Array.isArray(a)?a:[];}catch{return [];}}
function write(a){try{localStorage.setItem(RECYCLE_KEY,JSON.stringify(a));return true;}catch{return false;}}
export function recycleItem(items,id){const index=items.findIndex(i=>i.id===id);if(index<0)return false;const old=deletedItems(),item=items[index];if(!write([...old.filter(x=>x.item.id!==id),{item,deletedAt:new Date().toISOString()}]))return false;items.splice(index,1);if(!saveItems(items)){items.splice(index,0,item);write(old);return false;}return true;}
export function restoreItem(items,id){const old=deletedItems(),entry=old.find(x=>x.item.id===id);if(!entry||items.some(i=>i.id===id))return false;items.push(entry.item);if(!saveItems(items)){items.pop();return false;}if(!write(old.filter(x=>x.item.id!==id))){items.pop();saveItems(items);return false;}return true;}
