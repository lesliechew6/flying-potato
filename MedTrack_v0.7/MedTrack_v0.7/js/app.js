import {setupDiagnostics} from './diagnostics.js';
import {renderForecast,renderForecastDashboard} from "./forecast-ui.js";
import {deletedItems,restoreItem} from "./recycle.js";
import {undoLastMovement} from "./transactions.js";
import {attachHistory,remember} from "./input-history.js";
import {profanityCheck,warnProfanity} from "./profanity.js";
import {attachPhotoCard} from './media.js';
import { dialog, numeric, toast } from "./dialogs.js";
import { loadItems, saveItems } from "./storage.js";
import { addItem, editItem, removeItem } from "./inventory.js";
import { applyMovement, formatHistory } from "./transactions.js";
import { getItemWarnings, getAllWarnings } from "./alerts.js";
import { isValidQuantity, roundQuantity, cleanUnit } from "./utils.js";
import { ensurePrescriptionData, savePrescription, formatPrescriptionVersion, validateSchedule, recordedSchedule } from "./prescriptions.js";

let items = loadItems();

const $ = id => document.getElementById(id);
const form = $("medicine-form");
let recentIds=[];try{recentIds=JSON.parse(localStorage.getItem('medtrack-recent-items-v1')||'[]');if(!Array.isArray(recentIds))recentIds=[];}catch{}
function viewed(item){recentIds=[item.id,...recentIds.filter(id=>id!==item.id)].slice(0,10);try{localStorage.setItem('medtrack-recent-items-v1',JSON.stringify(recentIds));}catch{}}
function jumpToItem(id){search.value='';categoryFilter.value='';warningFilter.value='';render();const card=[...list.querySelectorAll('.medicine')].find(el=>el.dataset.itemId===id);if(card){card.scrollIntoView({block:'center'});card.classList.add('search-highlight');setTimeout(()=>card.classList.remove('search-highlight'),1500);}}
function showRecycle(){const d=document.createElement('dialog');d.className='mt-dialog';const h=document.createElement('h2');h.textContent='Recycle bin';d.append(h);for(const entry of deletedItems()){const p=document.createElement('p');p.textContent=entry.item.name+' · '+new Date(entry.deletedAt).toLocaleString();d.append(p,makeButton('Restore item','',()=>{if(restoreItem(items,entry.item.id)){toast('Item restored');d.close();render();}else toast('Restore failed or item already exists.',true);}));}if(!deletedItems().length)d.append('No deleted items.');d.append(makeButton('Close','',()=>d.close()));d.onclose=()=>d.remove();document.body.append(d);d.showModal();}
function showRecent(){const d=document.createElement('dialog');d.className='mt-dialog';const h=document.createElement('h2');h.textContent='Recently viewed items';d.append(h);const recent=recentIds.map(id=>items.find(i=>i.id===id&&!i.hidden)).filter(Boolean);for(const item of recent)d.append(makeButton(item.name,'',()=>{d.close();jumpToItem(item.id);}));if(!recent.length)d.append('Open an item action to add it here.');d.append(makeButton('Close','',()=>d.close()));d.onclose=()=>d.remove();document.body.append(d);d.showModal();}

const categorySelect = $("medicine-category");
const customCategory = $("custom-category");
const list = $("medicine-list");
$("recycle-open").onclick=showRecycle;$("recent-open").onclick=showRecent;
const search = $("search");
const sortSelect = $("sort");
const categoryFilter = $("category-filter");
const warningFilter = $("warning-filter");
categoryFilter.addEventListener("change", render);
warningFilter.addEventListener("change", render);
import { enhanceFields } from "./appearance.js";
import { setupUI, renderHistory, updateCategories } from "./ui.js";
setupUI(() => items);
setupDiagnostics();
enhanceFields(form);

for(const [id,key,prop] of [['medicine-name','name','name'],['medicine-unit','unit','unit'],['custom-category','category','category']])attachHistory($(id),'inventory:'+key,{suggestions:()=>items.map(i=>i[prop]).filter(Boolean)});

categorySelect.addEventListener("change", () => {
    const isOther = categorySelect.value === "Other";
    customCategory.hidden = !isOther;
    customCategory.required = isOther;
    if (!isOther) customCategory.value = "";
});

