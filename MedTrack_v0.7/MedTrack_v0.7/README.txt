MedTrack v0.6.3 — Item editing fix
Fixed an incorrectly escaped expiry-date validation pattern that prevented saving item edits when an expiry date was present. Complete all edit prompts to save; Cancel discards changes. Storage key and appearance preferences unchanged.

MedTrack v0.6.2 modular prototype

WHAT'S NEW
- Expandable prescription section on each inventory item.
- Prescription records include verified instructions, schedule type (Fixed / PRN), start/end dates, source, verifier and verification date.
- Saving a changed prescription creates a new version and keeps the previous version for reference.
- Dashboard warnings: out of stock, low stock, expiring soon (within 30 days), and expired.
- Per-item low-stock thresholds and an optional expiry date.
- Existing stock movement history, search, sorting, custom units and decimal quantities are retained.

INSTALL / MIGRATION
1. Keep your v0.4 folder as a backup. Do not overwrite or delete it.
2. Extract this ZIP into a NEW folder.
3. Open the extracted folder in VS Code.
4. Start it using Live Server. Do not double-click index.html; JavaScript modules need a local web server.
5. To see existing inventory, use the same browser profile and same Live Server origin (same address and port) as v0.4. The storage key "medtrack-v02" is deliberately unchanged.
6. Test with fictional data first.

HOW TO USE
- Add Item: set an optional low-stock threshold (default 5) and optional expiry date.
- Edit: change the item's name, quantity, unit, threshold or expiry date.
- Prescription details: expand the section on an item, enter the verified record, and save. Each later save creates a new version.
- Previous prescription versions can be viewed from the button shown after a record has been updated.

IMPORTANT LIMITATIONS
- Data remains in this browser's localStorage. There is no login, cloud sync, or multi-device sharing yet.
- This is a prototype, not a medication decision tool. It does not calculate doses, recommend medication use, or automatically deduct stock from prescription instructions.
- Prescription information must be transcribed and checked by a responsible adult/caregiver against the current authoritative prescription or label. Do not rely on a photo or this app to identify medicine or determine instructions.
- Expiry alerts depend on the date entered by the user. This version tracks one expiry date per inventory item, not separate expiry dates for different batches.
- Low-stock warnings use a manually configured threshold; there is no usage forecasting yet.
- Use fictional test data during development. Do not enter real medication or personal health information into this prototype.
- Keep a separate backup of important data. localStorage can be cleared by the browser and is not a cloud backup.

DATA COMPATIBILITY
- Existing v0.4 items are migrated when loaded. Missing thresholds default to 5; missing expiry dates become blank; prescription fields start empty.
- Existing storage key "medtrack-v02" is retained to preserve the same-browser inventory.


V0.5.1 PRESCRIPTION FORM IMPROVEMENTS
- The prescription section now clearly says whether a record exists.
- The add/edit form is collapsed until opened.
- Instructions, schedule, dates and adult verification are explained in plain language.
- Previous versions are shown in an expandable history section instead of a long alert.
- Existing prescription records and the localStorage key are preserved.

V0.6 VISUAL REDESIGN
- Dashboard, Inventory, History and Settings navigation.
- Pastel light/dark themes; separate medtrack-theme preference.
- Dashboard counts items and warning types instead of adding unlike units.
- Inventory category/status filters and compact cards; existing prescription forms retained.
- Combined stock history for current items; deleted items retain the existing deletion behavior.
- Optional JSON backup export in Settings (no import interface yet).
- Existing storage key, schema and stock/prescription modules unchanged.
- Existing prompt-based editing and stock movements remain in this release.


v0.6.2 validation patch
- Optional fixed schedule requires both a positive decimal amount and unit, or neither.
- Amount must be at most 1,000,000,000,000 and 40 characters. This is a technical input limit, not a medical safety limit. Scientific notation is not accepted.
- Invalid existing schedules are flagged, with original values and history preserved. Correct them against the verified label.
- PRN hides and clears structured schedule fields when saving, as before.
- Storage key and inventory schema remain unchanged.


