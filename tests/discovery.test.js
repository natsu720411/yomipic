import test from 'node:test'
import assert from 'node:assert/strict'
import { matchingWorks, rankBySeeds, tasteOverlap, estimatedTotal, swipeDirection, groupEditions, normalizeDiscovery } from '../src/discovery.js'
import { mangaCatalog, mangaCatalogGroups, mangaDiscoveryThemes } from '../manga-catalog-data.js'
import sitemap from '../api/sitemap.js'
const works=[
 {title:'ＡＬＰＨＡ',author:'山田',tags:['school','hidden'],completed:true,searchText:'学園 山田'},
 {title:'Beta',author:'山田',tags:['school','hidden','battle'],completed:true},
 {title:'Gamma',author:'田中',tags:['battle'],completed:false},
 {title:'Delta',author:'田中',tags:['school'],completed:false},
 {title:'Unclassified',tags:[]}
]
test('normalizes case, full width and kana',()=>assert.equal(normalizeDiscovery('ＡＢＣ・ひらがな'),'abcヒラガナ'))
test('exact title outranks generic author and preserves original objects',()=>assert.equal(matchingWorks(works,'alpha')[0],works[0]))
test('searches multiword title plus author',()=>assert.equal(matchingWorks(works,'Beta 山田')[0],works[1]))
test('empty text does not match every title',()=>assert.deepEqual(matchingWorks(works,'  '),[]))
test('multi-seed ranking excludes seeds and classless entries',()=>assert.deepEqual(rankBySeeds(works,['ＡＬＰＨＡ','Gamma']).map(w=>w.title),['Beta','Delta']))
test('blocked, completed and exclusion filters are respected',()=>{
 assert.deepEqual(rankBySeeds(works,['ＡＬＰＨＡ'],{blocked:new Set(['Beta'])}).map(w=>w.title),['Delta'])
 assert.deepEqual(rankBySeeds(works,['ＡＬＰＨＡ'],{completedOnly:true,excluded:['battle']}),[])
 assert.deepEqual(rankBySeeds(works,['ＡＬＰＨＡ'],{included:['school'],excluded:['battle']}).map(w=>w.title),['Delta'])
})
test('unclassified seed does not invent similarities',()=>assert.deepEqual(rankBySeeds(works,['Unclassified']),[]))
test('friend taste distinguishes zero from unknown',()=>{
 assert.equal(tasteOverlap(works,['ＡＬＰＨＡ'],['Gamma']).percent,0)
 assert.equal(tasteOverlap(works,['ＡＬＰＨＡ'],['Beta']).percent,67)
 assert.equal(tasteOverlap(works,['Unclassified'],['Beta']).percent,null)
})
test('estimates all volumes only with valid inputs',()=>{
 assert.equal(estimatedTotal(10,550),5500)
 assert.equal(estimatedTotal(10,''),null)
 assert.equal(estimatedTotal(0,550),null)
 assert.equal(estimatedTotal(10,-1),null)
})
test('swipe recognizes deliberate horizontal gestures only',()=>{
 assert.equal(swipeDirection({x:0,y:0},{x:90,y:15}),'like')
 assert.equal(swipeDirection({x:90,y:0},{x:0,y:15}),'skip')
 assert.equal(swipeDirection({x:0,y:0},{x:85,y:100}),null)
})
test('release calendar groups confirmed full dates and filters month',()=>{
 const rows=[{publishedDate:'2026-12-01'},{publishedDate:'2026-11-30'},{publishedDate:'2026-12'}]
 assert.deepEqual(groupEditions(rows,'2026-12').map(([date])=>date),['2026-12-01'])
})
test('combined themes use intersections and preserve all 2000 known titles',()=>{
 assert.equal(mangaCatalog.length,2000)
 const map=new Map([...mangaCatalogGroups,...mangaDiscoveryThemes].map(g=>[g.slug,g]))
 const combined=mangaDiscoveryThemes.filter(g=>g.combinedFrom)
 assert.equal(combined.length,3)
 for(const g of combined){const [a,b]=g.combinedFrom.map(key=>map.get(key));assert.deepEqual(g.titles,a.titles.filter(t=>b.titles.includes(t)));assert.ok(g.titles.length>=3)}
})
test('sitemap contains new theme pages exactly once',async()=>{
 let xml;const res={setHeader(){},status(n){assert.equal(n,200);return this},send(v){xml=v}}
 await sitemap({method:'GET'},res)
 for(const g of mangaDiscoveryThemes.filter(g=>g.combinedFrom))assert.equal(xml.split('/theme/manga/'+g.slug+'</loc>').length,2)
})
