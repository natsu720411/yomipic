import { mangaCatalog } from '../manga-catalog-data.js'

function clean(value) {
  return String(value || '').normalize('NFKC').toLowerCase().replace(/[×✕]/g, 'x').replace(/[\s　・･:：!！?？,，.。'"「」『』【】()（）\[\]\-―ー]/g, '')
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET only' })
  const apiKey = process.env.GOOGLE_BOOKS_API_KEY
  if (!apiKey) return res.status(503).json({ error: 'Google Books API key missing' })

  const offset = Math.max(0, Number(req.query.offset || 0))
  const limit = Math.min(25, Math.max(1, Number(req.query.limit || 20)))
  const rows = mangaCatalog.slice(offset, offset + limit)

  const results = await Promise.all(rows.map(async (work) => {
    try {
      const params = new URLSearchParams({ q: `intitle:${work.title}`, maxResults: '6', printType: 'books', orderBy: 'relevance', key: apiKey })
      params.set('langRestrict', 'ja')
      const response = await fetch(`https://www.googleapis.com/books/v1/volumes?${params.toString()}`)
      const data = await response.json()
      const items = data.items || []
      const target = clean(work.title)
      const matching = items.filter((item) => {
        const title = clean(item?.volumeInfo?.title)
        return title.includes(target) || target.includes(title)
      })
      const withImage = matching.find((item) => item?.volumeInfo?.imageLinks)
      const issues = []
      if (!matching.length) issues.push('title_match_missing')
      if (!withImage) issues.push('cover_missing')
      return { title: work.title, category: work.category, matchedTitle: matching[0]?.volumeInfo?.title || '', hasCover: Boolean(withImage), issues }
    } catch {
      return { title: work.title, category: work.category, matchedTitle: '', hasCover: false, issues: ['request_failed'] }
    }
  }))

  const issues = results.filter((row) => row.issues.length)
  res.setHeader('Cache-Control', 'no-store')
  return res.status(200).json({ catalogSize: mangaCatalog.length, offset, checked: results.length, issueCount: issues.length, issues, results })
}
