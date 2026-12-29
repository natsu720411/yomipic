import test from 'node:test'
import assert from 'node:assert/strict'
import { editorialGuides } from '../seo-editorial.js'
import { readingNotes, legacyReadingAliases, recoveryRelease } from '../seo-reading-notes.js'
import { recoveryTargets, checkRecoveryHtml } from '../scripts/recovery-audit.mjs'
import { publicSeoForPath, canonicalPath, seoPages } from '../seo-pages.js'

test('50 recovery pages are existing canonical routes with original targeted content',()=>{
 assert.equal(recoveryTargets.length,50)
 assert.equal(new Set(recoveryTargets).size,50)
 const titles=new Set(), descriptions=new Set()
 for(const path of recoveryTargets){
  const page=publicSeoForPath('/'+path)
  assert.ok(page,path)
  assert.ok(page.modified>=recoveryRelease,path)
  assert.ok(!titles.has(page.title),path)
  assert.ok(!descriptions.has(page.description),path)
  titles.add(page.title);descriptions.add(page.description)
  const note=readingNotes[path]
  if(note){
   assert.ok(note.copy.length>=65,path)
   for(const [target,label] of note.links){
    assert.ok(publicSeoForPath('/'+target),target)
    assert.notEqual(target,path)
    assert.ok(label)
   }
   if(note.source)assert.match(note.source[1],/^https:\/\//)
  } else assert.ok(editorialGuides[path].picks.length===3,path)
 }
})
test('historical spelling resolves to the same canonical page without a new sitemap entry',()=>{
 for(const [alias,target] of Object.entries(legacyReadingAliases)){
  const page=publicSeoForPath('/'+alias)
  assert.equal(page,publicSeoForPath('/'+target))
  assert.equal(canonicalPath(page),'/series/manga/'+encodeURIComponent('アカメが斬る！'))
  assert.ok(!seoPages.some(p=>p.path===alias))
 }
})
test('recovery HTML check rejects noindex, mismatched canonical and missing page content',()=>{
 const path='series/manga/アカメが斬る!'
 const ok='<link rel="canonical" href="https://yomipic.vercel.app'+canonicalPath(publicSeoForPath('/'+path))+'"><meta name="description" content="test"><h1>作品</h1><section data-reading-note="series/manga/アカメが斬る！"></section>'
 assert.doesNotThrow(()=>checkRecoveryHtml(path,ok))
 assert.throws(()=>checkRecoveryHtml(path,ok+'<meta name="robots" content="noindex,follow">'))
 assert.throws(()=>checkRecoveryHtml(path,ok.replace('https://yomipic.vercel.app','https://invalid.example')))
 assert.throws(()=>checkRecoveryHtml(path,ok.replace('data-reading-note','data-invalid')))
})
