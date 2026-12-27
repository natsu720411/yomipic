// Check the complete initial app graph (entry plus immediately imported App).
// Discover hashed filenames via Vite's build manifest rather than relying on filenames.
import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
const manifest=JSON.parse(fs.readFileSync('dist/.vite/manifest.json','utf8'))
const entry=Object.keys(manifest).find(k=>manifest[k].isEntry)
const app=Object.keys(manifest).find(k=>manifest[k].name==='App'&&manifest[k].isDynamicEntry)
if(!entry||!app)throw Error('Missing application chunks')
const files=new Set()
const visited=new Set()
function add(key){if(visited.has(key))return;visited.add(key);const chunk=manifest[key];if(!chunk)throw Error('Missing manifest key '+key);if(chunk.file.endsWith('.js'))files.add(chunk.file);for(const dep of chunk.imports||[])add(dep)}
add(entry);add(app)
const totals=[...files].reduce((acc,file)=>{const data=fs.readFileSync('dist/'+file);return [acc[0]+data.length,acc[1]+gzipSync(data).length]},[0,0])
console.log('Initial app JS (all static dependencies):',totals[0],'bytes; gzip:',totals[1],'bytes')
if(totals[0]>800000||totals[1]>235000)throw Error('Initial JS budget exceeded')
if([...files].some(file=>/DiscoveryPanel|LegalPage/.test(file)))throw Error('Deferred chunks are loaded eagerly')
