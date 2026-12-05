import { mangaCatalog, mangaCatalogQuerySeeds } from '../manga-catalog-data.js'

const themeSeeds = {
  'manga:恋愛': ['薫る花は凛と咲く', '君に届け', 'アオハライド', 'かぐや様は告らせたい', '山田くんとLv999の恋をする', 'ホリミヤ', 'うるわしの宵の月', '花野井くんと恋の病'],
  'manga:青春': ['ブルーピリオド', 'ハイキュー!!', 'アオのハコ', 'ちはやふる', 'スキップとローファー', 'メダリスト', '君に届け', '四月は君の嘘'],
  'manga:ファンタジー': ['葬送のフリーレン', '鋼の錬金術師', 'ダンジョン飯', 'とんがり帽子のアトリエ', '転生したらスライムだった件', '進撃の巨人', 'メイドインアビス', '魔入りました！入間くん'],
  'manga:ミステリー': ['薬屋のひとりごと', '名探偵コナン', 'ミステリと言う勿れ', '憂国のモリアーティ', '金田一少年の事件簿', 'MONSTER', '約束のネバーランド', '僕だけがいない街'],
  'manga:感動': ['四月は君の嘘', '聲の形', 'フルーツバスケット', '3月のライオン', '宇宙兄弟', '葬送のフリーレン', 'かくかくしかじか', 'ONE PIECE'],
  'manga:異世界': ['転生したらスライムだった件', '無職転生', 'この素晴らしい世界に祝福を！', 'オーバーロード', '盾の勇者の成り上がり', '異世界おじさん', 'とんでもスキルで異世界放浪メシ', '幼女戦記'],
  'manga:スポーツ': ['ハイキュー!!', 'ブルーロック', 'SLAM DUNK', 'メダリスト', 'アオアシ', 'ダイヤのA', '弱虫ペダル', 'はじめの一歩'],
  'manga:ホラー': ['光が死んだ夏', '見える子ちゃん', '裏バイト：逃亡禁止', '彼岸島', '不安の種', '伊藤潤二傑作集', '地獄先生ぬ〜べ〜', 'ミスミソウ'],
  'manga:完結漫画': ['SLAM DUNK', '鋼の錬金術師', '進撃の巨人', 'ハイキュー!!', '鬼滅の刃', '呪術廻戦', 'ゴールデンカムイ', 'DEATH NOTE'],
  'manga:10巻以内完結漫画': ['寄生獣', '僕だけがいない街', '彼方のアストラ', '聲の形', 'チ。―地球の運動について―', 'PLUTO', 'ハチミツとクローバー', 'プラネテス'],
  'manga:完結漫画名作': ['鋼の錬金術師', '進撃の巨人', 'SLAM DUNK', 'ハイキュー!!', 'DRAGON BALL', 'DEATH NOTE', 'BANANA FISH', 'MONSTER'],
  'manga:完結漫画一気読み': ['進撃の巨人', 'DEATH NOTE', '約束のネバーランド', '僕だけがいない街', 'サマータイムレンダ', 'ゴールデンカムイ', '地獄楽', '亜人'],
  'manga:恋愛完結漫画': ['君に届け', 'かぐや様は告らせたい', '五等分の花嫁', 'アオハライド', 'ストロボ・エッジ', 'ヲタクに恋は難しい', 'ハチミツとクローバー', 'めぞん一刻'],
  'manga:完結漫画 大人向け': ['ゴールデンカムイ', 'MONSTER', 'ザ・ファブル', 'ホムンクルス', 'プラネテス', 'チ。―地球の運動について―', '東京タラレバ娘', '蟲師'],
  'manga:5巻以内 完結漫画': ['彼方のアストラ', 'Paradise Kiss', 'かくかくしかじか', 'プラネテス', 'レベルE', 'ソラニン', 'ミスミソウ', 'デビルマン'],
  'manga:20巻以内 完結漫画': ['DEATH NOTE', '寄生獣', 'ダンジョン飯', '四月は君の嘘', '約束のネバーランド', '僕だけがいない街', 'サマータイムレンダ', '亜人'],
  'manga:一気読み漫画': ['約束のネバーランド', '僕だけがいない街', 'DEATH NOTE', '鬼滅の刃', '進撃の巨人', 'チェンソーマン', '寄生獣', 'サマータイムレンダ'],
  'manga:大学生漫画': ['ブルーピリオド', '3月のライオン', '宇宙兄弟', 'スキップとローファー', 'メダリスト', '左ききのエレン', '東京タラレバ娘', 'ハチミツとクローバー'],
  'manga:短編漫画': ['聲の形', 'ルックバック', 'さよなら絵梨', '惑星のさみだれ', '彼方のアストラ', 'ミスミソウ', 'ソラニン', 'レベルE'],
  'novel:恋愛': ['わたしの幸せな結婚', '君の膵臓をたべたい', '傲慢と善良', '汝、星のごとく', '夜は短し歩けよ乙女', 'ぼくは明日、昨日のきみとデートする', '植物図鑑', '阪急電車'],
  'novel:青春': ['成瀬は天下を取りにいく', '夜のピクニック', 'かがみの孤城', '桐島、部活やめるってよ', 'あの花が咲く丘で、君とまた出会えたら。', '六人の嘘つきな大学生', '風が強く吹いている', '夜は短し歩けよ乙女'],
  'novel:ミステリー': ['変な家', '変な絵', '十角館の殺人', '爆弾', 'medium 霊媒探偵城塚翡翠', '方舟', '容疑者Xの献身', '白夜行'],
  'novel:ファンタジー': ['ハリー・ポッターと賢者の石', '十二国記', '鹿の王', '精霊の守り人', 'かがみの孤城', '新世界より', '本好きの下剋上', '夜市'],
  'novel:感動': ['カフネ', 'アルジャーノンに花束を', '君の膵臓をたべたい', 'そして、バトンは渡された', '旅猫リポート', '西の魔女が死んだ', '52ヘルツのクジラたち', '流浪の月'],
  'novel:SF': ['プロジェクト・ヘイル・メアリー', '三体', '新世界より', '星を継ぐもの', '1984年', '夏への扉', 'ハーモニー', '虐殺器官'],
  'novel:ホラー': ['近畿地方のある場所について', '夜市', '残穢', '黒い家', 'ぼぎわんが、来る', 'ぼっけえ、きょうてえ', 'リング', '営繕かるかや怪異譚'],
  'novel:歴史': ['燃えよ剣', '天地明察', '村上海賊の娘', '塞王の楯', '蜩ノ記', '一路', '八本目の槍', '峠'],
  'novel:寝る前小説': ['木曜日にはココアを', '阪急電車', '西の魔女が死んだ', 'ツバキ文具店', 'ライオンのおやつ', '神様のカルテ', '博士の愛した数式', 'お探し物は図書室まで'],
  'novel:一気読み小説': ['方舟', '六人の嘘つきな大学生', '変な家', '十角館の殺人', '容疑者Xの献身', '爆弾', 'medium 霊媒探偵城塚翡翠', '葉桜の季節に君を想うということ'],
  'novel:大学生小説': ['成瀬は天下を取りにいく', '夜のピクニック', '何者', 'コンビニ人間', '君の膵臓をたべたい', 'かがみの孤城', '夜は短し歩けよ乙女', '風が強く吹いている'],
  'novel:短編小説': ['ボッコちゃん', 'きまぐれロボット', '満願', '死神の精度', '夜市', '注文の多い料理店', '掌の小説', 'アイネクライネナハトムジーク'],
}

