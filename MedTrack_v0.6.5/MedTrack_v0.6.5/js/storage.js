import { createId, roundQuantity } from "./utils.js";

export const STORAGE_KEY = "medtrack-v02";

export function loadItems() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const data = saved ? JSON.parse(saved) : [];
        if (!Array.isArray(data)) return [];

        let changed = false;
        const items = data.map(item => {
            const migrated = { ...item };

            if (!Array.isArray(migrated.transactions)) {
                migrated.transactions = [{
                    id: createId(), type: "Opening stock",
                    change: Number(migrated.quantity) || 0,
                    note: "Imported from previous inventory",
                    date: new Date().toISOString()
                }];
                changed = true;
            }
            if (typeof migrated.unit !== "string" || !migrated.unit.trim()) {
                migrated.unit = "units"; changed = true;
            }
            if (typeof migrated.hidden !== "boolean") {
                migrated.hidden = false; changed = true;
            }
            if (typeof migrated.lowStockThreshold !== "number" ||
                !Number.isFinite(migrated.lowStockThreshold) ||
                migrated.lowStockThreshold < 0) {
                migrated.lowStockThreshold = 5; changed = true;
            }
            if (typeof migrated.expiryDate !== "string") {
                migrated.expiryDate = ""; changed = true;
            }
            if (!migrated.prescription || typeof migrated.prescription !== "object") {
                migrated.prescription = null; changed = true;
            }
            if (!Array.isArray(migrated.prescriptionVersions)) {
                migrated.prescriptionVersions = []; changed = true;
            }

            migrated.quantity = roundQuantity(Number(migrated.quantity) || 0);
            return migrated;
        });

        if (changed) saveItems(items);
        return items;
    } catch (error) {
        console.error("Could not load inventory:", error);
        storageNotice("The saved inventory could not be read. Check the browser console before making changes.");
        return [];
    }
}

export function saveItems(items) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        return true;
    } catch (error) {
        console.error("Could not save inventory:", error);
        storageNotice("Could not save inventory. Your browser storage may be full or unavailable.");
        return false;
    }
}

function storageNotice(message){const p=document.createElement("p");p.className="mt-toast mt-error";p.setAttribute("role","alert");p.textContent=message;document.body.append(p);}
