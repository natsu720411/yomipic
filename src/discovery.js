// Pure helpers shared by the catalogue, discovery panel and tests.
export const normalizeDiscovery = value => String(value ?? '').normalize('NFKC').toLowerCase()
  .replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60))
  .replace(/[\s　・･:：!！?？,，.。'"“”‘’「」『』【】()（）\[\]<>＜＞\-―ー]/g, '')

export function matchingWorks(works, query, limit = 30) {
  const term = normalizeDiscovery(query)
  if (!term) return []
  const words = String(query).trim().split(/\s+/).map(normalizeDiscovery).filter(Boolean)
  return works.map(work => {
    const title = normalizeDiscovery(work.title)
    const fields = [work.author, work.bibliography?.publisher, work.bibliography?.sourceTitle, work.category, work.searchText].map(normalizeDiscovery)
    const score = title === term ? 100 : title.startsWith(term) ? 80 : title.includes(term) ? 60 :
      fields.some(s => s.includes(term)) ? 45 : words.length > 1 && words.every(word => [title, ...fields].some(s => s.includes(word))) ? 30 : 0
    return {work, score}
  }).filter(row => row.score).sort((a,b)=>b.score-a.score || a.work.title.length-b.work.title.length).slice(0,limit).map(row=>row.work)
}

export function rankBySeeds(works, seedTitles, {blocked = new Set(), completedOnly = false, included = [], excluded = [], limit = 12} = {}) {
  const seeds = works.filter(work => seedTitles.includes(work.title))
  const counts = new Map()
  for (const seed of seeds) for (const tag of seed.tags || []) counts.set(tag,(counts.get(tag)||0)+1)
  if (!counts.size) return []
  return works.filter(work => !seedTitles.includes(work.title) && !blocked.has(work.title) &&
    (!completedOnly || work.completed) && included.every(t=>(work.tags||[]).includes(t)) &&
    !excluded.some(t=>(work.tags||[]).includes(t)))
    .map(work => {
      const shared = (work.tags || []).filter(tag=>counts.has(tag))
      const sharedWeight = shared.reduce((sum,tag)=>sum+counts.get(tag),0)
      const union = new Set([...(work.tags||[]),...counts.keys()]).size
      const score = sharedWeight / Math.max(1, union * seeds.length)
      return {...work, shared, similarity:Math.round(score*100), discoveryScore:score}
    }).filter(w=>w.discoveryScore>0).sort((a,b)=>b.discoveryScore-a.discoveryScore||b.shared.length-a.shared.length||a.title.localeCompare(b.title,'ja')).slice(0,limit)
}

export function tasteOverlap(works, first, second) {
  const tags = titles => new Set(works.filter(w=>titles.includes(w.title)).flatMap(w=>w.tags||[]))
  const a=tags(first), b=tags(second), union=new Set([...a,...b]), shared=[...a].filter(t=>b.has(t))
  return {percent:a.size && b.size ? Math.round(shared.length/union.size*100) : null, shared}
}

export function estimatedTotal(volumes, price) {
  if (String(price).trim()==='' || !Number.isInteger(Number(volumes)) || Number(volumes)<1 ||
      !Number.isFinite(Number(price)) || Number(price)<0) return null
  return Math.round(Number(volumes)*Number(price))
}
export function swipeDirection(start, end) {
  if (!start || !end) return null
  const dx=end.x-start.x, dy=end.y-start.y
  return Math.abs(dx)>=65 && Math.abs(dx)>Math.abs(dy)*1.5 ? (dx>0?'like':'skip') : null
}
export function groupEditions(rows, month='all') {
  const groups = new Map()
  for (const row of rows) {
    const day = String(row.publishedDate||'')
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || (month!=='all' && !day.startsWith(month))) continue
    if (!groups.has(day)) groups.set(day,[])
    groups.get(day).push(row)
  }
  return [...groups].sort(([a],[b])=>b.localeCompare(a))
}
