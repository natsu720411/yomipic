// A bounded public HTTP check, not a claim of Google indexing.
import { seoPages, canonicalPath, publicSeoForPath } from '../seo-pages.js'
import { editorialGuides } from '../seo-editorial.js'
import { legacyReadingAliases, recoveryRelease } from '../seo-reading-notes.js'
import { recoveryTargets, checkRecoveryHtml } from './recovery-audit.mjs'
import { GA4_MEASUREMENT_ID } from '../src/analytics.js'
const origin='https://yomipic.vercel.app'
const expected=new Set(['/',...seoPages.map(canonicalPath)])
if(process.argv.includes('--wait-for-release')){
 let ready=false
 for(let attempt=0;attempt<24;attempt++){
  try {
   if((await get('/')).includes('data-recovery-release="'+recoveryRelease+'"')){ready=true;break}
  } catch(error){console.log('Waiting for production:',error.message)}
  await new Promise(resolve=>setTimeout(resolve,5000))
 }
 if(!ready)throw Error('New reading guidance not visible on production within the verification window')
}
const xml=await get('/sitemap.xml')
const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname)
if(urls.length!==expected.size||new Set(urls).size!==expected.size||urls.some(path=>!expected.has(path)))throw Error('Sitemap public URL mismatch')
const priority=['/','/guide/manga/completed','/series/manga/SLAM%20DUNK','/series/manga/SPY%C3%97FAMILY','/series/novel/'+encodeURIComponent('わたしの幸せな結婚'),'/series/manga/'+encodeURIComponent('らんま1/2'),'/series/novel/'+encodeURIComponent('カフネ')]
const all=[...expected]
const editorialPaths=Object.keys(editorialGuides).map(p=>'/'+p)
const recoveryPaths=new Map(recoveryTargets.map(p=>[canonicalPath(publicSeoForPath('/'+p)),p]))
const aliases=new Map(Object.keys(legacyReadingAliases).map(p=>['/'+p.split('/').map(encodeURIComponent).join('/'),p]))
const week=Math.floor(Date.now()/604800000)
const rotating=Array.from({length:8},(_,i)=>all[(week*8+i)%all.length])
const candidates=[...new Set([...priority,...editorialPaths,...recoveryPaths.keys(),...aliases.keys(),...rotating])]
for(let i=0;i<candidates.length;i+=5)await Promise.all(candidates.slice(i,i+5).map(async path=>{
 const html=await get(path)
 const alias=aliases.get(path)
 if(!alias&&(!html.includes('href="'+origin+path+'"')||!/<link rel="canonical"[^>]*>/.test(html)||!/<h1[\s>]/i.test(html)||/name="robots" content="noindex/.test(html)))throw Error('Incorrect public landing: '+path)
 if(!html.includes('gtag/js?id='+GA4_MEASUREMENT_ID))throw Error('Missing measurement tag: '+path)
 if(editorialGuides[path.slice(1)]&&!html.includes('data-editorial-guide="'+path.slice(1)+'"'))throw Error('Missing editorial HTML: '+path)
 if(alias||recoveryPaths.has(path))checkRecoveryHtml(alias||recoveryPaths.get(path),html)
 console.log('OK',path)
}))
for(const path of ['/privacy','/terms','/contact','/series/manga/yomipic-audit-unlisted-series']){
 const html=await get(path)
 if(!/name="robots" content="noindex,follow"/.test(html))throw Error('Missing server-side noindex: '+path)
 console.log('NOINDEX OK',path)
}
console.log('Sitemap:',urls.length,'unique canonical URLs; HTTP sample passed (not Google index status)')
async function get(path){
 const res=await fetch(origin+path,{signal:AbortSignal.timeout(15000),headers:{'User-Agent':'YomiPic public SEO audit'}})
 if(!res.ok)throw Error(path+' HTTP '+res.status)
 if(!path.startsWith('/privacy')&&!path.startsWith('/terms')&&!path.startsWith('/contact')&&!path.includes('yomipic-audit-unlisted-series')&&/noindex/i.test(res.headers.get('x-robots-tag')||''))throw Error('Unexpected noindex header: '+path)
 return res.text()
}