sortSelect.value = localStorage.getItem("medtrack-sort") || "default";
sortSelect.addEventListener("change", () => {
    localStorage.setItem("medtrack-sort", sortSelect.value);
    render();
});
search.addEventListener("input", render);

form.addEventListener("submit", event => {
    event.preventDefault();

    const name = $("medicine-name").value.trim();
    const quantityText = $("medicine-quantity").value;
    const quantity = Number(quantityText);
    const unit = $("medicine-unit").value;
    const thresholdText = $("medicine-threshold").value;
    const threshold = Number(thresholdText);
    const expiryDate = $("medicine-expiry").value;
    let category = categorySelect.value;

    if (category === "Other") {
        category = customCategory.value.trim();
        if (!category || category.length > 250) {
            toast("Please enter a custom category (1–250 characters).",true);
            return;
        }
    }
    if (!name || name.length > 500 || quantityText.trim() === "" ||
        !isValidQuantity(quantity) || !unit.trim() ||
        thresholdText.trim() === "" || !isValidQuantity(threshold)) {
        toast("Enter a name, valid quantity, unit, and warning threshold.",true);
        return;
    }

    const added=addItem(items, {
        name, quantity: roundQuantity(quantity), unit: cleanUnit(unit),
        category, lowStockThreshold: roundQuantity(threshold), expiryDate
    });
    if(!added)return;
    for(const [k,v] of Object.entries({name,unit,category}))remember("inventory:"+k,v);
    warnProfanity({name,unit,category},toast);
    form.reset();
    $("medicine-unit").value = "units";
    $("medicine-threshold").value = "5";
    customCategory.hidden = true;
    customCategory.required = false;
    render();
    $("add-panel").hidden = true;
    $("add-toggle").setAttribute("aria-expanded", "false");
});

function makeButton(label, className, action) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    if (className) button.className = className;
    button.addEventListener("click", action);
    return button;
}

function makeField(labelText, type, value, name, options = {}) {
    const wrapper = document.createElement("div");
    const label = document.createElement("label");
    label.textContent = labelText;
    const input = document.createElement(type === "textarea" ? "textarea" : "input");
    if (type !== "textarea") input.type = type;
    input.name = name;
    input.value = value || "";
    if (options.maxLength) input.maxLength = options.maxLength;
    if (options.required) input.required = true;
    if (type === "textarea") input.rows = 3;
    wrapper.append(label, input);
    enhanceFields(wrapper);
    if(["source","verifiedBy"].includes(name))attachHistory(input,"inventory:"+name);
    return { wrapper, input };
}

function movementDialog(item,direction){
 const fields=[...(direction?[]:[{key:'type',label:'Movement type',options:['Received','Sold','Used','Discarded']}]),{key:'amount',label:`Quantity (${item.unit})`,value:direction?'1':'',numeric:true},{key:'note',label:'Optional note',type:'textarea',max:5000}];
 const type=v=>direction?(direction>0?'Received':'Used'):v.type;
 dialog(direction>0?'Add stock':direction<0?'Deduct stock':'Stock movement',fields,v=>{const blocked=profanityCheck({note:v.note});if(blocked)return blocked;const n=numeric(v.amount);const result=applyMovement(items,item.id,type(v),n,v.note.trim());if(!result.ok)return result.message;remember('inventory:note',v.note);warnProfanity({note:v.note},toast);toast('Stock updated');render();},{button:'Confirm',preview:v=>{const n=numeric(v.amount),next=item.quantity+(type(v)==='Received'?n:-n);return isValidQuantity(n,false)&&isValidQuantity(next)?`New stock: ${roundQuantity(next)} ${item.unit}`:'Enter a valid movement within available stock and the quantity limit.';}});
}
function updateBy(item,direction){movementDialog(item,direction);}

