import { createId, roundQuantity, isValidQuantity } from "./utils.js";
import { saveItems } from "./storage.js";

export function addTransaction(item, type, change, note = "") {
    if (!Array.isArray(item.transactions)) item.transactions = [];

    item.transactions.push({
        id: createId(),
        type,
        change: roundQuantity(change),
        note,
        unit: item.unit,
        date: new Date().toISOString()
    });
}

export function applyMovement(items, itemId, type, amount, note = "") {
    const item = items.find(entry => entry.id === itemId);
    if (!item) return { ok: false, message: "Item not found." };

    if (!isValidQuantity(amount, false)) {
        return { ok: false, message: "Enter a positive quantity up to 1,000,000,000,000." };
    }

    if (!["Received","Sold","Used","Discarded"].includes(type)) return {ok:false,message:"Invalid movement type."};
    if(roundQuantity(amount)<=0)return {ok:false,message:"Quantity must round to at least 0.001."};
    const multiplier = type === "Received" ? 1 : -1;
    const newQuantity = roundQuantity(item.quantity + amount * multiplier);

    if (newQuantity < 0) {
        return { ok: false, message: "Not enough stock for this movement." };
    }
    if (!isValidQuantity(newQuantity)) {
        return { ok: false, message: "Stock cannot exceed 1,000,000,000,000." };
    }

    const previous = item.quantity;
    const previousTransactions = [...(item.transactions || [])];
    item.quantity = newQuantity;
    addTransaction(item, type, amount * multiplier, note);
    if (!saveItems(items)) { item.quantity = previous; item.transactions = previousTransactions; return {ok:false,message:"Unable to save stock movement. Check browser storage."}; }
    return { ok: true, item };
}

export function recordAdjustment(item, newQuantity) {
    const difference = roundQuantity(newQuantity - item.quantity);
    if (difference !== 0) {
        addTransaction(item, "Stocktake adjustment", difference,
            "Quantity manually adjusted");
        item.quantity = newQuantity;
    }
}

export function formatHistory(item) {
    const history = [...(item.transactions || [])].reverse();
    if (!history.length) return "No stock history available.";

    return history.map(entry => {
        const date = new Date(entry.date).toLocaleString();
        const sign = entry.change > 0 ? "+" : "";
        return `${date}\n${entry.type}: ${sign}${entry.change} ${entry.unit || item.unit || "units"}` +
            (entry.note ? `\nNote: ${entry.note}` : "");
    }).join("\n\n");
}

// Undo the last eligible movement by recording its inverse; keep the audit trail.
export function undoLastMovement(items,id){const item=items.find(i=>i.id===id),last=item?.transactions?.at(-1);if(!last||!['Received','Sold','Used','Discarded','Stocktake adjustment'].includes(last.type))return {ok:false,message:'No eligible last movement to undo.'};const next=roundQuantity(item.quantity-last.change);if(!isValidQuantity(next))return {ok:false,message:'Undo would put stock outside allowed limits.'};const previous=item.quantity;item.quantity=next;addTransaction(item,'Undo movement',-last.change,'Reversal of '+last.type+' · '+last.id);item.transactions.at(-1).reversesId=last.id;if(!saveItems(items)){item.quantity=previous;item.transactions.pop();return {ok:false,message:'Unable to save undo.'};}return {ok:true};}