NEW IN v0.6.2 — Make It Yours
Settings > Appearance: presets, custom colours, gradients, rainbow, OLED black, system mode, corner roundness, animations and separate warning colours. Preferences use medtrack-appearance-v1 and medtrack-theme; inventory still uses medtrack-v02. Reset appearance does not reset inventory.
Date fields have a wheel-style scrollable list picker (day/month/year) plus native manual entry. The year list normally spans 1900–2100 and preserves a selected legacy year outside that range. Existing item Edit uses the original text prompts.
Quantity and schedule limits: 1 trillion; inventory retains three decimal places. The schedule amount remains limited to 40 characters. Names 500, units/categories 250, instructions 20,000, source 2,000, verifier 500, stock notes 5,000. Text entry forms display character counters; native prompts do not. Limits are technical, not medical.
Testing: JavaScript syntax and core validation/movement/prescription checks passed. Browser navigation was blocked by the test environment; interactive UI requires manual verification. Fictional test data only.

NEW IN v0.6.3 — Colours in Motion
- Themed item edit, stock movement, history and deletion dialogs; inline errors keep inputs intact. Edit also supports category and the existing date wheel.
- Theme gallery applies a complete derived palette; custom colour wheel, HEX entry, brightness, favourite swatches, named saved themes, individual colour resets and contrast warnings.
- Rainbow colours extend to inventory cards, buttons and navigation. Moving background/header gradients have adjustable duration, optional frosted glass and reduced-motion support.
- Warning colours remain independently configurable, and can be locked across presets. Inventory key and numerical/text limits unchanged.
- Limitations: colour editor supports HEX (not RGB/HSL text inputs), two gradient colours (rainbow is fixed), no theme import/export or undo/redo. No full browser verification: local navigation blocked by test environment. JavaScript syntax checks passed. Fictional data only.

v0.6.4 update
- Collapsible appearance settings and item action menus; full coordinated preset palettes, random preset selection, text size, spacing and inventory layout.
- Gradient angles with 15 degree quick picks, repeating linear/radial/conic/stripes, up to 12 extra colours. Positive integer repetition counts are stored as text; 500 or more render a solid average RGB colour. Animation is optional.
- Local wallpapers and item reference photos in IndexedDB, JPEG/PNG/WebP/GIF/AVIF, maximum 20 MB per file and 40 megapixels. Animated image playback depends on the browser. No OCR. Photos can be enlarged, removed and set as cover. Wallpaper fit and dimming; optional glass blur.
- Text JSON backups contain inventory/history and appearance settings, no image bytes. Full ZIP backups include supported local media, up to 500 MB. Restore accepts prior inventory JSON arrays and this version's own uncompressed ZIP format. Text restore retains existing local image records; full restore replaces them. Export a backup before restoring. Deleting an item does not automatically purge its photo records from local storage; orphaned photos are excluded from export.
- Local browser only. Keep the same origin and browser profile. Prototype for fictional data; no clinical validation.
- Syntax and isolated gradient/ZIP tests, not end-to-end browser verified in this environment.

v0.6.5 — usability and early PWA support
Global search (Ctrl/Cmd+K), clickable contextual help, FAQ, glass opacity 0–100%, outline settings, synchronised header, expandable long item names. Existing data keys unchanged. Warning cards, input fields and editing dialogs retain solid surfaces for readability.
Run with VS Code Live Server as before. For iPad/iPhone installation, deploy the contents of this folder to an HTTPS static host (not the ZIP itself). Open the URL in Safari > Share > Add to Home Screen. On desktop use the browser install menu. Service worker caches application files, not personal data; open online first and wait for Offline app files ready. After an update close all app tabs/windows and reopen to activate the new cache. Browser data belongs to the origin and profile; export a backup and import on the new device. Offline storage can be cleared by the browser or user; backups remain necessary. No login, sync or guaranteed reminders. Fictional test data only.

v0.6.6 — Quality of life
========================
Upgrade by exporting a full backup first, then replacing the files at the SAME deployed directory (including sw.js, index.html, style.css, and new JS modules). Keep the same origin and path for the installed PWA. Close all app tabs/windows after uploading, then reopen. If the old version persists, reload online and reopen once the new worker activates. Do not clear browser data unless you have verified a backup. Never publish private backups to a public repository.

