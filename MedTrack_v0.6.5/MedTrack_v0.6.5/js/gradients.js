export function gradientValue(colors, angle=120, repetitions='1', style='linear') {
 const stops=colors.filter(c=>/^#[0-9a-f]{6}$/i.test(c)); if(stops.length<2)return '#987acb';
 const n=String(repetitions).replace(/^0+/,'');
 if(!/^\d+$/.test(n))return stops[0];
 if(n.length>3||Number(n)>=500){return '#'+[1,3,5].map(i=>Math.round(stops.reduce((s,c)=>s+parseInt(c.slice(i,i+2),16),0)/stops.length).toString(16).padStart(2,'0')).join('');}
 const r=Number(n),a=Number(angle)||0,cycle=[...stops,stops[0]];
 if(style==='radial')return `repeating-radial-gradient(circle,${cycle.map((c,i)=>`${c} ${i*100/(cycle.length-1)/r}%`).join(',')})`;
 if(style==='conic')return `repeating-conic-gradient(from ${a}deg,${cycle.map((c,i)=>`${c} ${i*360/(cycle.length-1)/r}deg`).join(',')})`;
 const bands=style==='stripes'?stops.flatMap((c,i)=>[`${c} ${i*100/stops.length/r}%`,`${c} ${(i+1)*100/stops.length/r}%`]):cycle.map((c,i)=>`${c} ${i*100/(cycle.length-1)/r}%`);
 return `repeating-linear-gradient(${a}deg,${bands.join(',')})`;
}
