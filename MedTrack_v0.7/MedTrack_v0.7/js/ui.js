import {setupProfanity} from "./profanity.js";
import {setupHelp} from './help.js';
import {setupBackups} from './backups.js';
import {setupWallpaper} from './media.js';
import { setupAppearance } from "./appearance.js";
// Presentation only: no changes to the inventory schema.
export function setupUI(getItems) {
    const tabs = [...document.querySelectorAll('[data-page]')];
    const addPanel = document.getElementById('add-panel');
    const addToggle = document.getElementById('add-toggle');
    for (const tab of tabs) tab.addEventListener('click', () => {
        for (const page of document.querySelectorAll('[data-view]')) page.hidden = page.dataset.view !== tab.dataset.page || page === addPanel;
        addPanel.hidden = true;
        addToggle.setAttribute('aria-expanded', 'false');
        for (const other of tabs) other.removeAttribute('aria-current');
        tab.setAttribute('aria-current', 'page');
    });
    addToggle.addEventListener('click', () => {
        addPanel.hidden = !addPanel.hidden;
        addToggle.setAttribute('aria-expanded', String(!addPanel.hidden));
        if (!addPanel.hidden) document.getElementById('medicine-name').focus();
    });
    setupAppearance();
    setupWallpaper(document.getElementById('appearance-controls'));
    setupBackups(getItems);
    setupProfanity(document.getElementById("appearance-controls"));
    setupHelp(getItems);
}
export function updateCategories(items, select) {
    const previous = select.value;
    const categories = [...new Set(items.filter(i => !i.hidden).map(i => i.category || 'Other'))].sort();
    select.replaceChildren(new Option('All categories', ''), ...categories.map(c => new Option(c,c)));
    select.value = categories.includes(previous) ? previous : '';
}
export function renderHistory(items) {
    const list = document.getElementById('history-list');
    list.replaceChildren();
    const entries = items.flatMap(item => (item.transactions || []).map(t => ({...t, item}))).sort((a,b) => new Date(b.date) - new Date(a.date));
    if (!entries.length) { const p = document.createElement('p'); p.className = 'empty-message'; p.textContent = 'No stock movements recorded yet.'; list.append(p); }
    for (const entry of entries) {
        const row = document.createElement('article'); row.className = 'history-row';
        const title = document.createElement('strong'); title.textContent = entry.item.name;
        const movement = document.createElement('p'); movement.textContent = `${entry.type}: ${entry.change > 0 ? '+' : ''}${entry.change} ${entry.item.unit || 'units'}`;
        const date = document.createElement('small'); date.textContent = new Date(entry.date).toLocaleString();
        row.append(title, movement, date);
        if (entry.note) { const note = document.createElement('p'); note.className = 'hint'; note.textContent = entry.note; row.append(note); }
        list.append(row);
    }
}
