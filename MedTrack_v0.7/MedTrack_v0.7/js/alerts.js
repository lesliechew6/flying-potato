const EXPIRING_SOON_DAYS = 30;

function dateAtLocalMidnight(dateString) {
    if (!dateString) return null;
    const parts = dateString.split("-").map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    return Number.isNaN(date.getTime()) ? null : date;
}

export function getItemWarnings(item, today = new Date()) {
    const warnings = [];
    const quantity = Number(item.quantity) || 0;
    const threshold = Number.isFinite(Number(item.lowStockThreshold))
        ? Number(item.lowStockThreshold) : 5;

    if (quantity <= 0) {
        warnings.push({ type: "out", label: "Out of stock", message: "Quantity is zero." });
    } else if (quantity <= threshold) {
        warnings.push({ type: "low", label: "Low stock", message: `At or below the warning threshold (${threshold} ${item.unit || "units"}).` });
    }

    const expiry = dateAtLocalMidnight(item.expiryDate);
    if (expiry) {
        const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const days = Math.round((expiry - todayDate) / 86400000);
        if (days < 0) {
            warnings.push({ type: "expired", label: "Expired", message: `Recorded expiry date passed ${Math.abs(days)} day(s) ago.` });
        } else if (days <= EXPIRING_SOON_DAYS) {
            warnings.push({ type: "expiring", label: "Expiring soon", message: days === 0 ? "Recorded expiry date is today." : `Recorded expiry date is in ${days} day(s).` });
        }
    }
    return warnings;
}

export function getAllWarnings(items) {
    return items.flatMap(item => getItemWarnings(item).map(warning => ({
        ...warning, itemId: item.id, itemName: item.name
    })));
}

export function isLowStock(item) {
    return Number(item.quantity) <= (Number.isFinite(Number(item.lowStockThreshold))
        ? Number(item.lowStockThreshold) : 5);
}
