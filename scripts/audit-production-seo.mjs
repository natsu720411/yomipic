// A bounded public HTTP check, not a claim of Google indexing.
import { seoPages, canonicalPath } from '../seo-pages.js'
const origin='https://yomipic.vercel.app'
const expected=new Set(['/',...seoPages.map(canonicalPath)])
const xml=await get('/sitemap.xml')
const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname)
if(urls.length!==expected.size||new Set(urls).size!==expected.size||urls.some(path=>!expected.has(path)))throw Error('Sitemap public URL mismatch')
const priority=['/','/guide/manga/completed','/series/manga/SLAM%20DUNK','/series/manga/SPY%C3%97FAMILY','/series/novel/'+encodeURIComponent('わたしの幸せな結婚'),'/series/manga/'+encodeURIComponent('らんま1/2'),'/series/novel/'+encodeURIComponent('カフネ')]
const all=[...expected]
const week=Math.floor(Date.now()/604800000)
const rotating=Array.from({length:8},(_,i)=>all[(week*8+i)%all.length])
for(const path of new Set([...priority,...rotating])){
  const html=await get(path)
  if(!html.includes('href="'+origin+path+'"')||!/<link rel="canonical"[^>]*>/.test(html)||!/<h1[\s>]/i.test(html)||/name="robots" content="noindex/.test(html))throw Error('Incorrect public landing: '+path)
  console.log('OK',path)
}
for(const path of ['/privacy','/terms','/contact','/series/manga/yomipic-audit-unlisted-series']){
  const html=await get(path)
  if(!/name="robots" content="noindex,follow"/.test(html))throw Error('Missing server-side noindex: '+path)
  console.log('NOINDEX OK',path)
}
console.log('Sitemap:',urls.length,'unique canonical URLs; HTTP sample passed (not Google index status)')
async function get(path){
  const res=await fetch(origin+path,{signal:AbortSignal.timeout(20000),headers:{'User-Agent':'YomiPic weekly public SEO audit'}})
  if(!res.ok)throw Error(path+' HTTP '+res.status)
  return res.text()
}
