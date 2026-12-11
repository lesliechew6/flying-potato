import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
for(const file of ['smoke.mjs','forecast.mjs','consumption.mjs']){const r=spawnSync(process.execPath,[fileURLToPath(new URL(file,import.meta.url))],{stdio:'inherit'});if(r.status!==0)process.exitCode=1;}
