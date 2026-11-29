import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
fs.rmSync('build', {recursive:true,force:true});
const result=spawnSync(process.execPath,['node_modules/react-scripts/scripts/build.js'],{stdio:'inherit',env:{...process.env,GENERATE_SOURCEMAP:'false'}});
if(result.status!==0) process.exit(result.status||1);
const generated=spawnSync(process.execPath,['scripts/generate-site.mjs','--production'],{stdio:'inherit'});
if(generated.status!==0) {fs.rmSync('build',{recursive:true,force:true});process.exit(generated.status||1);}
