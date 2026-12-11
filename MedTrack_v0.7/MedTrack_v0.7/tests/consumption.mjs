import {runDiagnostics} from '../js/diagnostics.js';
const rows=runDiagnostics();for(const r of rows)console.log(`${r.pass?'PASS':'FAIL'} ${r.name}${r.error?' — '+r.error:''}`);console.log(`${rows.filter(r=>r.pass).length}/${rows.length} checks passed.`);if(rows.some(r=>!r.pass))process.exitCode=1;
