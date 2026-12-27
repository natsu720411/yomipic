import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { compactBibliography,expandBibliography,buildTagIndex,pickerOptions } from '../src/catalog-index.js'
import { analyticsPage,safeSearchFields,trackGa4PageView,GA4_MEASUREMENT_ID } from '../src/analytics.js'
import { mangaCatalog,mangaCatalogGroups,mangaDiscoveryThemes } from '../manga-catalog-data.js'
import { seoPages,homeSeo,publicSeoForPath,canonicalPath,publicSeoForSeries } from '../seo-pages.js'
import { normalizeDiscovery } from '../src/discovery.js'
import sitemap from '../api/sitemap.js'
import {editorialLandingRows,preferredLandingWorks} from '../seo-static-data.js'
import {editorialGuides} from '../seo-editorial.js'

test('compact catalogue preserves all consumed bibliographic fields and source links',()=>{
 const {records}=JSON.parse(fs.readFileSync(new URL('../manga-catalog-madb-source.json',import.meta.url)))
 const expanded=expandBibliography(compactBibliography(records))
 assert.equal(records.length,964)
 assert.equal(expanded.length,records.length)
 for(let i=0;i<records.length;i++)for(const key of ['title','sourceTitle','author','publisher','firstPublicationYear','sourceUrl','editorialGenre','editorialIntroduction'])assert.deepEqual(expanded[i][key]||null,records[i][key]||null,key+': '+records[i].title)
 assert.ok(JSON.stringify(compactBibliography(records)).length<JSON.stringify(records).length*0.6)
})
test('tag index returns the original ordered tags for every work',()=>{
 const groups=[...mangaCatalogGroups.filter(g=>g.slug!=='archive-unclassified'),...mangaDiscoveryThemes]
 const index=buildTagIndex(groups)
 for(const work of mangaCatalog)assert.deepEqual(index.get(work.title)||[],groups.filter(g=>g.titles.includes(work.title)).map(g=>({slug:g.slug,label:g.label})))
})
test('library picker finds every registered work and preserves selection with bounded options',()=>{
 assert.equal(pickerOptions(mangaCatalog,'','',normalizeDiscovery).length,80)
 const last=mangaCatalog.at(-1)
 assert.ok(pickerOptions(mangaCatalog,last.title,'',normalizeDiscovery).some(w=>w.title===last.title))
 assert.equal(pickerOptions(mangaCatalog,'nonexistent',last.title,normalizeDiscovery)[0],last)
})
test('static and runtime metadata share unique canonical routes including encoded titles',()=>{
 assert.equal(new Set(seoPages.map(p=>p.path)).size,seoPages.length)
 assert.equal(publicSeoForPath('/'),homeSeo)
 for(const page of seoPages)assert.equal(publicSeoForPath(canonicalPath(page)),page)
 assert.match(publicSeoForPath('/series/manga/SLAM%20DUNK').title,/完結/)
 assert.match(publicSeoForPath('/series/manga/SPY%C3%97FAMILY').title,/似ている漫画/)
 assert.equal(publicSeoForPath('/series/manga/unknown'),null)
})
test('sitemap and public metadata include exactly the same routes',async()=>{
 let xml=''
 const res={setHeader(){},status(){return this},send(value){xml=value}}
 await sitemap({method:'GET'},res)
 const locs=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1])
 const expected=['https://yomipic.vercel.app/',...seoPages.map(p=>'https://yomipic.vercel.app'+canonicalPath(p))]
 assert.deepEqual(new Set(locs),new Set(expected))
 assert.equal(locs.length,expected.length)
})
test('analytics strips query/hash, does not send arbitrary search or unknown title text',()=>{
 const search=analyticsPage('https://yomipic.vercel.app/?q=private&compare=a#shelf','private',true)
 assert.equal(search.page_location,'https://yomipic.vercel.app/')
 assert.equal(search.page_title,'作品検索｜ヨミピク')
 assert.equal(analyticsPage('https://yomipic.vercel.app/contact?report=private','お問い合わせ',true).page_path,'/contact')
 assert.equal(analyticsPage('https://yomipic.vercel.app/series/manga/unknown','unknown',false).page_title,'登録外の作品｜ヨミピク')
 assert.equal(safeSearchFields('private','private',new Set()).search_term,'(free text)')
 assert.equal(safeSearchFields('鬼滅の刃','鬼滅の刃',new Set(['鬼滅の刃'])).search_term,'鬼滅の刃')
})


