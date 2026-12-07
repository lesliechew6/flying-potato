import { createId, roundQuantity, isValidQuantity } from "./utils.js";
import { saveItems } from "./storage.js";

export function addTransaction(item, type, change, note = "") {
    if (!Array.isArray(item.transactions)) item.transactions = [];

    item.transactions.push({
        id: createId(),
        type,
        change: roundQuantity(change),
        note,
        date: new Date().toISOString()
    });
}

export function applyMovement(items, itemId, type, amount, note = "") {
    const item = items.find(entry => entry.id === itemId);
    if (!item) return { ok: false, message: "Item not found." };

    if (!isValidQuantity(amount, false)) {
        return { ok: false, message: "Enter a positive quantity up to 1,000,000,000,000." };
    }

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
        return `${date}\n${entry.type}: ${sign}${entry.change} ${item.unit || "units"}` +
            (entry.note ? `\nNote: ${entry.note}` : "");
    }).join("\n\n");
}
