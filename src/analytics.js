// The URL may contain search strings, contact/report text or comparison selections.
// Keep page paths in reports and avoid transmitting unvalidated visitor text.
export function analyticsPage(raw, title, knownTitle) {
  const url = new URL(raw)
  const path = url.pathname
  let safePath=path
  if(path.startsWith('/series/') && !knownTitle) safePath='/series/unlisted'
  const isSearch=url.searchParams.has('q')
  const label=isSearch?'作品検索｜ヨミピク':safePath!==path?'登録外の作品｜ヨミピク':title
  return {page_title:label,page_location:url.origin+safePath,page_path:safePath}
}
export function safeSearchFields(term,resolved,knownTerms) {
  return {
    search_term:knownTerms.has(term)?term:'(free text)',
    resolved_search_term:knownTerms.has(resolved)?resolved:'(free text)',
    query_length:Math.min(300,String(term).length),
  }
}
