export function gradientValue(colors, angle=120, repetitions='1', style='linear', options={}) {
 const stops=colors.filter(c=>/^#[0-9a-f]{6}$/i.test(c)); if(stops.length<2)return '#987acb';
 const n=String(repetitions).replace(/^0+/,'');
 if(!/^\d+$/.test(n))return stops[0];
 if(n.length>3||Number(n)>=500)return '#'+[1,3,5].map(i=>Math.round(stops.reduce((s,c)=>s+parseInt(c.slice(i,i+2),16),0)/stops.length).toString(16).padStart(2,'0')).join('');
 const r=Number(n),a=Number(angle)||0,cycle=[...stops,stops[0]], moving=!!options.moving;
 const pos=(v,unit,shift)=>moving&&shift?`calc(${v}${unit} + var(${shift}, 0%))`:`${v}${unit}`;
 if(style==='radial'){
  const x=Number(options.x??50),y=Number(options.y??50), center=moving&&options.radialMode!=='pulse'?`calc(${x}% + var(--mt-x, 0%)) calc(${y}% + var(--mt-y, 0%))`:`${x}% ${y}%`;
  return `repeating-radial-gradient(${options.shape==='ellipse'?'ellipse':'circle'} at ${center},${cycle.map((c,i)=>`${c} ${pos(i*100/(cycle.length-1)/r,'%',options.radialMode==='move'?null:'--mt-phase')}`).join(',')})`;
 }
 if(style==='conic')return `repeating-conic-gradient(from ${moving?`calc(${a}deg + var(--mt-rotation, 0deg))`:a+'deg'} at ${Number(options.x??50)}% ${Number(options.y??50)}%,${cycle.map((c,i)=>`${c} ${i*360/(cycle.length-1)/r}deg`).join(',')})`;
 const shift=moving?'--mt-phase':null;
 const bands=style==='stripes'?stops.flatMap((c,i)=>[`${c} ${pos(i*100/stops.length/r,'%',shift)}`,`${c} ${pos((i+1)*100/stops.length/r,'%',shift)}`]):cycle.map((c,i)=>`${c} ${pos(i*100/(cycle.length-1)/r,'%',shift)}`);
 return `repeating-linear-gradient(${a}deg,${bands.join(',')})`;
}
export function motionValues(angle,direction,repetitions,style,radialMode){
 const a=Number(angle)*Math.PI/180, d=(direction==='follow'?Number(angle):Number(direction))*Math.PI/180;
 const projection=Math.cos(d-a); const sign=projection<0?-1:1;
 // A perpendicular translation of infinite linear bands is invisible; use along-axis fallback.
 const phase=100/Math.max(1,Math.min(499,Number(repetitions)||1));
 return {phase:phase*sign,x:Math.sin(d)*25,y:-Math.cos(d)*25,rotation:360/Math.max(1,Math.min(499,Number(repetitions)||1)),perpendicular:Math.abs(projection)<.001};
}