Object.assign(themeSeeds, mangaCatalogQuerySeeds)

function cleanText(value) {
  return String(value || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\\s　・･:：!！?？,，.。'"“”‘’「」『』【】()（）\\[\\]<>＜＞\\-―ー]/g, '')
}

function rawGoogleImage(info) {
  const links = info?.imageLinks || {}
  return links.extraLarge || links.large || links.medium || links.small || links.thumbnail || links.smallThumbnail || ''
}

// Prefer provider-declared sizes and preserve signed image URLs.
function googleCoverVariants(info) {
  const sizes=[['extraLarge',1280],['large',800],['medium',575],['small',300],['thumbnail',128],['smallThumbnail',80]]
  const values=[]
  for(const [name,width] of sizes){
    const raw=info?.imageLinks?.[name]
    if(typeof raw!=='string')continue
    try{
      const u=new URL(raw.replace(/^http:/,'https:'))
      if(u.protocol!=='https:'||!/^(?:(?:[a-z0-9-]+\.)?books\.google\.[a-z.]+|books\.googleusercontent\.com)$/.test(u.hostname))continue
      if(!values.some(v=>v.url===u.href))values.push({url:u.href,width})
    }catch{}
  }
  return values
}
function imageCandidates(info) {
  const values=googleCoverVariants(info).map(v=>v.url)
  const identifiers=Array.isArray(info?.industryIdentifiers)?info.industryIdentifiers:[]
  const isbn=identifiers.find(row=>row.type==='ISBN_13')?.identifier||identifiers.find(row=>row.type==='ISBN_10')?.identifier
  if(isbn&&/^(?:\d{13}|\d{9}[\dX])$/.test(isbn))values.push('https://covers.openlibrary.org/b/isbn/'+encodeURIComponent(isbn)+'-L.jpg?default=false')
  return [...new Set(values)]
}

function bestImage(info) {
  return imageCandidates(info)[0] || ''
}

function seriesStem(value) {
  return String(value || '')
    .normalize('NFKC')
    .trim()
    .replace(/\s*(?:モノクロ版|カラー版|デジタル版|電子版|分冊版|新装版|完全版)\s*$/iu, '')
    .replace(/\s*(?:第?\s*[0-9]+\s*巻|vol\.?\s*[0-9]+|volume\s*[0-9]+|[（(]\s*[0-9]+\s*[）)]|\s[0-9]{1,3})\s*$/iu, '')
    .trim()
}

// Do not assign an unrelated book's author, cover or synopsis to a curated title.
function matchesSeries(item, title) {
  const raw = String(item?.volumeInfo?.title || '')
  const target = cleanText(title)
  const stem = cleanText(seriesStem(raw))
  if (!target || !stem) return false
  if (stem === target) return true
  const withoutVolume = cleanText(raw.replace(/(?:第\s*)?[0-9０-９]+\s*巻\s*$/u, '').replace(/[（(][0-9０-９]+[）)]\s*$/u, '').trim())
  return withoutVolume === target
}

function candidateScore(item, title, type = 'manga') {
  const info = item?.volumeInfo || {}
  const target = cleanText(title)
  const candidate = cleanText(seriesStem(info.title))
  const rawTitle = String(info.title || '')
  const categories = Array.isArray(info.categories) ? info.categories.join(' ') : ''
  const isComic = /comic|manga|graphic novel|漫画/i.test(categories)
  let score = 0

  if (candidate === target) score += 100
  else if (candidate.startsWith(target) || target.startsWith(candidate)) score += 72
  else if (candidate.includes(target) || target.includes(candidate)) score += 46

  if (rawGoogleImage(info)) score += 42
  else if (imageCandidates(info).length) score += 8

  if (type === 'manga') {
    if (isComic) score += 24
    if (/第?\s*\d+\s*巻|\(\d+\)|（\d+）|\s\d{1,3}$/.test(rawTitle)) score += 14
    if (/第?\s*1\s*巻|\(1\)|（1）|\b1\b|１/.test(rawTitle)) score += 10
  } else {
    if (isComic) score -= 70
    else score += 18
    if (/fiction|literature|小説|文芸/i.test(categories)) score += 12
  }
  return score
}

// First-volume ISBNs checked against publisher catalogs.
const firstVolumeISBN = {
  "ONE PIECE": "9784088725093",
  "ハイキュー!!": "9784088704531",
  "鬼滅の刃": "9784088807232",
  "呪術廻戦": "9784088815169",
  "僕のヒーローアカデミア": "9784088802640",
  "SPY×FAMILY": "9784088820118",
  "恋に無駄口": "9784592223214"
}
function isFirstVolume(info) {
  const t=String(info.title||'').normalize('NFKC')
  return /(?:第\s*1\s*巻|1\s*巻|\(\s*1\s*\)|\s1)\s*$/u.test(t)
}
function validJapaneseISBN(value){
  const s=String(value||'').replace(/-/g,'')
  if(!/^97[89]4\d{9}$/.test(s))return ''
  const sum=[...s].reduce((n,c,i)=>n+Number(c)*(i%2?3:1),0)
  return sum%10===0?s:''
}
// openBD data is used only for introducing books. Honor current metadata,
// short-lived caching and removal by reading the API, not a copied archive.
async function openBDCover(isbn){
  const checked=validJapaneseISBN(isbn)
  if(!checked)return null
  try{
    const response=await fetch('https://api.openbd.jp/v1/get?isbn='+checked,{signal:AbortSignal.timeout(2200)})
    if(!response.ok)return null
    const data=await response.json()
    const entry=Array.isArray(data)?data[0]:null
    const summary=entry?.summary
    if(validJapaneseISBN(summary?.isbn)!==checked||!summary?.cover||!summary?.title)return null
    const u=new URL(summary.cover)
    if(u.protocol!=='https:'||u.hostname!=='cover.openbd.jp'||u.username||u.password)return null
    return {image:u.href,isbn:checked,editionTitle:summary.title,source:'openBD'}
  }catch{return null}
}
function allowedCoverImage(info) {
  return googleCoverVariants(info)[0]?.url || ''
}

function titleSearchVariants(title) {
  const values = [String(title || '').trim()]
  const japanesePrefix = String(title || '').match(/^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}々〆ヵヶー・\s]+/u)?.[0]?.trim()
  if (japanesePrefix && japanesePrefix.length >= 4 && cleanText(japanesePrefix) !== cleanText(title)) values.push(japanesePrefix)
  return [...new Set(values.filter(Boolean))]
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'GETのみ対応しています' })
  }

  const apiKey = process.env.GOOGLE_BOOKS_API_KEY
  if (!apiKey) {
    return res.status(503).json({
      error: 'Google Books APIキーがまだ設定されていません。',
    })
  }

  const q = String(req.query.q || '').trim()
  const volumeId = String(req.query.id || '').trim()
  const type = req.query.type === 'novel' ? 'novel' : 'manga'

  const normalize = (item) => {
    const info = item?.volumeInfo || {}
    const images = imageCandidates(info)
    const image = images[0] || ''

    return {
      id: `google-${item.id}`,
      sourceId: item.id,
      type,
      title: info.title || 'タイトル不明',
      author: Array.isArray(info.authors) ? info.authors.join(' / ') : '',
      genre: Array.isArray(info.categories) && info.categories.length
        ? info.categories.slice(0, 2).join('・')
        : (type === 'manga' ? '漫画' : '小説'),
      score: Number(info.averageRating || 0),
      ratingsCount: Number(info.ratingsCount || 0),
      image,
      imageCandidates: images,
      imageWidth: googleCoverVariants(info)[0]?.width || 0,
      infoLink: info.infoLink || '',
      publishedDate: info.publishedDate || '',
      description: info.description || '',
    }
  }

  try {
    if (req.query.mode === 'cover') {
      if (!q || q.length > 200 || type !== 'manga') return res.status(400).json({error:'漫画の作品名を指定してください'})
      const exact = mangaCatalog.find(work => work.title === q)
      if (!exact) return res.status(404).json({error:'登録作品ではありません'})
      const isbn=firstVolumeISBN[exact.title]
      const cleanTitle=exact.title.replace(/"/g,'')
      const queries=isbn?['isbn:'+isbn,'intitle:"'+cleanTitle+'"']:['intitle:"'+cleanTitle+'" 1 漫画','intitle:"'+cleanTitle+'"']
      let picked=[]
      let successful=0
      let failureStatus=502
      for(const query of queries){
        const params=new URLSearchParams({q:query,langRestrict:'ja',printType:'books',maxResults:'20',key:apiKey})
        let response
        try{response=await fetch('https://www.googleapis.com/books/v1/volumes?'+params.toString(),{signal:AbortSignal.timeout(4500)})}catch{continue}
        if(response.status===429||response.status===403){failureStatus=429;break}
        if(!response.ok)continue
        successful++
        const data=await response.json()
        for(const item of data.items||[]){
          const info=item.volumeInfo||{}
          const cats=(info.categories||[]).join(' ')
          const isbnMatch=Boolean(isbn&&(info.industryIdentifiers||[]).some(v=>String(v.identifier||'').replace(/-/g,'')===isbn))
          const comic=info.comicsContent===true||/comic|manga|graphic novel|漫画/i.test(cats)
          if(!isbnMatch&&(!matchesSeries(item,exact.title)||!comic))continue
          if(info.language&&info.language!=='ja')continue
          if(!allowedCoverImage(info))continue
          if(!picked.some(p=>p.item.id===item.id))picked.push({item,isbnMatch,first:isbnMatch||isFirstVolume(info)})
        }
        if(picked.some(p=>p.first))break
      }
      // A verified first-volume ISBN can be used independently of Google Books.
      if(!successful&&!picked.length&&!isbn)return res.status(failureStatus).json({error:'書影情報を取得できませんでした'})
      if(failureStatus===429&&!picked.length&&!isbn)return res.status(429).json({error:'書影取得の利用上限に達しました'})
      picked.sort((a,b)=>Number(b.isbnMatch)-Number(a.isbnMatch)||Number(b.first)-Number(a.first)||candidateScore(b.item,exact.title,'manga')-candidateScore(a.item,exact.title,'manga'))
      const best=picked[0]
      let cover=null
      const selectedISBN=validJapaneseISBN(isbn)||validJapaneseISBN(best?.item?.volumeInfo?.industryIdentifiers?.find(x=>x.type==='ISBN_13')?.identifier)
      const openBDPromise=openBDCover(selectedISBN)
      if(best){
        const original=best.item.volumeInfo
        let variants=googleCoverVariants(original)
        // Query the exact selected volume for richer image metadata.
        if((variants[0]?.width||0)<575 && /^[A-Za-z0-9_-]{1,100}$/.test(best.item.id)){
          try{
            const params=new URLSearchParams({key:apiKey,projection:'full'})
            const details=await fetch('https://www.googleapis.com/books/v1/volumes/'+encodeURIComponent(best.item.id)+'?'+params.toString(),{signal:AbortSignal.timeout(2500)})
            if(details.ok){
              const volume=await details.json()
              if(volume.id===best.item.id){
                variants=[...googleCoverVariants(volume.volumeInfo),...variants].sort((a,b)=>b.width-a.width)
                variants=variants.filter((v,i,all)=>all.findIndex(x=>x.url===v.url)===i)
              }
            }
          }catch{}
        }
        const primary=variants[0]
        cover={image:primary.url,imageWidth:primary.width,variants,alternates:variants.slice(1).map(v=>v.url),editionTitle:original.title,sourceUrl:'https://books.google.com/books?id='+encodeURIComponent(best.item.id),firstVolume:best.first}
      }
      const openbd=await openBDPromise
      // Known ISBN is first volume. Otherwise the ISBN belongs to the exact
      // matched Google volume. Never guess ISBNs from unrelated search hits.
      if(openbd && !cover)cover={image:openbd.image,imageWidth:0,variants:[],alternates:[],editionTitle:openbd.editionTitle,firstVolume:Boolean(isbn),source:'openBD'}
      if(!cover && !successful)return res.status(failureStatus).json({error:'書影情報を取得できませんでした'})
      if(cover)cover={...cover,isbn:selectedISBN||'',openbd,source:cover.source||'Google Books'}
      res.setHeader('Cache-Control',cover?'public, max-age=300, s-maxage=3600':'public, max-age=300, s-maxage=900')
      return res.status(200).json({title:exact.title,cover,source:cover?.source||'Google Books'})
    }
    if (req.query.mode === 'recent') {
      const params = new URLSearchParams({q:'subject:comics manga',orderBy:'newest',langRestrict:'ja',printType:'books',maxResults:'40',key:apiKey})
      const response = await fetch('https://www.googleapis.com/books/v1/volumes?' + params.toString(), {signal:AbortSignal.timeout(12000)})
      const data = await response.json()
      if (!response.ok) return res.status(502).json({error:'新着書籍情報を取得できませんでした'})
      const today = new Date().toISOString().slice(0,10)
      const lower = new Date(Date.now()-90*86400000).toISOString().slice(0,10)
      const seen = new Set()
      const items = (data.items || []).filter(item => {
        const info = item.volumeInfo || {}
        const date = String(info.publishedDate || '')
        const cats = (info.categories || []).join(' ')
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < lower || date > today || info.language !== 'ja' || !/comic|manga|漫画/i.test(cats) || !info.title || seen.has(info.title)) return false
        seen.add(info.title); return true
      }).map(normalize).sort((a,b)=>b.publishedDate.localeCompare(a.publishedDate)).slice(0,16)
      res.setHeader('Cache-Control','s-maxage=21600, stale-while-revalidate=86400')
      return res.status(200).json({items,source:'Google Books',updatedAt:new Date().toISOString()})
    }
    if (volumeId) {
      const response = await fetch(
        `https://www.googleapis.com/books/v1/volumes/${encodeURIComponent(volumeId)}?key=${encodeURIComponent(apiKey)}`
      )
      const data = await response.json()

      if (!response.ok) {
        return res.status(response.status).json({
          error: data?.error?.message || '作品情報を取得できませんでした',
        })
      }

      res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400')
      return res.status(200).json({ item: normalize(data) })
    }

    if (!q) {
      return res.status(400).json({ error: '検索語を入力してください' })
    }

    const requestGoogle = async (searchQuery, useLangRestrict = true, maxResults = 20) => {
      const params = new URLSearchParams({
        q: searchQuery,
        maxResults: String(maxResults),
        printType: 'books',
        orderBy: 'relevance',
        key: apiKey,
      })

      if (useLangRestrict) params.set('langRestrict', 'ja')

      const response = await fetch(`https://www.googleapis.com/books/v1/volumes?${params.toString()}`)
      const data = await response.json()

      if (!response.ok) {
        const message = data?.error?.message || 'Google Booksからデータを取得できませんでした'
        const error = new Error(message)
        error.status = response.status
        throw error
      }

      return data.items || []
    }

    const knownCatalogTitle = type === 'manga'
      ? mangaCatalog.find((work) => cleanText(work.title) === cleanText(q))?.title || ''
      : ''
    const knownNovelTitles = type === 'novel'
      ? [...new Set(
          Object.entries(themeSeeds)
            .filter(([key]) => key.startsWith('novel:'))
            .flatMap(([, titles]) => titles)
        )]
      : []
    const knownNovelTitle = knownNovelTitles.find((title) => cleanText(title) === cleanText(q)) || ''
    const knownTitle = knownCatalogTitle || knownNovelTitle

    if (knownTitle) {
      let candidates = []

      for (const variant of titleSearchVariants(knownTitle)) {
        const first = await requestGoogle(`intitle:${variant}`, true, 20).catch(() => [])
        const fallbackHint = type === 'manga' ? '1 漫画' : '小説'
        const second = first.filter((item) => rawGoogleImage(item?.volumeInfo)).length < 4
          ? await requestGoogle(`${variant} ${fallbackHint}`, false, 20).catch(() => [])
          : []
        for (const item of [...first, ...second]) {
          if (!candidates.some((candidate) => candidate.id === item.id)) candidates.push(item)
        }
      }

      const scored = candidates
        .map((item) => ({ item, score: candidateScore(item, knownTitle, type) }))
        .filter(({ item, score }) => matchesSeries(item, knownTitle) && score >= 45)
        .sort((a, b) => b.score - a.score)

      const best = scored[0]?.item || null
      if (best) {
        const representative = normalize(best)
        representative.title = knownTitle
        representative.seriesTitle = knownTitle
        representative.availableVolumes = scored.length
        representative.imageCandidates = [...new Set(scored.flatMap(({ item }) => imageCandidates(item?.volumeInfo)).filter(Boolean))].slice(0, 8)
        representative.image = representative.imageCandidates[0] || representative.image

        res.setHeader('Cache-Control', 's-maxage=21600, stale-while-revalidate=604800')
        return res.status(200).json({ items: [representative], curated: true, knownTitle: true, collapsedSeries: true })
      }
      // Keep the catalog entry usable without pretending that a search hit is the same series.
      return res.status(200).json({ items: [{ id: 'catalog-' + encodeURIComponent(knownTitle), type, title: knownTitle, seriesTitle: knownTitle, author: '', genre: type === 'manga' ? '漫画' : '小説', metadataStatus: 'unavailable' }], curated: true, knownTitle: true })
    }

    const curatedTitles = themeSeeds[`${type}:${q}`]

    if (curatedTitles) {
      const picked = await Promise.all(curatedTitles.map(async (title) => {
        let candidates = await requestGoogle(`intitle:${title}`, true, 8).catch(() => [])

        const best = () => candidates
          .filter(item => matchesSeries(item, title))
          .map((item) => ({ item, score: candidateScore(item, title, type) }))
          .sort((a, b) => b.score - a.score)[0]?.item || null

        let selected = best()
        if (!selected || !rawGoogleImage(selected?.volumeInfo)) {
          const more = await requestGoogle(`${title} 1 漫画`, true, 10).catch(() => [])
          const seenIds = new Set(candidates.map((item) => item.id))
          candidates = [...candidates, ...more.filter((item) => !seenIds.has(item.id))]
          selected = best()
        }

        if (!selected || !rawGoogleImage(selected?.volumeInfo)) {
          const more = await requestGoogle(`intitle:${title}`, false, 10).catch(() => [])
          const seenIds = new Set(candidates.map((item) => item.id))
          candidates = [...candidates, ...more.filter((item) => !seenIds.has(item.id))]
          selected = best()
        }

        return { title, selected }
      }))

      const seen = new Set()
      const items = picked
        .map(({title, selected}) => selected ? {...normalize(selected), title, seriesTitle: title} : {id: 'catalog-' + encodeURIComponent(title), type, title, seriesTitle: title, author: '', genre: type === 'manga' ? '漫画' : '小説', metadataStatus: 'unavailable'})
        .filter((item) => {
          const key = cleanText(seriesStem(item.title))
          if (seen.has(key)) return false
          seen.add(key)
          return true
        })

      if (items.length >= 4) {
        res.setHeader('Cache-Control', 's-maxage=21600, stale-while-revalidate=172800')
        return res.status(200).json({ items, curated: true })
      }
    }

    const hint = type === 'manga' ? '漫画' : '小説'
    let rawItems = await requestGoogle(`${q} ${hint}`, true)

    if (!rawItems.length) rawItems = await requestGoogle(q, true)
    if (!rawItems.length) rawItems = await requestGoogle(q, false)

    let items = rawItems.map(normalize)

    const imageBySeries = new Map()
    for (const item of items) {
      if (!item.image) continue
      const key = cleanText(seriesStem(item.title))
      if (key && !imageBySeries.has(key)) imageBySeries.set(key, item)
    }

    items = items.map((item) => {
      if (item.image) return item
      const sibling = imageBySeries.get(cleanText(seriesStem(item.title)))
      return sibling
        ? { ...item, image: sibling.image, imageCandidates: sibling.imageCandidates }
        : item
    })

    const missing = items
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => !item.image)
      .slice(0, 6)

    if (missing.length) {
      const rescued = await Promise.all(missing.map(async ({ item, index }) => {
        const title = seriesStem(item.title)
        const candidates = await requestGoogle(`intitle:${title}`, false, 10).catch(() => [])
        const best = candidates
          .filter((candidate) => rawGoogleImage(candidate?.volumeInfo) && matchesSeries(candidate, title))
          .map((candidate) => ({ candidate, score: candidateScore(candidate, title, type) }))
          .sort((a, b) => b.score - a.score)[0]?.candidate

        return best ? { index, value: normalize(best) } : null
      }))

      for (const rescue of rescued.filter(Boolean)) {
        items[rescue.index] = {
          ...items[rescue.index],
          image: rescue.value.image,
          imageCandidates: rescue.value.imageCandidates,
        }
      }
    }

    const collapsed = new Map()
    for (const item of items) {
      const canonicalTitle = seriesStem(item.title)
      const key = cleanText(canonicalTitle)
      if (!key) continue
      const candidate = { ...item, title: canonicalTitle, seriesTitle: canonicalTitle }
      const previous = collapsed.get(key)
      if (!previous || (!previous.image && candidate.image)) collapsed.set(key, candidate)
    }
    items = [...collapsed.values()]

    res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=7200')
    return res.status(200).json({ items, curated: false, collapsedSeries: true })
  } catch (error) {
    const status = Number(error.status) || 500
    return res.status(status).json({
      error: error.message || '作品検索で通信エラーが発生しました',
    })
  }
}
