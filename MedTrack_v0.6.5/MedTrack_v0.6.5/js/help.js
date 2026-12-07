// Search indexes controls by their visible labels; help never changes inventory.
const explanations={
 'Appearance':'Choose light, dark or system appearance. Presets apply coordinated colours.',
 'Theme gallery':'Choose a complete preset palette for the app.',
 'Custom colours':'Select an interface element, then use the colour wheel or HEX input.',
 'Gradients and effects':'Change repeating colours, direction, movement and glass effects.',
 'Direction (degrees)':'Controls the direction of the gradient. Use quick angles or type a value from 0 to 360.',
 'Repetitions (positive whole number)':'Number of gradient repeats. At 500 or more, colours blend into a solid colour; the original number is retained.',
 'Extra gradient colours (HEX codes separated by commas)':'Enter up to 12 additional colours, such as #ff0000, #8000ff.',
 'Enable gradient':'Use a gradient instead of a plain page colour.',
 'Moving gradients':'Animate the gradient when motion is enabled.',
 'Animation duration (seconds)':'Time for one animation cycle. Smaller values move faster.',
 'Frosted glass':'Makes panels translucent and blurs the wallpaper behind them.',
 'Card opacity':'0% is completely transparent; 100% is solid.',
 'Glass blur':'Controls how blurry the background behind glass panels looks.',
 'Glass outline thickness':'Controls the width of the outline around glass panels.',
 'Glass outline colour':'Choose the outline colour, including black or white.',
 'Synchronise header with page background':'Use a transparent header so the page background continues behind it.',
 'Text size':'Adjust the base interface font size.',
 'Card spacing':'Adjust padding inside inventory cards.',
 'Corner roundness':'Adjust how rounded interface corners are.',
 'Enable animations':'Disable decorative motion if it distracts you.',
 'Keep warning colours when changing presets':'Retain your custom warning colours when choosing a preset.',
 'Wallpaper & background':'Upload a local image for the page background. Glass mode can help readability.',
 'Wallpaper dimming':'Darkens the wallpaper to make foreground text easier to see.',
 'Saved themes':'Save and load your own colour combinations.',
 'Quantity':'Enter the current amount of stock as a nonnegative number.',
 'Unit':'Name the measurement, for example tablets or mL. The unit name is text.',
 'Low-stock warning threshold':'A warning appears when stock is at or below this amount.',
 'Expiry date (if applicable)':'Record the expiry date from the packaging. Leave blank if it does not apply.',
 'Optional warning settings':'Set the low stock threshold and recorded expiry date.',
 'Install MedTrack':'Install the website as a home screen app. Offline access needs a successful initial load.',
 'Local data':'Text backups exclude images; full ZIP backups include them. Restore replaces inventory. Keep backups private.',
 'Stock movement history':'Shows recorded stock changes across current items.',
 'My Inventory':'Find, edit and organise items. More actions opens stock history and photo tools.',
 'Dashboard':'Summary counts and inventory warnings.',
 'Settings':'Appearance, backups and installation controls.',
 'Photos':'Open an item’s More actions menu to manage reference photos. Do not identify medication by image alone.',
 'Prescription':'Record verified instructions and review previous versions. PRN means as needed. MedTrack does not calculate doses.'
};
const aliases={ 'Repetitions (positive whole number)':'repeat stripes blend 500 chaos', 'Frosted glass':'transparent opacity blur outline wallpaper', 'Local data':'backup export import restore JSON ZIP', 'Install MedTrack':'PWA offline iPhone iPad Android home screen', 'Photos':'image picture camera gallery cover', 'Prescription':'PRN schedule version history label', 'Theme gallery':'preset rainbow colour palette', 'Direction (degrees)':'angle 15 rotate' };
function labelText(el){return [...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim()||el.getAttribute('aria-label')||'';}
function reveal(el){const page=el.closest('[data-view]');if(page)document.querySelector(`[data-page="${page.dataset.view}"]`)?.click();for(let p=el.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;el.scrollIntoView({block:'center',behavior:'auto'});el.classList.add('search-highlight');setTimeout(()=>el.classList.remove('search-highlight'),2000);const focus=el.matches('input,button,select,textarea,summary')?el:el.querySelector('input,select,textarea,button,summary');focus?.focus({preventScroll:true});}
export function setupHelp(getItems){
 const index=[];const dialog=document.createElement('dialog');dialog.className='mt-dialog help-dialog';const heading=document.createElement('h2');heading.textContent='Find anything';const input=document.createElement('input');input.type='search';input.placeholder='Search settings, inventory or help';input.setAttribute('aria-label','Search MedTrack');const results=document.createElement('div');results.className='global-results';const close=document.createElement('button');close.textContent='Close';close.onclick=()=>dialog.close();dialog.append(heading,input,results,close);document.body.append(dialog);
 const info=document.createElement('dialog');info.className='mt-dialog help-dialog';const title=document.createElement('h2'),desc=document.createElement('p'),ok=document.createElement('button');ok.textContent='Close';ok.onclick=()=>info.close();info.append(title,desc,ok);document.body.append(info);
 function showHelp(name,description){title.textContent=name;desc.textContent=description;info.showModal();}
 function register(el,name){if(!name)return;const description=explanations[name]||'';index.push({name,description,el});if(description){const b=document.createElement('button');b.type='button';b.className='info-button';b.textContent='ⓘ';b.setAttribute('aria-label','About '+name);b.title=description;b.onclick=e=>{e.preventDefault();e.stopPropagation();showHelp(name,description);};el.after(b);}}
 for(const el of document.querySelectorAll('main label,main summary,main h2,main h3'))register(el,labelText(el));
 for(const [name,selector] of [['Photos','[data-view=inventory] h2'],['Prescription','[data-view=inventory] h2']])index.push({name,description:explanations[name],el:document.querySelector(selector)});
 function render(){results.replaceChildren();const q=input.value.toLowerCase().trim();const items=getItems().filter(i=>!i.hidden).map(i=>({name:i.name,description:'Inventory · '+i.category,run:()=>{document.querySelector('[data-page=inventory]').click();document.getElementById('category-filter').value='';document.getElementById('warning-filter').value='';const search=document.getElementById('search');search.value=i.name;search.dispatchEvent(new Event('input'));const card=[...document.querySelectorAll('.medicine')].find(c=>c.dataset.itemId===i.id);if(card)reveal(card);}}));const matches=[...index,...items].filter(x=>q.split(/\s+/).every(w=>(x.name+' '+x.description+' '+(aliases[x.name]||'')).toLowerCase().includes(w))).slice(0,40);for(const x of matches){const b=document.createElement('button');b.type='button';b.className='global-result';const strong=document.createElement('strong');strong.textContent=x.name;const detail=document.createElement('small');detail.textContent=x.description||'Open matching setting';b.append(strong,detail);b.onclick=()=>{dialog.close();if(x.run)x.run();else reveal(x.el);};results.append(b);}if(!matches.length)results.textContent='No matching features or items.';}
 const open=()=>{if(!dialog.open){input.value='';render();dialog.showModal();input.focus();}};document.getElementById('global-search-open').onclick=open;input.oninput=render;document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')){e.preventDefault();open();}});
 const faq=document.createElement('details');faq.className='appearance-section';const summary=document.createElement('summary');summary.textContent='Help & FAQ';faq.append(summary);for(const [name,description] of Object.entries(explanations)){const d=document.createElement('details');const s=document.createElement('summary');s.textContent=name;const p=document.createElement('p');p.textContent=description;d.append(s,p);faq.append(d);}document.querySelector('[data-view=settings]').append(faq);
}
