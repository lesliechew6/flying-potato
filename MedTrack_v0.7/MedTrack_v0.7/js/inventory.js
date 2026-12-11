import {recycleItem} from "./recycle.js";
import {remember} from "./input-history.js";
import {warnProfanity} from "./profanity.js";
import { dialog, numeric, toast } from "./dialogs.js";
import { createId, isValidQuantity, roundQuantity, cleanUnit } from "./utils.js";
import { saveItems } from "./storage.js";
import { addTransaction, recordAdjustment } from "./transactions.js";

export function addItem(items, details) {
    const item = {
        id: createId(),
        name: details.name.trim(),
        quantity: roundQuantity(details.quantity),
        unit: cleanUnit(details.unit),
        category: details.category,
        hidden: false,
        lowStockThreshold: roundQuantity(details.lowStockThreshold ?? 5),
        expiryDate: details.expiryDate || "",
        prescription: null,
        prescriptionVersions: [],
        transactions: []
    };

    addTransaction(item, "Opening stock", item.quantity, "Initial inventory");
    items.push(item);
    if(!saveItems(items)){items.pop();return null;}
    return item;
}

export function editItem(items,id,onDone=()=>{}) {
 const item=items.find(i=>i.id===id);if(!item)return;
 dialog('Edit item',[
 {key:'name',label:'Item name',value:item.name,max:500},{key:'quantity',label:'Quantity',value:item.quantity,numeric:true},{key:'unit',label:'Unit name',value:item.unit,max:250},{key:'category',label:'Category',value:item.category,max:250},{key:'threshold',label:'Low-stock threshold',value:item.lowStockThreshold??5,numeric:true},{key:'expiry',label:'Expiry date',type:'date',value:item.expiryDate}
 ],v=>{const q=numeric(v.quantity),t=numeric(v.threshold);if(!v.name.trim()||!v.unit.trim()||!v.category.trim())return 'Name, unit and category are required.';if(!isValidQuantity(q)||!isValidQuantity(t))return 'Quantity and threshold must be numbers from 0 to 1 trillion.';const old=structuredClone(item);Object.assign(item,{name:v.name.trim(),unit:cleanUnit(v.unit),category:v.category.trim(),lowStockThreshold:roundQuantity(t),expiryDate:v.expiry});if(old.unit.trim().toLowerCase()!==item.unit.trim().toLowerCase()){addTransaction(item,"Unit changed",0,"Previous unit: "+old.unit);delete item.forecastSettings;}recordAdjustment(item,roundQuantity(q));if(!saveItems(items)){Object.keys(item).forEach(k=>delete item[k]);Object.assign(item,old);return 'Unable to save changes. Check browser storage.';}for(const k of ['name','unit','category'])remember('inventory:'+k,v[k]);warnProfanity({name:v.name,unit:v.unit,category:v.category},toast);toast('Changes saved');onDone();},{preview:v=>isValidQuantity(numeric(v.quantity))?`Stock preview: ${v.quantity} ${v.unit}`:'Enter a valid numerical quantity.'});
}
export function removeItem(items,id,onDone=()=>{}){const item=items.find(i=>i.id===id);if(!item)return;dialog('Move to recycle bin',[],()=>{if(!recycleItem(items,id))return 'Unable to save removal. Check browser storage.';toast('Item moved to recycle bin');onDone();},{message:`Move ${item.name} and its history to the recycle bin? Stock will no longer appear in active inventory.`,button:'Move to recycle bin'});}