function renderPrescription(item) {
    ensurePrescriptionData(item);

    const section = document.createElement("details");
    section.className = "prescription-details";

    const summary = document.createElement("summary");
    summary.textContent = item.prescription ? (validateSchedule(item.prescription).ok ? "Prescription: saved" : "Prescription: saved — schedule needs review") : "Prescription: not added";
    section.appendChild(summary);

    const current = item.prescription;
    if (current) {
        const info = document.createElement("div");
        info.className = "prescription-info";

        const heading = document.createElement("h4");
        heading.textContent = `Current prescription record (Version ${current.version || 1})`;
        info.appendChild(heading);

        const addInfo = (label, value) => {
            const row = document.createElement("p");
            const strong = document.createElement("strong");
            strong.textContent = `${label}: `;
            const span = document.createElement("span");
            span.textContent = value || "Not recorded";
            row.append(strong, span);
            info.appendChild(row);
        };

        addInfo("Instructions copied from the label", current.instructions);
        addInfo("Schedule", current.scheduleType === "PRN" ? "Only when needed (PRN)" : "Regular schedule");
        addInfo("Recorded schedule", recordedSchedule(current));
        if (!validateSchedule(current).ok) {
            const warning = document.createElement("p");
            warning.className = "warning warning-out";
            warning.textContent = "Invalid saved schedule. Original amount: " + String(current.scheduleAmount ?? "") + "; unit: " + String(current.scheduleUnit ?? "") + ". Review before use.";
            info.appendChild(warning);
        }
        addInfo("Start date", current.startDate || "Not recorded");
        addInfo("End date", current.endDate || "Not recorded");
        addInfo("Information source", current.source);
        addInfo("Checked by", current.verifiedBy);
        addInfo("Date checked", current.verifiedDate);
        section.appendChild(info);
    } else {
        const empty = document.createElement("p");
        empty.className = "hint prescription-empty";
        empty.textContent = "No prescription saved. Only add one if you have the current instructions checked by a responsible adult.";
        section.appendChild(empty);
    }

    const editor = document.createElement("details");
    editor.className = "prescription-editor";
    const editorSummary = document.createElement("summary");
    editorSummary.textContent = current ? "Edit prescription information" : "Add prescription information";
    editor.appendChild(editorSummary);

    const intro = document.createElement("p");
    intro.className = "hint";
    intro.textContent = "Copy the wording from the current label or written prescription. Do not guess or change the instructions here.";
    editor.appendChild(intro);

    const editForm = document.createElement("form");
    editForm.className = "prescription-form";

    const instructions = makeField(
        "1. What do the verified instructions say?",
        "textarea",
        current?.instructions,
        "instructions",
        { required: true, maxLength: 20000 }
    );
    instructions.input.placeholder = "Copy the instructions exactly as written";
    editForm.appendChild(instructions.wrapper);
    const instructionHint = document.createElement("p");
    instructionHint.className = "hint field-hint";
    instructionHint.textContent = "This is a record only. MedTrack will not interpret the instructions or calculate doses.";
    editForm.appendChild(instructionHint);

    const scheduleWrap = document.createElement("div");
    const scheduleLabel = document.createElement("label");
    scheduleLabel.textContent = "2. When is it meant to be used?";
    const schedule = document.createElement("select");
    schedule.name = "scheduleType";
    [["Fixed", "On a regular schedule"], ["PRN", "Only when needed (PRN)"]].forEach(([value, label]) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        schedule.appendChild(option);
    });
    schedule.value = current?.scheduleType || "Fixed";
    scheduleWrap.append(scheduleLabel, schedule);
    const scheduleHint = document.createElement("p");
    scheduleHint.className = "hint field-hint";
    scheduleHint.textContent = "Choose the wording that matches the verified record. This does not tell anyone when to take it.";
    scheduleWrap.appendChild(scheduleHint);
    editForm.appendChild(scheduleWrap);

    // Optional structured schedule builder. It records adult-verified values;
    // it never calculates or interprets medication instructions.
    const builder = document.createElement("div");
    builder.className = "schedule-builder";
    const builderHeading = document.createElement("h4");
    builderHeading.textContent = "Optional: build a simple schedule sentence";
    const builderHint = document.createElement("p");
    builderHint.className = "hint field-hint";
    builderHint.textContent = "Only enter values copied and checked by a responsible adult. This is a record, not a dose calculator.";
    builder.append(builderHeading, builderHint);

    const amountField = makeField(
        "Amount recorded for the whole period",
        "text",
        current?.scheduleAmount,
        "scheduleAmount",
        { maxLength: 40 }
    );
    amountField.input.placeholder = "Enter the verified number";
    amountField.input.autocomplete = "off";
    amountField.input.inputMode = "decimal";

    const unitField = makeField(
        "Unit",
        "text",
        current?.scheduleUnit,
        "scheduleUnit",
        { maxLength: 250 }
    );
    unitField.input.placeholder = "Use the wording from the label";

    const periodWrap = document.createElement("div");
    const periodLabel = document.createElement("label");
    periodLabel.textContent = "Period";
    const period = document.createElement("select");
    period.name = "schedulePeriod";
    [["day", "Per day"], ["week", "Per week"]].forEach(([value, label]) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        period.appendChild(option);
    });
    period.value = current?.schedulePeriod === "week" ? "week" : "day";
    periodWrap.append(periodLabel, period);

    const preview = document.createElement("p");
    preview.className = "schedule-preview";
    preview.setAttribute("aria-live", "polite");
    let saveButton;
    const updatePreview = () => {
        const amount = amountField.input.value.trim();
        const unit = unitField.input.value.trim();
        const result = schedule.value === "PRN" ? { ok: true, empty: true } : validateSchedule({ scheduleType: schedule.value, scheduleAmount: amount, scheduleUnit: unit });
        preview.textContent = !result.ok ? result.message : result.empty ? "Enter an amount and unit to see a preview (optional)." : `Preview only: Take ${amount} ${unit} per ${period.value}.`;
        preview.classList.toggle("schedule-error", !result.ok);
        amountField.input.setAttribute("aria-invalid", String(!result.ok));
        if (saveButton) saveButton.disabled = !result.ok;
    };
    amountField.input.addEventListener("input", updatePreview);
    unitField.input.addEventListener("input", updatePreview);
    period.addEventListener("change", updatePreview);
    updatePreview();

    builder.append(amountField.wrapper, unitField.wrapper, periodWrap, preview);
    const toggleBuilder = () => {
        builder.hidden = schedule.value === "PRN";
        updatePreview();
    };
    schedule.addEventListener("change", toggleBuilder);
    toggleBuilder();
    editForm.appendChild(builder);

    const datesHeading = document.createElement("h4");
    datesHeading.textContent = "3. Dates (if shown on the prescription)";
    editForm.appendChild(datesHeading);
    const start = makeField("Start date", "date", current?.startDate, "startDate");
    const end = makeField("End date", "date", current?.endDate, "endDate");
    [start, end].forEach(field => editForm.appendChild(field.wrapper));

    const checkHeading = document.createElement("h4");
    checkHeading.textContent = "4. Adult check";
    editForm.appendChild(checkHeading);
    const checkHint = document.createElement("p");
    checkHint.className = "hint field-hint";
    checkHint.textContent = "A responsible adult or caregiver should compare this entry with the current label or written prescription.";
    editForm.appendChild(checkHint);

    const source = makeField("Where were the instructions checked?", "text", current?.source, "source", { required: true, maxLength: 2000 });
    source.input.placeholder = "e.g. Current medicine label or written prescription";
    const verifiedBy = makeField("Who checked the information?", "text", current?.verifiedBy, "verifiedBy", { required: true, maxLength: 500 });
    verifiedBy.input.placeholder = "Caregiver / responsible adult";
    const verifiedDate = makeField("Date checked", "date", current?.verifiedDate, "verifiedDate", { required: true });
    [source, verifiedBy, verifiedDate].forEach(field => editForm.appendChild(field.wrapper));

    const actions = document.createElement("div");
    actions.className = "prescription-form-actions";
    saveButton = document.createElement("button");
    saveButton.type = "submit";
    saveButton.textContent = current ? "Save updated record" : "Save prescription record";
    const cancelButton = makeButton("Cancel", "cancel-button", () => { editor.open = false; });
    actions.append(saveButton, cancelButton);
    editForm.appendChild(actions);
    updatePreview();

    editForm.addEventListener("submit", event => {
        event.preventDefault();
        const result = savePrescription(items, item.id, {
            instructions: instructions.input.value,
            scheduleType: schedule.value,
            scheduleAmount: schedule.value === "PRN" ? "" : amountField.input.value,
            scheduleUnit: schedule.value === "PRN" ? "" : unitField.input.value,
            schedulePeriod: period.value,
            startDate: start.input.value,
            endDate: end.input.value,
            source: source.input.value,
            verifiedBy: verifiedBy.input.value,
            verifiedDate: verifiedDate.input.value
        });
        if (!result.ok) {
            toast(result.message,true);
            return;
        }
        remember("inventory:source",source.input.value);remember("inventory:verifiedBy",verifiedBy.input.value);
        toast(`Prescription record saved. This is version ${result.item.prescription.version}.`);
        render();
        const updated = [...list.querySelectorAll(".medicine")].find(card => card.dataset.itemId === item.id);
        const updatedSection = updated?.querySelector(".prescription-details");
        if (updatedSection) updatedSection.open = true;
    });

    editor.appendChild(editForm);
    section.appendChild(editor);

    if (item.prescriptionVersions.length) {
        const history = document.createElement("details");
        history.className = "prescription-history";
        const historySummary = document.createElement("summary");
        historySummary.textContent = `Previous saved versions (${item.prescriptionVersions.length})`;
        history.appendChild(historySummary);
        [...item.prescriptionVersions].reverse().forEach(record => {
            const oldInfo = document.createElement("div");
            oldInfo.className = "prescription-version-card";
            const title = document.createElement("h4");
            title.textContent = `Version ${record.version || 1}`;
            oldInfo.appendChild(title);
            const oldInstructions = document.createElement("p");
            oldInstructions.textContent = `Instructions: ${record.instructions || "Not recorded"}`;
            const oldSchedule = document.createElement("p");
            oldSchedule.textContent = `Schedule: ${record.scheduleType === "PRN" ? "Only when needed (PRN)" : "Regular schedule"}`;
            const oldStructured = document.createElement("p");
            oldStructured.textContent = `Recorded schedule: ${recordedSchedule(record)}`;
            const oldDate = document.createElement("p");
            oldDate.textContent = `Date checked: ${record.verifiedDate || "Not recorded"}`;
            oldInfo.append(oldInstructions, oldSchedule, oldStructured, oldDate);
            if (!validateSchedule(record).ok) {
                const warning = document.createElement("p");
                warning.className = "warning warning-out";
                warning.textContent = "Invalid historical schedule (preserved): " + String(record.scheduleAmount ?? "") + " " + String(record.scheduleUnit ?? "");
                oldInfo.appendChild(warning);
            }
            history.appendChild(oldInfo);
        });
        section.appendChild(history);
    }

    return section;
}

