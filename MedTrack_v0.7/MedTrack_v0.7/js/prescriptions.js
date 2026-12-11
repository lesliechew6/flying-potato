import { createId } from "./utils.js";
import { saveItems } from "./storage.js";

// Technical input bounds only; these do not establish a medically safe dose.
export const MAX_SCHEDULE_AMOUNT = 1000000000000;
export function validateSchedule(data) {
    const amount = String(data.scheduleAmount ?? "").trim();
    const unit = String(data.scheduleUnit ?? "").trim();
    if (!amount && !unit) return { ok: true, empty: true };
    if (data.scheduleType === "PRN") return { ok: false, message: "An as-needed record must not contain a fixed schedule." };
    if (!/^(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)$/.test(amount) || amount.length > 40 || !Number.isFinite(Number(amount)) || Number(amount) <= 0 || Number(amount) > MAX_SCHEDULE_AMOUNT) {
        return { ok: false, message: "Enter a valid decimal number greater than zero and no more than 1,000,000,000,000 (technical limit)." };
    }
    if (!unit) return { ok: false, message: "Enter the unit from the verified label, or leave both schedule fields blank." };
    return { ok: true, empty: false };
}

export function recordedSchedule(record) {
    const result = validateSchedule(record);
    if (!result.ok) return "Invalid saved schedule — review against the verified label.";
    return result.empty ? "Not recorded" : `Take ${record.scheduleAmount} ${record.scheduleUnit} per ${record.schedulePeriod || "day"}`;
}

function cleanPrescription(data) {
    return {
        instructions: String(data.instructions || "").trim().slice(0, 20000),
        scheduleType: data.scheduleType === "PRN" ? "PRN" : "Fixed",
        scheduleAmount: String(data.scheduleAmount || "").trim().slice(0, 40),
        scheduleUnit: String(data.scheduleUnit || "").trim().slice(0, 250),
        schedulePeriod: data.schedulePeriod === "week" ? "week" : "day",
        startDate: data.startDate || "",
        endDate: data.endDate || "",
        source: String(data.source || "").trim().slice(0, 2000),
        verifiedBy: String(data.verifiedBy || "").trim().slice(0, 500),
        verifiedDate: data.verifiedDate || ""
    };
}

export function ensurePrescriptionData(item) {
    if (!item.prescription || typeof item.prescription !== "object") {
        item.prescription = null;
    }
    if (!Array.isArray(item.prescriptionVersions)) {
        item.prescriptionVersions = [];
    }
}

export function savePrescription(items, itemId, details) {
    const item = items.find(entry => entry.id === itemId);
    if (!item) return { ok: false, message: "Item not found." };

    const validation = validateSchedule(details);
    if (!validation.ok) return validation;
    const next = cleanPrescription(details);
    if (!next.instructions) {
        return { ok: false, message: "Enter the verified prescription instructions, or leave the prescription blank." };
    }
    if (next.startDate && next.endDate && next.endDate < next.startDate) {
        return { ok: false, message: "The end date cannot be earlier than the start date." };
    }
    if (!next.source) {
        return { ok: false, message: "Enter the source of the instructions (for example, the current prescription label)." };
    }
    if (!next.verifiedDate || !next.verifiedBy) {
        return { ok: false, message: "Enter who verified this information and the verification date." };
    }

    ensurePrescriptionData(item);
    const previous = item.prescription;
    const previousVersions = [...item.prescriptionVersions];
    const version = previous ? (Number(previous.version) || 1) + 1 : 1;

    if (previous) {
        item.prescriptionVersions.push({
            ...previous,
            archivedAt: new Date().toISOString()
        });
    }

    item.prescription = {
        ...next,
        version,
        updatedAt: new Date().toISOString()
    };
    if(!saveItems(items)){item.prescription=previous;item.prescriptionVersions=previousVersions;return {ok:false,message:"Unable to save prescription."};}
    return { ok: true, item };
}

export function formatPrescriptionVersion(record) {
    const schedule = record.scheduleType === "PRN" ? "As needed (PRN)" : "Fixed schedule";
    return [
        `Version ${record.version || 1}`,
        `Instructions: ${record.instructions}`,
        `Schedule type: ${schedule}`,
        `Recorded schedule: ${recordedSchedule(record)}`,
        `Start: ${record.startDate || "Not recorded"}`,
        `End: ${record.endDate || "Not recorded"}`,
        `Source: ${record.source || "Not recorded"}`,
        `Verified by: ${record.verifiedBy || "Not recorded"}`,
        `Verified date: ${record.verifiedDate || "Not recorded"}`
    ].join("\\n");
}
