import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {mangaCatalog,mangaCatalogGroups,mangaDiscoveryThemes} from './manga-catalog-data.js'
import {completedMangaPicks} from './completed-manga-data.js'
import fs from 'node:fs'
assert.equal(new Set(mangaCatalog.map(w=>w.title)).size,2000)
const archive=mangaCatalogGroups.find(g=>g.slug==='archive-unclassified')
const records=JSON.parse(fs.readFileSync('manga-catalog-madb-source.json')).records
assert.equal(records.length,964)
assert.equal(records.filter(r=>!r.editorialGenre).length,archive.titles.length)
assert.ok(completedMangaPicks.some(w=>w.title==='恋に無駄口'&&w.volumes==='全12巻'))
const browser=await chromium.launch({headless:true})
try {
 const page=await browser.newPage({viewport:{width:390,height:844}})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/api/**',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({items:[],reviews:[],saved:[],works:[]})}))
 await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'})
 const catalog=page.locator('#manga-catalogue')
 await catalog.locator('h2').waitFor({timeout:20000})
 assert.match(await catalog.locator('h2').textContent(),/2,?000作品/)
 const filter=catalog.getByPlaceholder('作品名・作者名・出版社で絞り込み')
 await filter.fill('福地翼')
 await catalog.locator('.manga-catalogue-group .manga-title-chips a').filter({hasText:'ポンコツちゃん検証中'}).first().waitFor({timeout:10000})
 await filter.fill('小学館')
 await page.waitForTimeout(400)
 assert.ok(await catalog.locator('.manga-catalogue-group').count()>0)
 await filter.fill('zzzzz-no-such-manga-123')
 await page.waitForTimeout(300)
 assert.equal(await catalog.locator('.manga-catalogue-group').count(),0)
 await filter.fill('恋に無駄口')
 const detailLink=catalog.locator('.manga-catalogue-group .manga-title-chips a').filter({hasText:'恋に無駄口'}).first()
 await detailLink.waitFor({timeout:10000})
 await page.goto(new URL(await detailLink.getAttribute('href'),'http://127.0.0.1:4173/').href,{waitUntil:'domcontentloaded'})
 await page.getByText('全12巻',{exact:false}).first().waitFor({timeout:10000})
 assert.deepEqual(errors,[])
 console.log('PASS: mobile homepage, author/publisher filters, zero results, detail and data integrity')
} finally {await browser.close()}
