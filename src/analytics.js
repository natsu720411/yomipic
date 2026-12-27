// The URL may contain search strings, contact/report text or comparison selections.
// Keep page paths in reports and avoid transmitting unvalidated visitor text.
export const GA4_MEASUREMENT_ID = 'G-C1ZMVTZC7D'

export function analyticsPage(raw, title, knownTitle, canonical) {
  const url = new URL(raw)
  const path = url.pathname
  let safePath=canonical || path
  if(path.startsWith('/series/') && !knownTitle) safePath='/series/unlisted'
  const isSearch=url.searchParams.has('q')
  const label=isSearch?'作品検索｜ヨミピク':path.startsWith('/series/')&&!knownTitle?'登録外の作品｜ヨミピク':title
  return {page_title:label,page_location:url.origin+safePath,page_path:safePath}
}
export function safeSearchFields(term,resolved,knownTerms) {
  return {
    search_term:knownTerms.has(term)?term:'(free text)',
    resolved_search_term:knownTerms.has(resolved)?resolved:'(free text)',
    query_length:Math.min(300,String(term).length),
  }
}

// A change in a hash, filter, or private query string does not itself mean a
// new page. Retain a distinct search view, while search events count searches.
export function pageViewKey(fields) {
  return fields.page_location+'|'+(fields.page_title==='作品検索｜ヨミピク'?'search':'page')
}

export function trackGa4PageView(gtag, fields, previousKey) {
  const key=pageViewKey(fields)
  if(typeof gtag!=='function'||key===previousKey)return previousKey
  gtag('set',fields)
  gtag('event','page_view',{...fields,send_to:GA4_MEASUREMENT_ID})
  return key
}