test('series URLs encode slashes once and preserve registered title spelling',()=>{
 const page=publicSeoForSeries('manga','らんま1/2')
 assert.ok(page)
 assert.match(canonicalPath(page),/1%2F2$/)
 assert.equal(publicSeoForPath(canonicalPath(page)),page)
 assert.equal(publicSeoForPath('/series/manga/らんま1/2'),page)
 for(const p of seoPages.filter(p=>p.workTitle))assert.equal(publicSeoForSeries(p.type,p.workTitle.normalize('NFKC')),p)
})

test('editorial manga and novel landings keep verified rows, even offline',()=>{
 const rows=editorialLandingRows('theme','novel','romance')
 const novels=preferredLandingWorks(rows,'novel',[])
 assert.ok(novels.some(w=>w.title==='わたしの幸せな結婚'&&w.author==='顎木あくみ'))
 const manga=preferredLandingWorks(editorialLandingRows('theme','manga','basketball'),'manga',mangaCatalog,[{title:'SLAM DUNK'}])
 assert.ok(manga.some(w=>w.title==='SLAM DUNK'))
 assert.equal(new Set(manga.map(w=>w.title)).size,manga.length)
})


test('targeted editorial guides reuse only existing pages and in-catalogue picks',()=>{
 for(const [path,guide] of Object.entries(editorialGuides)){
  const page=seoPages.find(p=>p.path===path)
  assert.ok(page,path)
  assert.equal(page.title,guide.title)
  assert.equal(page.description,guide.intro)
  assert.equal(page.modified,'2026-12-27')
  const rows=editorialLandingRows(...path.split('/'))
  assert.equal(new Set(guide.picks.map(p=>p[0])).size,3)
  for(const [title,reason] of guide.picks){
   assert.ok(rows.some(r=>r[0]===title),path+': '+title)
   assert.ok(reason.length>10)
  }
  for(const [target,label] of guide.related){
   assert.notEqual(target,path)
   assert.ok(seoPages.some(p=>p.path===target),target)
   assert.ok(label.length>0)
  }
 }
 assert.ok(Object.keys(editorialGuides).length>=15)
})

test('GA4 page views target the existing ID, canonicalize routes and deduplicate filters',()=>{
 const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8')
 assert.ok(html.includes('gtag/js?id='+GA4_MEASUREMENT_ID))
 assert.ok(html.includes("gtag('config', '"+GA4_MEASUREMENT_ID+"'"))
 const events=[]
 const gtag=(...args)=>events.push(args)
 const first=analyticsPage('https://yomipic.vercel.app/series/manga/らんま1/2?q=private','らんま',true,'/series/manga/らんま1%2F2')
 assert.equal(first.page_location,'https://yomipic.vercel.app/series/manga/らんま1%2F2')
 const home=analyticsPage('https://yomipic.vercel.app/','ヨミピク',true)
 let key=trackGa4PageView(gtag,home,'')
 key=trackGa4PageView(gtag,analyticsPage('https://yomipic.vercel.app/#bookshelf','ヨミピク',true),key)
 assert.equal(events.filter(e=>e[0]==='event').length,1)
 key=trackGa4PageView(gtag,analyticsPage('https://yomipic.vercel.app/?q=personal','personal',true),key)
 trackGa4PageView(gtag,analyticsPage('https://yomipic.vercel.app/?q=other','other',true),key)
 const pageViews=events.filter(e=>e[0]==='event')
 assert.equal(pageViews.length,2)
 assert.ok(pageViews.every(e=>e[2].send_to===GA4_MEASUREMENT_ID))
 assert.ok(!JSON.stringify(events).includes('personal'))
})