- Independent gradient effects: linear and stripe bands flow along the angle; radial gradients can move their centre, pulse, or do both; conic gradients rotate. A perpendicular direction for infinite linear bands uses the gradient axis instead to keep motion visible. 500+ repeats still blend. Wallpaper overrides the page gradient; header synchronization is retained.
- Animation speed: 0.2–5× (0.1 increments), 1× = five seconds per cycle, quick buttons and numerical entry. Existing duration preferences migrate to the closest supported multiplier. Reduced-motion preferences are respected. Recent iOS/browser support for CSS registered custom properties is required for smooth motion; older browsers may render only a static/discrete effect.
- Previous-value menus for selected appearance fields and inventory names, units, custom categories, movement notes, source and checked-by. Last 10 unique values, up to 50 favourites per field. Existing item details may also be suggested; no automatic stock or dosage entries. History can be cleared or disabled. It is included in backups, so backups can contain private text.
- Theme history: up to 20 settled appearance snapshots; restore prior snapshots. Wallpapers are managed separately (not versioned). Existing saved themes remain available.
- Optional English profanity detection: off, warning, or block optional movement notes; basic or standard dictionary, custom allowed/blocked words. Never censors source data, never blocks medication names/units/categories, preserves hyphens, digits, underscores, and censored forms. Not a comprehensive or multilingual filter. Warning mode is the default.
- Recently viewed items (last 10), duplicate basic item details with zero stock and no copied prescription/expiry/photo/history, recycle bin with restoration of item ID and records, and undo of last eligible movement by adding a compensating movement. Recycled images are retained and included in full backups. No permanent-delete control in this release. Restore of a backup replaces active and recycled inventory.
- Mobile input sizing and date-field CSS improvements; PWA cache updated and scoped by deployment URL. Existing localStorage inventory key and media database retained.

Verification: Node 22 syntax checks and 14 dependency-free functional smoke checks (node tests/smoke.mjs). CSS stylesheet top-level parsing and cache file references checked. Actual browser UI tests were blocked by the test environment's browser policy; iOS, Android, offline upgrade and end-to-end rendering are NOT verified. Test using fictional data first. Camera/OCR, login, cloud sync and custom installation identity remain future features.

v0.6.6.1 — Basic stock forecasting and linked movement angles
Upgrade in place at the same URL, after exporting a full backup. Storage key and existing settings are unchanged. Forecast settings are stored on each item and included in existing backups. Open Stock forecast on an inventory card; configure lead time and safety reserve (whole days, 0–3650, default 0). Dashboard lists eligible estimates in reorder order. Forecasts require a verified Fixed prescription with a valid numerical schedule and identical stock/schedule units (case-insensitive). Weekly amounts are averaged over seven days. No conversion, dose advice, PRN estimate, historical extrapolation or automatic stock change. Dates are approximate calendar days, assuming unchanged stock and consumption from today. Forecasts stop at the recorded expiry or end of course; no run-out/reorder is shown beyond these limits. Check actual stock and instructions. Chart horizon 1–365 days. Prototype for fictional test data only.
Appearance > Gradients and effects: Animation direction defaults to Follow gradient angle; choose Independent angle for a custom decimal angle from 0–360. Existing explicit overrides are preserved. Radial movement exposes the linked angle when relevant; conic uses clockwise/counterclockwise rotation. Infinite linear stripes only visibly travel along their perpendicular-to-band axis; independent angles determine the projected direction, with an along-axis fallback for perpendicular movement. Speed remains 0.2x–5x.
Tests: node tests/smoke.mjs and node tests/forecast.mjs (Node 22+, no dependencies). Browser rendering, iOS and offline upgrade require device testing.

v0.7 — Stock Intelligence
-------------------------
Open an item > Stock forecast > Forecast settings. Choose Prescription (the
existing default), Historical, or Manual. All are planning estimates only;
never use this prototype to choose or change medication dosage.
Historical: select the first day of a complete 7–365 day observation period
ending yesterday. Only Used movements count; receipts, sales, discards and
stocktake adjustments do not. Reversed uses are excluded, including reversals
recorded today. Zero-use days count in the denominator. Confirm completeness,
unchanged units (including legacy entries without unit metadata), and accuracy
by typing CONFIRM. Manual: enter an observed daily rate and its source, then
confirm. Both confirmations expire at the next local calendar day. These modes
can estimate stock consumption for as-needed items, not a dosing schedule.
Forecasts assume no future deliveries or changes in use. Prescription date and
expiry boundaries still limit projection. No automatic fallback between modes.
New movement entries store units; unit changes create an audit marker and reset
forecast settings. Old movement data and the medtrack-v02 storage key remain.
Settings > Run diagnostics executes 20 pure fictional forecast checks, never
writing inventory. For all 49 automated checks: Node 22+, run
  node tests/run-all.mjs
Browser test was attempted but localhost navigation was blocked by environment
policy; actual UI, mobile Safari, PWA upgrade and offline reload remain untested.
Back up full inventory before updating at the existing app URL. Close all old
app tabs/windows to allow the service worker to activate its new cache.
