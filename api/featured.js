import { rankingSeeds } from '../ranking-data.js'

function normalizeText(value) {
  return String(value || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s　・･:：!！?？,，.。'"“”‘’「」『』【】()（）\[\]<>＜＞\-―ー]/g, '')
    .replace(/第?\d+巻?$/g, '')
}

function bestImage(info) {
  const links = info?.imageLinks || {}
  const raw = links.extraLarge || links.large || links.medium || links.small || links.thumbnail || links.smallThumbnail || ''
  if (!raw) return ''

  try {
    const url = new URL(raw.replace(/^http:/, 'https:'))
    if (url.hostname.includes('books.google')) {
      url.searchParams.set('zoom', '2')
      url.searchParams.delete('edge')
    }
    return url.toString()
  } catch {
    return raw.replace(/^http:/, 'https:')
  }
}

function normalize(item, type, seed, seedRank) {
  const info = item?.volumeInfo || {}
  return {
    id: item?.id ? `google-${item.id}` : `seed-${type}-${seedRank}`,
    sourceId: item?.id || '',
    type,
    title: seed.title,
    sourceTitle: info.title || seed.title,
    author: seed.author || (Array.isArray(info.authors) ? info.authors.join(' / ') : ''),
    genre: Array.isArray(info.categories) && info.categories.length
      ? info.categories.slice(0, 2).join('・')
      : (type === 'manga' ? '漫画' : '小説'),
    score: Number(info.averageRating || 0),
    ratingsCount: Number(info.ratingsCount || 0),
    image: bestImage(info),
    infoLink: info.infoLink || '',
    publishedDate: info.publishedDate || '',
    description: info.description || '',
    baselineScore: seed.baseline,
    seedRank,
    seeded: true,
  }
}

async function findBook(seed, type, apiKey) {
  const exactQuery = seed.author
    ? `intitle:${seed.title} inauthor:${seed.author}`
    : `intitle:${seed.title}`

  const params = new URLSearchParams({
    q: exactQuery,
    maxResults: '8',
    printType: 'books',
    orderBy: 'relevance',
    langRestrict: 'ja',
    key: apiKey,
  })

  let response = await fetch(`https://www.googleapis.com/books/v1/volumes?${params.toString()}`)
  let data = await response.json()

  if (!response.ok) throw new Error(data?.error?.message || 'Google Booksからデータを取得できませんでした')

  let items = data.items || []
  if (!items.length) {
    const fallback = new URLSearchParams({
      q: `${seed.title} ${type === 'manga' ? '漫画' : '小説'}`,
      maxResults: '8',
      printType: 'books',
      orderBy: 'relevance',
      langRestrict: 'ja',
      key: apiKey,
    })
    response = await fetch(`https://www.googleapis.com/books/v1/volumes?${fallback.toString()}`)
    data = await response.json()
    if (!response.ok) throw new Error(data?.error?.message || 'Google Booksからデータを取得できませんでした')
    items = data.items || []
  }

  const seedTitle = normalizeText(seed.title)
  const seedAuthor = normalizeText(seed.author)

  const scored = items.map((item) => {
    const info = item?.volumeInfo || {}
    const title = normalizeText(info.title)
    const authors = normalizeText((info.authors || []).join(' '))
    const titleScore = !title ? 0 : title === seedTitle ? 100 : title.startsWith(seedTitle) || seedTitle.startsWith(title) ? 70 : title.includes(seedTitle) || seedTitle.includes(title) ? 45 : 0
    if (!titleScore || (seedAuthor && authors && !authors.includes(seedAuthor))) return { item, score: 0 }
    let score = titleScore

    if (seedAuthor && authors.includes(seedAuthor)) score += 35
    if (info.imageLinks) score += 10
    if (/\b1\b|１|一巻|第1巻/.test(String(info.title || ''))) score += 5

    return { item, score }
  }).sort((a, b) => b.score - a.score)

  return scored[0]?.score >= 45 ? scored[0].item : null
}

async function mapWithConcurrency(items, limit, mapper) {
  const results = new Array(items.length)
  let cursor = 0

  const worker = async () => {
    while (true) {
      const index = cursor++
      if (index >= items.length) return
      results[index] = await mapper(items[index], index)
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => worker())
  )

  return results
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'GETのみ対応しています' })
  }

  const apiKey = process.env.GOOGLE_BOOKS_API_KEY
  if (!apiKey) {
    return res.status(503).json({ error: 'Google Books APIキーが設定されていません' })
  }

  const type = req.query.type === 'novel' ? 'novel' : 'manga'
  const seeds = rankingSeeds(type)

  try {
    const found = await mapWithConcurrency(
      seeds,
      8,
      (seed) => findBook(seed, type, apiKey).catch(() => null),
    )

    const items = seeds.map((seed, index) => normalize(found[index], type, seed, index + 1))

    res.setHeader('Cache-Control', 's-maxage=43200, stale-while-revalidate=86400')
    return res.status(200).json({
      items,
      methodology: type === 'manga'
        ? 'オリコンの2026年おすすめ漫画ランキング（読者10,564人調査）を初期順位の参考にし、ヨミピク内の「読みたい」と感想を加味して順位が変化します。'
        : 'BookLive 2026年上半期ランキングの順位を初期値にし、ヨミピク内の「読みたい」と感想を加味して順位が変化します。',
      sources: type === 'manga'
        ? [
            {
              label: 'オリコン 2026年おすすめ漫画ランキング',
              url: 'https://life.oricon.co.jp/rank-manga-apps/special/column/comic-ranking/',
            },
          ]
        : [
            {
              label: 'BookLive 2026年上半期ランキング',
              url: 'https://booklive.jp/feature/index/id/firsthalfbk',
            },
            {
              label: 'ORICON 年間本ランキング2025',
              url: 'https://www.oricon.co.jp/special/73240/',
            },
          ],
    })
  } catch (error) {
    return res.status(500).json({ error: error.message || '初期ランキングを取得できませんでした' })
  }
}