function renderAlerts() {
    const alertList = $("alert-list");
    alertList.replaceChildren();
    const warnings = getAllWarnings(items);
    for (const type of ["low", "out", "expired", "expiring"]) $(type + "-count").textContent = warnings.filter(w => w.type === type).length;
    $("alert-count").textContent = warnings.length;

    if (!warnings.length) {
        const p = document.createElement("p");
        p.className = "all-clear";
        p.textContent = "No active inventory warnings.";
        alertList.appendChild(p);
        return;
    }
    warnings.forEach(warning => {
        const row = document.createElement("div");
        row.className = `alert-row alert-${warning.type}`;
        const strong = document.createElement("strong");
        strong.textContent = `${warning.label}: ${warning.itemName}`;
        const message = document.createElement("span");
        message.textContent = warning.message;
        row.append(strong, message);
        alertList.appendChild(row);
    });
}

function render() {
    updateCategories(items, categoryFilter);
    list.replaceChildren();
    const searchText = search.value.trim().toLowerCase();
    const sortType = sortSelect.value;
    let visibleItems = items.filter(item =>
        !item.hidden && item.name.toLowerCase().includes(searchText) &&
        (!categoryFilter.value || (item.category || "Other") === categoryFilter.value) &&
        (!warningFilter.value || (warningFilter.value === "clear" ? !getItemWarnings(item).length : getItemWarnings(item).some(w => w.type === warningFilter.value)))
    );

    if (sortType === "name") visibleItems.sort((a, b) => a.name.localeCompare(b.name));
    else if (sortType === "quantity") visibleItems.sort((a, b) => a.quantity - b.quantity);
    else if (sortType === "quantity-desc") visibleItems.sort((a, b) => b.quantity - a.quantity);

    if (visibleItems.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-message";
        empty.textContent = items.every(item => item.hidden)
            ? "No items to display. Add an item to get started, or check your hidden items."
            : "No matching items found.";
        list.appendChild(empty);
    }

    visibleItems.forEach(item => {
        const card = document.createElement("div");
        card.className = "medicine";
        card.dataset.itemId = item.id;
        card.addEventListener("click",()=>viewed(item));
        const warnings = getItemWarnings(item);
        if (warnings.some(w => w.type === "low" || w.type === "out")) card.classList.add("low-stock");

        const title = document.createElement("h3");
        title.textContent = item.name;
        title.className = "item-title";
        const category = document.createElement("p");
        category.className = "item-category";
        category.textContent = `Category: ${item.category || "Other"}`;
        const amount = document.createElement("p");
        amount.className = "stock-amount";
        amount.textContent = `${item.quantity.toLocaleString(undefined, {maximumFractionDigits: 3})} ${item.unit || "units"}`;
        card.append(title, category, amount);
        if(item.name.length>100){title.classList.add("long-item-title");const more=makeButton("Show full name", "long-name-toggle",()=>{const expanded=title.classList.toggle("expanded-name");more.textContent=expanded?"Show less":"Show full name";more.setAttribute("aria-expanded",String(expanded));});more.setAttribute("aria-expanded","false");title.after(more);}

        warnings.forEach(warning => {
            const p = document.createElement("p");
            p.className = `warning warning-${warning.type}`;
            p.textContent = `⚠ ${warning.label}: ${warning.message}`;
            card.appendChild(p);
        });

        const quantityControls = document.createElement("div");
        quantityControls.className = "quantity-controls";
        quantityControls.append(
            makeButton("−", "", () => updateBy(item, -1)),
            makeButton("+", "", () => updateBy(item, 1))
        );
        card.appendChild(quantityControls);

        const actions = document.createElement("div");
        actions.className = "item-actions";
        actions.append(
            makeButton("Edit", "edit-button", () => editItem(items,item.id,render)),
            makeButton("Stock movement", "movement-button", () => movementDialog(item,0)),
            makeButton("History", "history-button", () => dialog('Stock history',[],()=>{}, {message:`${item.name}\nCurrent stock: ${item.quantity} ${item.unit}\n\n${formatHistory(item)}`,button:'Close'})),
            makeButton("Duplicate details", "", () => dialog('Duplicate item',[{key:'name',label:'New item name',value:item.name,max:500}],v=>{if(!v.name.trim())return 'Enter a name.';const copy=addItem(items,{name:v.name,unit:item.unit,category:item.category,quantity:0,lowStockThreshold:item.lowStockThreshold,expiryDate:''});if(!copy)return 'Unable to save duplicate.';toast('Duplicate created with zero stock. Verify separately.');render();},{message:'Copies name, unit, category and threshold only. Quantity starts at zero; no prescription, expiry, photos or movements are copied.',button:'Create duplicate'})),
            makeButton("Undo last stock movement", "", () => dialog('Undo last stock movement',[],()=>{const result=undoLastMovement(items,item.id);if(!result.ok)return result.message;toast('Reversal recorded in history');render();},{message:'Reverse the last eligible stock movement by adding an audit entry. Check current physical stock first.',button:'Record reversal'})),
            makeButton("Remove", "delete-button", () => removeItem(items,item.id,render))
        );
        const menu=document.createElement("details");menu.className="item-menu";const summary=document.createElement("summary");summary.textContent="More actions ⋯";menu.append(summary,actions);card.appendChild(menu);
        card.appendChild(renderPrescription(item));
        card.appendChild(renderForecast(item,items,render));
        list.appendChild(card);
        attachPhotoCard(card,item);
    });

    $("medicine-count").textContent = items.length;
    renderHistory(items);
    renderAlerts();
    renderForecastDashboard(items,$("forecast-list"));
}

render();
