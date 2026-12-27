// Retain every field consumed by search and detail views while removing redundant
// source-only fields from the browser bundle. The authoritative source JSON is untouched.
const sourcePrefix = 'https://mediaarts-db.artmuseums.go.jp/id/'
export function compactBibliography(records) {
  return records.map(r => [
    r.title, r.sourceTitle === r.title ? '' : r.sourceTitle, r.author, r.publisher,
    r.firstPublicationYear, r.sourceUrl === sourcePrefix + r.sourceId ? r.sourceId : r.sourceUrl,
    r.editorialGenre || '', r.editorialIntroduction || null,
  ])
}
export function expandBibliography(rows) {
  return rows.map(([title, alias, author, publisher, firstPublicationYear, sourceRef, editorialGenre, editorialIntroduction]) => ({
    title, sourceTitle: alias || title, author, publisher, firstPublicationYear,
    sourceUrl: sourceRef.startsWith('https://') ? sourceRef : sourcePrefix + sourceRef,
    editorialGenre, ...(editorialIntroduction ? {editorialIntroduction} : {}),
  }))
}
export function buildTagIndex(groups) {
  const byTitle = new Map()
  for (const group of groups) for (const title of group.titles) {
    if (!byTitle.has(title)) byTitle.set(title, [])
    byTitle.get(title).push({slug:group.slug,label:group.label})
  }
  return byTitle
}
export function pickerOptions(works, term, selected, normalize, limit=80) {
  const query=normalize(term)
  const matches=works.filter(w=>!query || normalize(w.title+' '+(w.author||'')).includes(query)).slice(0,limit)
  const chosen=works.find(w=>w.title===selected)
  return chosen && !matches.includes(chosen) ? [chosen,...matches] : matches
}
