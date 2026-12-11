export const MAX_QUANTITY = 1_000_000_000_000;

export function createId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export function isValidQuantity(value, allowZero = true) {
    return Number.isFinite(value) &&
        (allowZero ? value >= 0 : value > 0) &&
        value <= MAX_QUANTITY;
}

export function roundQuantity(value) {
    return Math.round((value + Number.EPSILON) * 1000) / 1000;
}

export function cleanUnit(value) {
    return value.trim().slice(0, 250) || "units";
}
