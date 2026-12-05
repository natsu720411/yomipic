import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import handler from './api/books.js'
process.env.GOOGLE_BOOKS_API_KEY='test-only'
let callCount=0
const originalFetch=globalThis.fetch
globalThis.fetch=async()=>{callCount++;return {ok:true,json:async()=>({items:[
{id:'unrelated',volumeInfo:{title:'別作品 1',categories:['Comics'],language:'ja',imageLinks:{thumbnail:'https://books.google.com/books/content?id=wrong'}}},
{id:'novel',volumeInfo:{title:'鋼の錬金術師 1',categories:['Fiction'],language:'ja',imageLinks:{thumbnail:'https://books.google.com/books/content?id=novel'}}},
{id:'correct',volumeInfo:{title:'鋼の錬金術師 1',categories:['Comics & Graphic Novels'],language:'ja',imageLinks:{thumbnail:'https://books.google.com/books/content?id=correct'}}}
]})}}
function res(){return {code:200,status(c){this.code=c;return this},setHeader(){},json(body){this.body=body;return this}}}
let response=res();await handler({method:'GET',query:{mode:'cover',q:'鋼の錬金術師',type:'manga'}},response);assert.equal(response.code,200);assert.match(response.body.cover.image,/correct/);assert.equal(callCount,2)
response=res();await handler({method:'GET',query:{mode:'cover',q:'未登録テスト作品',type:'manga'}},response);assert.equal(response.code,404);assert.equal(callCount,2);globalThis.fetch=originalFetch

const priorFetch=globalThis.fetch
let queries=[]
globalThis.fetch=async url=>{const q=new URL(url).searchParams.get('q');queries.push(q);return {ok:true,json:async()=>({items:q?.startsWith('isbn:')?[{id:'one',volumeInfo:{title:'ONE PIECE 1',language:'ja',industryIdentifiers:[{identifier:'9784088725093'}],imageLinks:{thumbnail:'https://books.google.com/books/content?id=one'}}}]:[]})}}
response=res();await handler({method:'GET',query:{mode:'cover',q:'ONE PIECE',type:'manga'}},response);assert.equal(response.body.cover.firstVolume,true);assert.match(response.body.cover.image,/id=one/);assert.equal(queries[0],'isbn:9784088725093')
queries=[];globalThis.fetch=async url=>{queries.push(url);return {ok:true,json:async()=>({items:queries.length===1?[{id:'later',volumeInfo:{title:'葬送のフリーレン（１１）',categories:['Comics'],imageLinks:{thumbnail:'https://books.google.com/books/content?id=later'}}}]:[{id:'first',volumeInfo:{title:'葬送のフリーレン（１）',comicsContent:true,imageLinks:{thumbnail:'https://books.google.com/books/content?id=first'}}}]})}}
response=res();await handler({method:'GET',query:{mode:'cover',q:'葬送のフリーレン',type:'manga'}},response);assert.equal(queries.length,3);assert.equal(response.body.cover.firstVolume,true);assert.match(response.body.cover.image,/id=first/);assert.ok(!response.body.cover.alternates.some(x=>x.includes('later')));globalThis.fetch=priorFetch
console.log('PASS: first-volume ISBN, two-stage search and alternate selection')


const fetchBefore=globalThis.fetch
let fetchCount=0
globalThis.fetch=async url=>{fetchCount++;return {ok:true,json:async()=>fetchCount===1?{items:[{id:'same',volumeInfo:{title:'鋼の錬金術師 1',categories:['Comics'],imageLinks:{thumbnail:'https://books.google.com/books/content?id=small'}}}]}:{id:'same',volumeInfo:{imageLinks:{extraLarge:'https://books.google.com/books/publisher/content?id=same&zoom=6&imgtk=signed',medium:'https://books.google.com/books/content?id=medium',thumbnail:'https://books.google.com/books/content?id=small'}}}}}
response=res();await handler({method:'GET',query:{mode:'cover',q:'鋼の錬金術師',type:'manga'}},response);assert.equal(response.body.cover.imageWidth,1280);assert.match(response.body.cover.image,/imgtk=signed/);assert.ok(response.body.cover.alternates.some(u=>u.includes('id=small')));assert.equal(fetchCount,2);globalThis.fetch=fetchBefore
console.log('PASS: same-volume full metadata, signed high-resolution cover and fallback order')


const beforeOpenBD=globalThis.fetch
globalThis.fetch=async url=>{const u=new URL(url);return {ok:true,json:async()=>u.hostname==='api.openbd.jp'?[{summary:{isbn:'9784088725093',title:'ONE PIECE 1',cover:'https://cover.openbd.jp/9784088725093.jpg'}}]:u.pathname.endsWith('/one')?{id:'one',volumeInfo:{imageLinks:{thumbnail:'https://books.google.com/books/content?id=one'}}}:{items:[{id:'one',volumeInfo:{title:'ONE PIECE 1',language:'ja',industryIdentifiers:[{identifier:'9784088725093'}],imageLinks:{thumbnail:'https://books.google.com/books/content?id=one'}}}]}}}
response=res();await handler({method:'GET',query:{mode:'cover',q:'ONE PIECE',type:'manga'}},response);assert.equal(response.body.cover.openbd.isbn,'9784088725093');assert.equal(response.body.cover.openbd.source,'openBD')
globalThis.fetch=beforeOpenBD
console.log('PASS: ISBN-validated openBD candidate and Google fallback')

const browser=await chromium.launch({headless:true})
try{
const page=await browser.newPage({viewport:{width:390,height:844}})
const errors=[];page.on('pageerror',e=>errors.push(e.message))
let hits=0
await page.route('**/api/**',async route=>{const url=new URL(route.request().url());if(url.searchParams.get('mode')==='cover'){hits++;const title=url.searchParams.get('q');return route.fulfill({contentType:'application/json',body:JSON.stringify({title,cover:{image:'https://books.google.com/books/content?id=test-cover',editionTitle:title+' 1',sourceUrl:'https://books.google.com/books?id=test-cover'}})})}return route.fulfill({contentType:'application/json',body:JSON.stringify({items:[],reviews:[],saved:[],works:[]})})})
await page.route('https://books.google.com/books/content*',route=>route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="128" height="182"><rect width="128" height="182" fill="#987"/></svg>'}))
await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'})
const catalog=page.locator('#manga-catalogue')
await catalog.locator('h2').waitFor({timeout:20000})
await catalog.getByPlaceholder('作品名・作者名・出版社で絞り込み').fill('鋼の錬金術師')
const card=catalog.locator('.catalogue-cover-card').filter({hasText:'鋼の錬金術師'}).first()
await card.scrollIntoViewIfNeeded()
await card.locator('img').waitFor({timeout:12000})
await page.waitForFunction(()=>Array.from(document.querySelectorAll('.catalogue-cover-image img')).some(i=>i.naturalWidth>=20))
const img=card.locator('img');await img.evaluate(el=>{if(el.naturalWidth!==128)throw Error('fixture dimension mismatch');if(getComputedStyle(el).objectFit!=='scale-down')throw Error('cover upscaling not disabled')});
await catalog.getByRole('button',{name:'タイトル一覧',exact:true}).click()
assert.equal(await catalog.locator('.catalogue-cover-card').count(),0)
await catalog.getByRole('button',{name:'表紙付き',exact:true}).click()
await catalog.locator('.catalogue-cover-card').first().waitFor()
assert.ok(hits>0&&hits<=60)
assert.deepEqual(errors,[])
console.log('PASS: cover API rejects wrong title and novel, lazy image, mobile grid and list toggle')
}finally{await browser.close()}
