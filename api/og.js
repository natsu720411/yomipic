function escapeXml(value) {
  return String(value || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function fitText(value, max = 34) {
  const text = String(value || '').trim()
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

export default function handler(req, res) {
  const title = fitText(req.query.title || 'ヨミピク', 38)
  const meta = fitText(req.query.meta || '次に読む一冊が、きっと見つかる。', 46)

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#21162d"/>
        <stop offset="0.55" stop-color="#5b2ca5"/>
        <stop offset="1" stop-color="#8d45d7"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#bg)"/>
    <circle cx="1040" cy="95" r="190" fill="#ffcf5a" opacity=".16"/>
    <circle cx="1085" cy="525" r="260" fill="#ec4899" opacity=".12"/>
    <rect x="72" y="64" width="146" height="52" rx="26" fill="#ffffff" opacity=".12"/>
    <text x="145" y="98" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="24" font-weight="700">ヨミピク</text>
    <text x="74" y="230" fill="#ffffff" font-family="Arial, sans-serif" font-size="58" font-weight="800">${escapeXml(title)}</text>
    <text x="76" y="314" fill="#ffdc82" font-family="Arial, sans-serif" font-size="30" font-weight="700">${escapeXml(meta)}</text>
    <line x1="76" y1="382" x2="1124" y2="382" stroke="#ffffff" opacity=".16"/>
    <text x="76" y="452" fill="#ffffff" opacity=".82" font-family="Arial, sans-serif" font-size="25">次に読む漫画を、もっと選びやすく。</text>
    <text x="76" y="512" fill="#ffffff" opacity=".58" font-family="Arial, sans-serif" font-size="20">ランキング・完結漫画・巻数比較・レビュー</text>
    <rect x="958" y="430" width="164" height="86" rx="20" fill="#ffcf5a"/>
    <text x="1040" y="482" text-anchor="middle" fill="#36230b" font-family="Arial, sans-serif" font-size="27" font-weight="800">YomiPic</text>
  </svg>`

  res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8')
  res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800')
  return res.status(200).send(svg)
}
