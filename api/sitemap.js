import { seoPages } from '../seo-pages.js'

function xmlEscape(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

const STATIC_LASTMOD = '2026-10-06'
const HOME_LASTMOD = '2026-12-27'
function urlEntry(url, { lastmod, changefreq = 'weekly', priority = '0.8' } = {}) {
  return `  <url>\n    <loc>${xmlEscape(url)}</loc>\n    ${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).send('Method Not Allowed')
  }

  const urls = [
    urlEntry('https://yomipic.vercel.app/', { lastmod: HOME_LASTMOD, changefreq: 'weekly', priority: '1.0' }),
    ...seoPages.map(page => urlEntry('https://yomipic.vercel.app/'+page.path.split('/').map(encodeURIComponent).join('/'), {
      lastmod:page.modified||STATIC_LASTMOD,priority:page.path.startsWith('ranking/')?'0.9':'0.8',
    })),
    // User-created/unknown series pages stay accessible but are intentionally excluded from the sitemap until curated.
  ]

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`

  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400')
  return res.status(200).send(xml)
}
