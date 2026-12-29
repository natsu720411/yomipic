import { initialRankingWorks } from '../ranking-data.js'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { analyticsPage, safeSearchFields, trackGa4PageView, GA4_MEASUREMENT_ID } from './analytics.js'
import { readingNote } from '../seo-reading-notes.js'
import { homeSeo, publicSeoForPath, publicSeoForSeries, canonicalPath, seriesPages, popularSeries } from '../seo-pages.js'
import { editorialLandingRows, preferredLandingWorks } from '../seo-static-data.js'
import { editorialGuide, mangaEditions } from '../seo-editorial.js'
import { expandBibliography, buildTagIndex, pickerOptions } from './catalog-index.js'
import { matchingWorks, estimatedTotal, groupEditions } from './discovery.js'
import { completedMangaPicks, completedIntentGuides } from '../completed-manga-data.js'
import { mangaCatalog, mangaCatalogGroups, mangaDiscoveryThemes } from '../manga-catalog-data.js'
import compactRows from 'virtual:yomipic-bibliography'
const madbBibliography={records:expandBibliography(compactRows,mangaCatalog)}

const archiveSlug = 'archive-unclassified'
const madbByTitle = new Map(madbBibliography.records.map(row => [row.title, row]))
const classifiedGroups = mangaCatalogGroups.filter(group => group.slug !== archiveSlug)
const tagIndex=buildTagIndex([...classifiedGroups,...mangaDiscoveryThemes])
const knownSearchTerms=new Set([...mangaCatalog.map(w=>w.title),...mangaCatalogGroups.map(g=>g.label),...mangaDiscoveryThemes.map(g=>g.label)])
const DiscoveryPanel=lazy(()=>import('./DiscoveryPanel.jsx'))
function ReadingNote({path, detail=false}) {
  const note=readingNote(path)
  if (!note) return null
  return <section className={detail?'detail-guide-section':'content-section editorial-reading-guide'} data-reading-note={path}>
    <h2>{note.heading}</h2><p>{note.copy}</p>
    <nav className="editorial-related" aria-label="関連する作品・特集">{note.links.map(([target,label])=><a key={target} href={canonicalPath(publicSeoForPath('/'+target))}>{label}<ChevronRight size={14}/></a>)}</nav>
    {note.source&&<p><a href={note.source[1]} target="_blank" rel="noopener noreferrer">{note.source[0]}</a></p>}
  </section>
}

function DeferredDiscovery(props) {
  const anchor=useRef(null)
  const [ready,setReady]=useState(()=>window.location.hash==='#favorite-discovery')
  useEffect(()=>{
    if(ready)return
    if(!('IntersectionObserver' in window)){setReady(true);return}
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){setReady(true);observer.disconnect()}
    },{rootMargin:'400px'})
    observer.observe(anchor.current)
    return ()=>observer.disconnect()
  },[ready])
  return <div id="favorite-discovery" ref={anchor}>
    {ready?<Suspense fallback={<p role="status">おすすめ機能を準備しています…</p>}><DiscoveryPanel {...props}/></Suspense>:<button type="button" className="ghost-button" onClick={()=>setReady(true)}>好きな漫画からおすすめを探す</button>}
  </div>
}
import {
  BookOpen,
  Search,
  Flame,
  TrendingUp,
  Star,
  MessageCircle,
  Bookmark,
  BookmarkCheck,
  PenLine,
  X,
  ChevronRight,
  Sparkles,
  Trophy,
  ExternalLink,
  LoaderCircle,
  Share2,
  Trash2,
} from 'lucide-react'

const moods = ['😭 泣ける', '😂 笑える', '💕 キュン', '🔥 熱い', '🤯 衝撃', '📖 一気読み']

const discoveryTopics = [
  { slug: 'romance', label: '恋愛漫画', query: '恋愛', type: 'manga', emoji: '💕', description: '胸キュンから大人の恋まで、定番の恋愛漫画を中心に探せます。' },
  { slug: 'youth', label: '青春漫画', query: '青春', type: 'manga', emoji: '🌸', description: '学校、友情、部活、成長を描く青春漫画の定番作品を探せます。' },
  { slug: 'fantasy', label: 'ファンタジー漫画', query: 'ファンタジー', type: 'manga', emoji: '✨', description: '冒険や魔法、異世界など世界観を楽しめるファンタジー漫画を探せます。' },
  { slug: 'mystery', label: 'ミステリー漫画', query: 'ミステリー', type: 'manga', emoji: '🔎', description: '謎解き、事件、サスペンスを楽しめるミステリー漫画を探せます。' },
  { slug: 'emotional', label: '泣ける漫画', query: '感動', type: 'manga', emoji: '😭', description: '家族、友情、別れ、成長を描いた心に残る漫画を探せます。' },
  { slug: 'isekai', label: '異世界漫画', query: '異世界', type: 'manga', emoji: '🪄', description: '転生・召喚・異世界冒険など人気の異世界漫画を中心に探せます。' },
  { slug: 'sports', label: 'スポーツ漫画', query: 'スポーツ', type: 'manga', emoji: '🏐', description: 'バレー、サッカー、バスケなど熱いスポーツ漫画の定番作品を探せます。' },
  { slug: 'horror', label: 'ホラー漫画', query: 'ホラー', type: 'manga', emoji: '👻', description: '怪異、都市伝説、心理ホラーなど怖くて続きが気になる漫画を探せます。' },
  { slug: 'battle', label: 'バトル漫画', query: 'バトル', type: 'manga', emoji: '🔥', description: '王道バトルからダークアクションまで、熱く読める漫画を探せます。' },
  { slug: 'comedy', label: 'コメディ漫画', query: 'コメディ', type: 'manga', emoji: '😂', description: '日常系からギャグまで、気軽に笑える漫画を探せます。' },
  { slug: 'sf', label: 'SF漫画', query: 'SF', type: 'manga', emoji: '🚀', description: '科学、宇宙、近未来をテーマにした漫画を探せます。' },
  { slug: 'food', label: 'グルメ・仕事漫画', query: 'グルメ', type: 'manga', emoji: '🍳', description: '料理、仕事、職業をテーマにした漫画を探せます。' },
  { slug: 'classic', label: '名作漫画', query: '名作漫画', type: 'manga', emoji: '🏆', description: '世代を超えて読まれている定番・名作漫画から探せます。' },
  { slug: 'historical', label: '歴史漫画', query: '歴史漫画', type: 'manga', emoji: '⚔️', description: '戦国、幕末、古代など歴史や時代を描いた漫画を探せます。' },
  { slug: 'girls', label: '少女・女性漫画', query: '少女漫画', type: 'manga', emoji: '🌷', description: '恋愛、人生、人間関係を丁寧に描く少女・女性漫画を探せます。' },
  { slug: 'school', label: '学園漫画', query: '学園漫画', type: 'manga', emoji: '🎒', description: '学校生活、青春、友情、恋愛を描く学園漫画を探せます。' },
  { slug: 'medical', label: '医療・仕事漫画', query: '医療漫画', type: 'manga', emoji: '🩺', description: '医療現場やさまざまな仕事をテーマにした漫画を探せます。' },
  { slug: 'healing', label: '日常・癒やし漫画', query: '日常漫画', type: 'manga', emoji: '☕', description: 'ゆったり読める日常系、癒やし系の漫画を探せます。' },
  { slug: 'romance', label: '恋愛小説', query: '恋愛', type: 'novel', emoji: '💗', description: '切ない恋から温かな恋愛まで、読み継がれる恋愛小説を探せます。' },
  { slug: 'youth', label: '青春小説', query: '青春', type: 'novel', emoji: '📚', description: '学生生活、友情、成長を描いた青春小説の定番作品を探せます。' },
  { slug: 'mystery', label: 'ミステリー小説', query: 'ミステリー', type: 'novel', emoji: '🕵️', description: '本格推理からサスペンスまで、人気のミステリー小説を探せます。' },
  { slug: 'fantasy', label: 'ファンタジー小説', query: 'ファンタジー', type: 'novel', emoji: '🌙', description: '壮大な世界観や不思議な物語を楽しめるファンタジー小説を探せます。' },
  { slug: 'emotional', label: '泣ける小説', query: '感動', type: 'novel', emoji: '🥹', description: '読後に余韻が残る、感動や人とのつながりを描いた小説を探せます。' },
  { slug: 'sf', label: 'SF小説', query: 'SF', type: 'novel', emoji: '🚀', description: '宇宙、未来、科学をテーマにした国内外の定番SF小説を探せます。' },
  { slug: 'horror', label: 'ホラー小説', query: 'ホラー', type: 'novel', emoji: '🕯️', description: '怪談、心理恐怖、異常な日常を描く人気ホラー小説を探せます。' },
  { slug: 'historical', label: '歴史小説', query: '歴史', type: 'novel', emoji: '🏯', description: '戦国・幕末など歴史の人物や時代を描いた定番小説を探せます。' },
]

const existingMangaTopicSlugs = new Set(discoveryTopics.filter((topic) => topic.type === 'manga').map((topic) => topic.slug))
for (const group of [...mangaCatalogGroups, ...mangaDiscoveryThemes]) {
  if (group.slug === archiveSlug || existingMangaTopicSlugs.has(group.slug)) continue
  discoveryTopics.push({
    slug: group.slug,
    label: group.label,
    query: group.query,
    type: 'manga',
    emoji: group.emoji,
    description: `${group.label}の定番・人気作品をヨミピクの漫画カタログから探せます。`,
  })
}

const searchAliases = [
  ['manga', 'ハガレン', '鋼の錬金術師'],
  ['manga', 'はがれん', '鋼の錬金術師'],
  ['manga', '進撃', '進撃の巨人'],
  ['manga', 'しんげき', '進撃の巨人'],
  ['manga', 'スラダン', 'SLAM DUNK'],
  ['manga', 'slam dunk', 'SLAM DUNK'],
  ['manga', 'ヒロアカ', '僕のヒーローアカデミア'],
  ['manga', '僕アカ', '僕のヒーローアカデミア'],
  ['manga', '東リベ', '東京卍リベンジャーズ'],
  ['manga', 'とうりべ', '東京卍リベンジャーズ'],
  ['manga', 'デスノ', 'DEATH NOTE'],
  ['manga', 'デスノート', 'DEATH NOTE'],
  ['manga', 'フリーレン', '葬送のフリーレン'],
  ['manga', '鬼滅', '鬼滅の刃'],
  ['manga', 'きめつ', '鬼滅の刃'],
  ['manga', '呪術', '呪術廻戦'],
  ['manga', 'じゅじゅつ', '呪術廻戦'],
  ['manga', 'ワンピ', 'ONE PIECE'],
  ['manga', 'ワンピース', 'ONE PIECE'],
  ['manga', 'コナン', '名探偵コナン'],
  ['manga', '薬屋', '薬屋のひとりごと'],
  ['manga', 'ファブル', 'ザ・ファブル'],
  ['manga', '五等分', '五等分の花嫁'],
  ['manga', '高木さん', 'からかい上手の高木さん'],
  ['novel', 'ヘイルメアリー', 'プロジェクト・ヘイル・メアリー'],
]

function normalizeSearchText(value) {
  return String(value || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ぁ-ゖ]/g, (char) => String.fromCharCode(char.charCodeAt(0) + 0x60))
    .replace(/[\s　・･:：!！?？,，.。'"“”‘’「」『』【】()（）\[\]<>＜＞\-―ー]/g, '')
}

const SEARCH_CACHE_KEY = 'yomipic-search-cache-v2'

function readSearchCache(type, term) {
  try {
    const all = JSON.parse(localStorage.getItem(SEARCH_CACHE_KEY) || '{}')
    const key = `${type}:${normalizeSearchText(term)}`
    const row = all[key]
    if (!row || !Array.isArray(row.items) || Date.now() - Number(row.savedAt || 0) > Number(row.ttl || 0)) return null
    return row.items
  } catch {
    return null
  }
}

function writeSearchCache(type, term, items, ttl) {
  try {
    const current = JSON.parse(localStorage.getItem(SEARCH_CACHE_KEY) || '{}')
    const key = `${type}:${normalizeSearchText(term)}`
    current[key] = { items, savedAt: Date.now(), ttl }
    const trimmed = Object.fromEntries(
      Object.entries(current)
        .sort((a, b) => Number(b[1]?.savedAt || 0) - Number(a[1]?.savedAt || 0))
        .slice(0, 80)
    )
    localStorage.setItem(SEARCH_CACHE_KEY, JSON.stringify(trimmed))
  } catch {}
}

function editDistance(a, b) {
  const left = normalizeSearchText(a)
  const right = normalizeSearchText(b)
  if (!left) return right.length
  if (!right) return left.length
  const prev = Array.from({ length: right.length + 1 }, (_, index) => index)
  for (let i = 1; i <= left.length; i += 1) {
    let diagonal = prev[0]
    prev[0] = i
    for (let j = 1; j <= right.length; j += 1) {
      const above = prev[j]
      const cost = left[i - 1] === right[j - 1] ? 0 : 1
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diagonal + cost)
      diagonal = above
    }
  }
  return prev[right.length]
}

function resolveSearchTerm(term, type) {
  const normalized = normalizeSearchText(term)
  const alias = searchAliases.find(([aliasType, value]) => aliasType === type && normalizeSearchText(value) === normalized)
  if (alias) return alias[2]

  if (normalized.length < 3) return term

  const pool = [
    ...popularSeries.filter((work) => work.type === type).map((work) => work.title),
    ...(type === 'manga' ? completedMangaPicks.map((work) => work.title) : []),
    ...(type === 'manga' ? mangaCatalog.map((work) => work.title) : []),
  ]
  const exact = pool.find((title) => normalizeSearchText(title) === normalized)
  if (exact) return exact

  let best = null
  let bestDistance = Infinity
  for (const title of pool) {
    const distance = editDistance(normalized, title)
    if (distance < bestDistance) {
      best = title
      bestDistance = distance
    }
  }
  const allowed = normalized.length <= 5 ? 1 : 2
  return best && bestDistance <= allowed ? best : term
}

function sortReviewRows(rows, mode) {
  let values = [...rows]
  if (mode === 'no-spoiler') values = values.filter((review) => !reviewBodyInfo(review.body).spoiler)
  if (mode === 'high') return values.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0) || new Date(b.created_at) - new Date(a.created_at))
  if (mode === 'low') return values.sort((a, b) => Number(a.rating || 0) - Number(b.rating || 0) || new Date(b.created_at) - new Date(a.created_at))
  return values.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
}

const intentGuides = [
  { slug: 'completed', label: '完結漫画おすすめランキング100選', query: '完結漫画', type: 'manga', emoji: '✅', description: '最後まで読める完結済み漫画100作品を、巻数・ジャンル・読み方から比較して選べます。' },
  ...completedIntentGuides.map(({ titles, seoTitle, metaDescription, ...guide }) => guide),
  { slug: 'binge', label: '一気読みしたい漫画', query: '一気読み漫画', type: 'manga', emoji: '📚', description: '続きが気になって止まりにくい、テンポよく読み進めやすい漫画を集めました。' },
  { slug: 'college', label: '大学生におすすめ漫画', query: '大学生漫画', type: 'manga', emoji: '🎓', description: '進路、人間関係、挑戦や成長など、大学生にも刺さりやすいテーマの漫画を選びました。' },
  { slug: 'short', label: '短く読める漫画', query: '短編漫画', type: 'manga', emoji: '⏱️', description: '少ない巻数や短編で読み切りやすく、初めてでも手に取りやすい漫画を集めました。' },
  { slug: 'bedtime', label: '寝る前に読みたい小説', query: '寝る前小説', type: 'novel', emoji: '🌙', description: '寝る前の静かな時間に読みやすい、やさしい余韻や落ち着いた物語の小説を選びました。' },
  { slug: 'binge', label: '一気読みしたい小説', query: '一気読み小説', type: 'novel', emoji: '⚡', description: '展開が気になり、ページをめくる手が止まりにくい小説を中心に集めました。' },
  { slug: 'college', label: '大学生におすすめ小説', query: '大学生小説', type: 'novel', emoji: '🎒', description: '青春、将来、人間関係、自分らしさなど、大学生が共感しやすい小説を選びました。' },
  { slug: 'short', label: '短く読める小説', query: '短編小説', type: 'novel', emoji: '☕', description: '短編集や比較的コンパクトな作品を中心に、すきま時間でも楽しみやすい小説を集めました。' },

]


const completedMangaGroups = [
  {
    title: 'まず読みたい名作完結漫画',
    description: '王道の人気作や、読み終えたあとまで印象に残りやすい作品から選びたい人向け。',
    titles: ['鋼の錬金術師', '進撃の巨人', 'SLAM DUNK', 'ハイキュー!!', '鬼滅の刃', 'NARUTO―ナルト―'],
  },
  {
    title: '一気読みしたい完結漫画',
    description: '謎や続きが気になり、テンポよくページを進めたい人向け。',
    titles: ['DEATH NOTE', '約束のネバーランド', '僕だけがいない街', 'サマータイムレンダ', '彼方のアストラ', 'ゴールデンカムイ'],
  },
  {
    title: '比較的短く読み切りやすい完結漫画',
    description: '長編よりも、まずはまとまった物語を読み切りたい人向け。',
    titles: ['彼方のアストラ', '聲の形', 'チ。―地球の運動について―', '僕だけがいない街', '寄生獣', '四月は君の嘘'],
  },
  {
    title: '恋愛・青春を楽しめる完結漫画',
    description: '恋愛や成長、人間関係をじっくり味わいたい人向け。',
    titles: ['君に届け', 'ちはやふる', 'かぐや様は告らせたい', 'のだめカンタービレ', 'フルーツバスケット', '銀の匙 Silver Spoon'],
  },
]

const completedQuickPickTitles = ['鋼の錬金術師', '進撃の巨人', 'DEATH NOTE']
const completedComparisonTitles = ['鋼の錬金術師', '進撃の巨人', 'DEATH NOTE', '彼方のアストラ', 'SLAM DUNK', '君に届け', '五等分の花嫁', 'BANANA FISH', 'MONSTER', '寄生獣', 'チ。―地球の運動について―', 'ザ・ファブル']

const completedSelectionCriteria = [
  { title: '最後まで読める', text: '完結済みの作品を中心に、結末までまとめて読める候補を掲載しています。' },
  { title: '巻数が分かる', text: '通常コミックス版を基準に全巻数を表示。版によって違う作品は注記しています。' },
  { title: 'ジャンルを広く', text: 'バトル、恋愛、スポーツ、SF、ミステリー、人間ドラマまで偏りすぎないように選んでいます。' },
  { title: '読み方で選べる', text: '短く読み切る、一気読みする、長編に浸るなど、読みたい時間に合わせて絞り込めます。' },
]

function completedLengthText(work) {
  const count = completedVolumeCount(work)
  if (!count) return '巻数を確認'
  if (count <= 5) return 'かなり短め'
  if (count <= 10) return '短め'
  if (count <= 20) return '中くらい'
  return '長編'
}


function curatedSeriesInfo(type, title) {
  const normalized = seriesTitle(title)
  if (type === 'manga') {
    const completed = completedMangaPicks.find((work) => seriesKey('manga', work.title) === seriesKey('manga', normalized))
    if (completed) return { ...completed, type: 'manga', curated: true, completed: true }
  }
  const popular = popularSeries.find((work) => work.type === type && seriesKey(work.type, work.title) === seriesKey(type, normalized))
  return popular ? { ...popular, curated: true } : null
}


// Confirmed official links; absent entries mean unconfirmed, not "not adapted".
const verifiedAdaptations = {
  "Lv 1魔王とワンルーム勇者": {"anime":"https://lv1room.com/"},
  "ひとりぼっちの異世界攻略": {"anime":"https://bocchi-kouryaku.com/","relatedOriginal":true},
  "魔法使い黎明期": {"anime":"https://www.tbs.co.jp/tbs-ch/item/a0412/","relatedOriginal":true},
  "乙女ゲー世界はモブに厳しい世界です": {"anime":"https://www.ytv.co.jp/mobseka/","relatedOriginal":true},
  "てんぷる": {"anime":"https://www.kodansha.co.jp/titles/1000032549"},
  "星降る王国のニナ": {"anime":"https://www.bs-asahi.co.jp/hoshi-nina-anime/"},
  "最近雇ったメイドが怪しい": {"anime":"https://magazine.jp.square-enix.com/top/anime/detail/saikin/"},
  "うちの師匠はしっぽがない": {"anime":"https://www.bs-asahi.co.jp/shippona-anime/"},
  "チート薬師のスローライフ : 異世界に作ろうドラッグストア": {"anime":"https://www.cheat-kusushi.jp/","relatedOriginal":true},
  "九龍ジェネリックロマンス": {"anime":"https://www.kowloongr.jp/anime/","live":"https://www.kowloongr.jp/movie/"},
  "パリピ孔明": {"anime":"https://paripikoumei-anime.com/tv/"},
  "外科医エリーゼ": {"anime":"https://surgeon-elise.com/"},
  "王様ランキング": {"anime":"https://osama-ranking.com/"},
  "道産子ギャルはなまらめんこい": {"anime":"https://www.tv-tokyo.co.jp/anime/dosankogal/"},
  "ささやくように恋を唄う": {"anime":"https://sasakoi-anime.com/"},
  '鬼滅の刃': {anime:'https://kimetsu.com/anime/'},
  'BLEACH': {anime:'https://bleach-anime.com/'},
  '逃げ上手の若君': {anime:'https://nigewaka.run/'},
  'ハイキュー!!': {anime:'https://haikyu.jp/index.html'},
  'SPY×FAMILY': {anime:'https://spy-family.net/tvseries/'},
  '葬送のフリーレン': {anime:'https://frieren-anime.jp/'},
  '薬屋のひとりごと': {anime:'https://magazine.jp.square-enix.com/top/anime/detail/kusuriya/'},
  'キングダム': {anime:'https://kingdom-the-movie.jp/series3/origin/index.html',live:'https://kingdom-the-movie.jp/intro/index.html'},
  'ゴールデンカムイ': {live:'https://kamuy-movie.com/movie/index.html'},
}
const officialReadingGuides = [
  {name:'ドラゴンボール',titles:['DRAGON BALL','ドラゴンボール超'],note:'原作DRAGON BALLを読み、続編のドラゴンボール超へ進むのが分かりやすいです。',url:'https://dragon-ball-official.com/about'},
  {name:'ジョジョの奇妙な冒険',titles:['ジョジョの奇妙な冒険'],note:'原作の第1部から部番号順に読み進めるのがおすすめです。公式コミックス一覧で各部を確認できます。',url:'https://jojo-portal.com/comics/'},
  {name:'NARUTO / BORUTO',titles:['NARUTO―ナルト―','BORUTO―ボルト―'],note:'まずNARUTO本編、その後に次世代を描くBORUTOを読むと分かりやすいです。',url:'https://www.shonenjump.com/j/rensai/boruto/'},
  {name:'進撃の巨人',titles:['進撃の巨人','進撃の巨人 悔いなき選択'],note:'本編を先に読み、リヴァイの過去を描く外伝を後から読むのがおすすめです。',url:'https://www.kodansha.co.jp/titles/1000006632'},
  {name:'名探偵コナン',titles:['名探偵コナン','名探偵コナン ゼロの日常'],note:'本編で登場人物を知ってから、ゼロの日常を外伝として楽しめます。',url:'https://shogakukan-comic.jp/book-series?cd=47391'},
]
const officialSampleLinks = {'名探偵コナン ゼロの日常':'https://shogakukan-comic.jp/book-series?cd=47391',
  'ONE PIECE':'https://www.shonenjump.com/j/rensai/onepiece/',
  'しのびごと':'https://www.shonenjump.com/j/rensai/shinobigoto/',
  '悪祓士のキヨシくん':'https://www.shonenjump.com/j/rensai/exorcistkiyoshi/',
  '魔男のイチ':'https://www.shonenjump.com/j/rensai/madannoichi/',
  'ルリドラゴン':'https://www.shonenjump.com/j/rensai/ruri/',
  '鵺の陰陽師':'https://www.shonenjump.com/j/rensai/nueno/',
  'あかね噺':'https://www.shonenjump.com/j/rensai/akane/'
}
function StorePriceComparison({title, volumeCount, track}) {
  const [prices,setPrices]=useState({})
  const [volume,setVolume]=useState('')
  const [unitPrice,setUnitPrice]=useState('')
  const [count,setCount]=useState(volumeCount || '')
  const total=estimatedTotal(count,unitPrice)
  const query=encodeURIComponent(title+(volume?' '+volume+'巻':''))
  const stores=[['楽天Kobo','https://books.rakuten.co.jp/search?sitem='+query],['Amazon Kindle','https://www.amazon.co.jp/s?k='+query+'&i=digital-text'],['BOOK☆WALKER','https://bookwalker.jp/search/?word='+query]]
  const comparable=Object.entries(prices).filter(([,p])=>p!==''&&Number.isFinite(Number(p))&&Number(p)>=0)
  const cheapest=comparable.length>=2?Math.min(...comparable.map(([,p])=>Number(p))):null
  return <section className="detail-guide-section"><h2>電子書籍ストア比較</h2><p>各ストアで同じ巻・版の税込価格を確認して入力すると比較できます。価格は自動取得していません。</p><label>巻数（任意） <input type="number" min="1" max="999" value={volume} onChange={e=>{setVolume(e.target.value);setPrices({})}}/></label><div className="detail-facts">{stores.map(([name,href])=><div key={name} style={{display:'grid',gap:8,flex:'1 1 170px'}}><a href={href} target="_blank" rel="noopener noreferrer" onClick={()=>track('yomipic_bookshop_click',{shop:name,placement:'price_comparison'})}>{name}で確認</a><label>税込価格（円）<input type="number" min="0" max="999999" step="1" inputMode="numeric" value={prices[name]??''} onChange={e=>setPrices(prev=>({...prev,[name]:e.target.value}))}/></label>{cheapest!==null&&prices[name]!==''&&Number(prices[name])===cheapest&&<strong>入力した中で最安</strong>}</div>)}</div><small>クーポンやポイント還元は含めません。最終価格は各書店で確認してください。</small><h3>全巻購入の概算</h3><div className="yp-chips"><label>巻数<input type="number" min="1" max="9999" value={count} onChange={e=>setCount(e.target.value)}/></label><label>1巻あたりの税込価格（円）<input type="number" min="0" inputMode="numeric" value={unitPrice} onChange={e=>setUnitPrice(e.target.value)}/></label></div><p role="status">{total===null?'巻数と1巻の価格を入力してください。':'概算 '+total.toLocaleString('ja-JP')+'円'}</p><small>全巻が同じ価格の場合の試算です。実売価格ではありません。</small></section>
}
function localDayKey() {const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function localMangaProfile(catalogue, library, progress) {
  const titles=new Set(library.filter(w=>w.type==='manga').map(w=>w.title))
  const counts=new Map()
  for(const work of catalogue)if(titles.has(work.title))counts.set(work.category,(counts.get(work.category)||0)+(progress[seriesKey('manga',work.title)]?.favorite?2:1))
  return [...counts.entries()].sort((a,b)=>b[1]-a[1]).slice(0,3)
}

function catalogDetail(type, title) {
  const canonical=publicSeoForSeries(type,title)
  title=canonical?.workTitle||title
  const curated = curatedSeriesInfo(type, title) || canonical
  const catalog = type === 'manga' ? mangaCatalog.find(work => seriesKey(type, work.title) === seriesKey(type, title)) : null
  if (!curated && !catalog) return null
  return {id: 'catalog-' + encodeURIComponent(title), type, title, seriesTitle: title, author: curated?.author || madbByTitle.get(catalog?.title)?.author || '', genre: curated?.category || catalog?.category || (type === 'manga' ? '漫画' : '小説'), metadataStatus: 'pending'}
}

function rankingHref(type) {
  return `/ranking/${type === 'novel' ? 'novel' : 'manga'}`
}

function topicHref(topic) {
  return `/theme/${topic.type}/${topic.slug}`
}

function guideHref(guide) {
  return `/guide/${guide.type}/${guide.slug}`
}

function seriesHref(work) {
  const title = seriesTitle(work?.seriesTitle || work?.title || '')
  if (!title) return '#'
  const type=work?.type==='novel'?'novel':'manga'
  const known=publicSeoForSeries(type,title)
  return known?canonicalPath(known):`/series/${type}/${encodeURIComponent(title)}`
}

function landingForQuery(query, type) {
  const topic = discoveryTopics.find((item) => item.query === query && item.type === type)
  if (topic) return { kind: 'theme', item: topic }
  const guide = intentGuides.find((item) => item.query === query && item.type === type)
  if (guide) return { kind: 'guide', item: guide }
  return null
}

function searchHref(query, type) {
  const landing = landingForQuery(query, type)
  if (landing?.kind === 'theme') return topicHref(landing.item)
  if (landing?.kind === 'guide') return guideHref(landing.item)

  const params = new URLSearchParams({
    q: query,
    type: type === 'novel' ? 'novel' : 'manga',
  })
  return `/?${params.toString()}`
}

function searchPageLabel(query, type) {
  const landing = landingForQuery(query, type)
  return landing?.item?.label || `${query}${type === 'novel' ? '小説' : '漫画'}`
}

function routeInfo() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  const rankingMatch = path.match(/^\/ranking\/(manga|novel)$/)
  if (rankingMatch) return { kind: 'ranking', type: rankingMatch[1] }

  const themeMatch = path.match(/^\/theme\/(manga|novel)\/([a-z0-9-]+)$/)
  if (themeMatch) {
    const topic = discoveryTopics.find((item) => item.type === themeMatch[1] && item.slug === themeMatch[2])
    if (topic) return { kind: 'theme', type: topic.type, topic }
  }

  const guideMatch = path.match(/^\/guide\/(manga|novel)\/([a-z0-9-]+)$/)
  if (guideMatch) {
    const guide = intentGuides.find((item) => item.type === guideMatch[1] && item.slug === guideMatch[2])
    if (guide) return { kind: 'guide', type: guide.type, guide }
  }

  const seriesMatch = path.match(/^\/series\/(manga|novel)\/(.+)$/)
  if (seriesMatch) {
    try {
      return { kind: 'series', type: seriesMatch[1], title: decodeURIComponent(seriesMatch[2]) }
    } catch {
      return { kind: 'series', type: seriesMatch[1], title: seriesMatch[2] }
    }
  }

  return { kind: 'home' }
}

function getDeviceId() {
  const key = 'yomipic-device-id'
  let id = localStorage.getItem(key)
  if (!id) {
    id = crypto.randomUUID ? crypto.randomUUID() : `device-${Date.now()}-${Math.random().toString(36).slice(2)}`
    localStorage.setItem(key, id)
  }
  return id
}

function dbWorkId(work) {
  return `${work.type || 'book'}::${work.id}`
}

function seriesWorkId(work) {
  const type = work?.type === 'novel' ? 'novel' : 'manga'
  const title = seriesTitle(work?.seriesTitle || work?.title || '')
  return `${type}::series-${encodeURIComponent(title.normalize('NFKC').toLowerCase())}`
}

function seriesTitle(value) {
  return String(value || '')
    .normalize('NFKC')
    .trim()
    .replace(/\s*(?:モノクロ版|カラー版|デジタル版|電子版|分冊版|新装版|完全版)\s*$/iu, '')
    .replace(/\s*(?:第?\s*[0-9]+\s*巻|vol\.?\s*[0-9]+|volume\s*[0-9]+|[（(]\s*[0-9]+\s*[）)]|\s[0-9]{1,3})\s*$/iu, '')
    .replace(/\s*(?:モノクロ版|カラー版|デジタル版|電子版|分冊版|新装版|完全版)\s*$/iu, '')
    .trim()
}

function seriesKey(type, title) {
  const normalized = seriesTitle(title)
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s　・･:：!！?？,，.。'"“”‘’「」『』【】()（）\[\]<>＜＞\-―ー]/g, '')
  return `${type || 'book'}::${normalized}`
}

function sourceBookId(work) {
  if (!work) return ''
  if (work.sourceId) return String(work.sourceId)
  const id = String(work.id || '')
  return id.startsWith('google-') ? id.slice(7) : ''
}

function detailHref(work) {
  return seriesHref(work)
}

function buildDetailUrl(work) {
  return new URL(seriesHref(work), window.location.origin).toString()
}

function rowWork(row) {
  const [type = 'book', id = row.work_id] = String(row.work_id || '').split('::')
  return {
    id,
    dbId: row.work_id,
    type,
    title: row.title,
    author: row.author || '',
    genre: row.genre || (type === 'manga' ? '漫画' : '小説'),
    image: row.image_url || '',
    score: 0,
    reviews: 0,
    saves: 0,
    tagline: 'ヨミピクで読者から反応が集まっている作品です。',
  }
}

// Bounded, shared queue for visible catalog images. No automatic bulk downloads.
const coverMemo = new Map()
const coverKnownTitles = new Set(mangaCatalog.map(w=>w.title))
const coverQueue = []
let coverActive = 0
let coverRequests = 0
let coverPaused = false
const coverRequestLimit = 60
function drainCoverQueue(){
  while(coverActive<2 && coverQueue.length){
    const job=coverQueue.shift()
    if(coverPaused || coverRequests>=coverRequestLimit){job.resolve(null);coverMemo.delete(job.title);continue}
    coverActive++;coverRequests++
    fetch('/api/books?mode=cover&v=4&type=manga&q='+encodeURIComponent(job.title),{signal:AbortSignal.timeout(16000)})
      .then(async response=>{
        if(response.status===429||response.status===503)coverPaused=true
        if(!response.ok)throw Error('cover unavailable')
        const data=await response.json()
        if(data.title!==job.title || !data.cover?.image)return null
        const url=new URL(data.cover.image)
        if(url.protocol!=='https:' || (url.hostname!=='cover.openbd.jp'&&!/^(?:(?:[a-z0-9-]+\.)?books\.google\.[a-z.]+|books\.googleusercontent\.com)$/.test(url.hostname)))return null
        const alternates=(Array.isArray(data.cover.alternates)?data.cover.alternates:[]).filter(value=>{try{const u=new URL(value);return u.protocol==='https:'&&/^(?:(?:[a-z0-9-]+\.)?books\.google\.[a-z.]+|books\.googleusercontent\.com)$/.test(u.hostname)}catch{return false}})
        let openbd=null
        try{const u=new URL(data.cover.openbd?.image);if(u.protocol==='https:'&&u.hostname==='cover.openbd.jp')openbd=data.cover.openbd}catch{}
        return {...data.cover,alternates,openbd}
      }).then(job.resolve).catch(()=>{coverMemo.delete(job.title);job.resolve(null)})
      .finally(()=>{coverActive--;drainCoverQueue()})
  }
}
function requestCatalogCover(title){
  if(coverMemo.has(title))return coverMemo.get(title)
  if(coverPaused||coverRequests>=coverRequestLimit)return Promise.resolve(null)
  const promise=new Promise(resolve=>coverQueue.push({title,resolve}))
  coverMemo.set(title,promise);drainCoverQueue()
  return promise
}
function CatalogCover({work,eager=false,fallbackImages=[]}){
  const node=useRef(null)
  const [cover,setCover]=useState(null)
  const [coverPending,setCoverPending]=useState(true)
  const [imageIndex,setImageIndex]=useState(0)
  const [dimensions,setDimensions]=useState(null)
  const [verifiedOpenBD,setVerifiedOpenBD]=useState(null)
  useEffect(()=>{
    let active=true
    setCoverPending(true);setCover(null);setImageIndex(0);setDimensions(null);setVerifiedOpenBD(null)
    const load=()=>requestCatalogCover(work.title).then(value=>{if(active&&value){setCover(value);setImageIndex(0);setDimensions(null)}if(active)setCoverPending(false)})
    if(!node.current)return
    if(eager||!('IntersectionObserver' in window)){load();return ()=>{active=false}}
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();load()}
    },{rootMargin:'120px'})
    observer.observe(node.current)
    return ()=>{active=false;observer.disconnect()}
  },[work.title,eager])
  useEffect(()=>{
    const candidate=cover?.openbd
    if(!candidate||candidate.image===cover.image)return
    let active=true
    const probe=new Image()
    probe.onload=()=>{
      if(active&&probe.naturalWidth>=Math.max(180,cover.imageWidth||0)&&probe.naturalHeight>=180){
        setVerifiedOpenBD(candidate);setImageIndex(0);setDimensions(null)
      }
    }
    probe.src=candidate.image
    return()=>{active=false;probe.onload=null;probe.onerror=null}
  },[cover])
  const images=[...new Set([verifiedOpenBD?.image,...(cover?[cover.image,...(cover.alternates||[])]:[]),...fallbackImages].filter(Boolean))]
  const image=images[imageIndex]
  return <div className="catalogue-cover-image" ref={node}>
    {image?<img key={image} src={image} alt={work.title+'の書影'} title={(image===verifiedOpenBD?.image?verifiedOpenBD.editionTitle:cover?.editionTitle)||work.title} width="128" height="182" loading={eager?'eager':'lazy'} fetchPriority={eager?'high':'auto'} decoding="async" style={dimensions?{maxWidth:dimensions.w+'px',maxHeight:dimensions.h+'px'}:undefined} onError={()=>{setDimensions(null);setImageIndex(i=>i+1)}} onLoad={e=>{const w=e.currentTarget.naturalWidth,h=e.currentTarget.naturalHeight;if(w<20||h<20){setDimensions(null);setImageIndex(i=>i+1)}else setDimensions({w,h})}}/>:<div className="catalogue-cover-placeholder"><BookOpen size={23} aria-hidden="true"/><strong>{work.title}</strong><small>{coverPending?'書影確認中':'書影未取得'}</small></div>}
  </div>
}

function Cover({ work, small = false, eager = false }) {
  const candidates = [...new Set([work.image, ...(Array.isArray(work.imageCandidates) ? work.imageCandidates : [])].filter(Boolean))]
  const [imageIndex, setImageIndex] = useState(0)

  useEffect(() => {
    setImageIndex(0)
  }, [work.id, work.sourceId, work.image, work.title])

  const activeImage = candidates[imageIndex] || ''

  if(eager && work.type==='manga' && coverKnownTitles.has(work.title))return <div className={`cover cover-photo ${small?'cover-small':''} cover-catalog-fallback`}><CatalogCover work={work} eager fallbackImages={candidates}/></div>

  if (activeImage) {
    return (
      <div className={`cover cover-photo ${small ? 'cover-small' : ''}`}>
        <img
          src={activeImage}
          alt={`${work.title}の書影`}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : 'auto'}
          decoding="async"
          width="240"
          height="340"
          onError={() => setImageIndex((index) => index + 1)}
          onLoad={e=>{if(e.currentTarget.naturalWidth<20||e.currentTarget.naturalHeight<20)setImageIndex(index=>index+1)}}
        />
      </div>
    )
  }

  if(work.type==='manga'&&coverKnownTitles.has(work.title))return <div className={`cover cover-photo ${small?'cover-small':''} cover-catalog-fallback`}><CatalogCover work={work}/></div>

  return (
    <div className={`cover ${small ? 'cover-small' : ''}`} style={{ background: work.accent || 'linear-gradient(145deg,#7c3aed,#ec4899)' }}>
      <div className="cover-mark">Y</div>
      <div className="cover-copy">
        <span>{work.type === 'manga' ? 'COMIC' : 'NOVEL'}</span>
        <strong>{work.title}</strong>
      </div>
    </div>
  )
}

function Stars({ score }) {
  if (!score) return <span className="score muted-score">評価前</span>
  return (
    <span className="score">
      <Star size={15} fill="currentColor" />
      {Number(score).toFixed(1)}
    </span>
  )
}

function ResultCard({ work, saved, read, saveCount, reviewCount, onSave, onRead, onReview, onOpen, saving }) {
  return (
    <article className="work-card real-work-card">
      <a
        className="work-cover-button"
        href={detailHref(work)}
        onClick={(event) => { event.preventDefault(); onOpen(work) }}
        aria-label={`${work.title}の詳細を見る`}
      >
        <Cover work={work} />
      </a>
      <div className="work-body">
        <div className="work-meta">{work.genre || '書籍'}</div>
        <a className="work-title-button" href={detailHref(work)} onClick={(event) => { event.preventDefault(); onOpen(work) }}>{work.title}</a>
        <p className="author">{work.author || '著者情報なし'}</p>
        <div className="metrics result-metrics">
          <Stars score={work.score} />
          <span><MessageCircle size={14} /> {reviewCount}</span>
          <span><Bookmark size={14} /> {saveCount}</span>
        </div>
        <div className="card-actions">
          <button className="ghost-button" onClick={() => onReview(work)}>
            <PenLine size={16} /> 感想
          </button>
          {work.infoLink ? (
            <a className="info-link" href={work.infoLink} target="_blank" rel="noreferrer" aria-label="Google Booksで作品情報を見る">
              <ExternalLink size={17} />
            </a>
          ) : null}
          <button
            className={`wishlist-button ${saved ? 'saved' : ''}`}
            onClick={() => onSave(work)}
            disabled={saving}
            aria-label={saved ? '読みたいを解除' : '読みたいに追加'}
          >
            {saving ? <LoaderCircle size={17} className="spin" /> : saved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
            <span>{saving ? '更新中' : saved ? '読みたい解除' : '読みたい'}</span>
          </button>
          <button
            className={`read-button compact ${read ? 'read' : ''}`}
            onClick={() => onRead(work)}
            aria-label={read ? '読んだを解除' : '読んだ作品に追加'}
          >
            <BookOpen size={16} />
            <span>{read ? '読んだ ✓' : '読んだ'}</span>
          </button>
        </div>
      </div>
    </article>
  )
}


const SPOILER_PREFIX = '[[YOMIPIC_SPOILER]]'

function reviewBodyInfo(body) {
  const raw = String(body || '')
  if (!raw.startsWith(SPOILER_PREFIX)) return { spoiler: false, text: raw }
  return { spoiler: true, text: raw.slice(SPOILER_PREFIX.length).trimStart() }
}

function ReviewBody({ body }) {
  const [revealed, setRevealed] = useState(false)
  const info = reviewBodyInfo(body)

  if (!info.spoiler) return <p>{info.text}</p>

  return (
    <div className={`spoiler-review ${revealed ? 'revealed' : ''}`}>
      <div className="spoiler-review-head">
        <strong>ネタバレあり</strong>
        <button type="button" onClick={() => setRevealed((value) => !value)}>
          {revealed ? '隠す' : '内容を見る'}
        </button>
      </div>
      {revealed
        ? <p>{info.text}</p>
        : <p className="spoiler-placeholder">内容を隠しています。読みたい場合だけ表示してください。</p>}
    </div>
  )
}

function workSnapshot(work) {
  return {
    id: work?.id || '',
    sourceId: work?.sourceId || '',
    type: work?.type === 'novel' ? 'novel' : 'manga',
    title: seriesTitle(work?.seriesTitle || work?.title || ''),
    author: work?.author || '',
    genre: work?.genre || '',
    image: work?.image || '',
    infoLink: work?.infoLink || '',
  }
}

function completedGenreGroup(category) {
  const value = String(category || '')
  if (/スポーツ|競技/.test(value)) return 'sports'
  if (/恋愛|ラブコメ|青春|学園|音楽/.test(value)) return 'romance'
  if (/サスペンス|ミステリー|SF/.test(value)) return 'mystery'
  if (/バトル|ファンタジー|ヒーロー|冒険/.test(value)) return 'action'
  return 'other'
}

function completedVolumeCount(work) {
  const match = String(work?.volumes || '').match(/\d+/)
  return match ? Number(match[0]) : 0
}


function completedLengthLabel(work) {
  const count = completedVolumeCount(work)
  if (!count) return '巻数を確認'
  if (count <= 10) return '短め・読み切りやすい'
  if (count <= 20) return 'ほどよい長さ'
  return 'じっくり長編'
}

function MangaComparison({ works, onRemove, onClear, onShare, shareStatus }) {
  return (
    <section className="manga-compare-panel" id="manga-compare" aria-labelledby="manga-compare-title">
      <div className="manga-compare-head">
        <div>
          <span>COMPARE</span>
          <h3 id="manga-compare-title">気になる漫画を比べる</h3>
          <p>最大3作品。巻数・ジャンル・読みごたえを並べて、次の1冊を決められます。</p>
        </div>
        {works.length > 0 && (
          <div className="manga-compare-head-actions">
            {works.length >= 2 && <button type="button" onClick={onShare}><Share2 size={13} /> 比較を共有</button>}
            <button type="button" onClick={onClear}>すべて外す</button>
            {shareStatus && <small>{shareStatus}</small>}
          </div>
        )}
      </div>

      {works.length < 2 ? (
        <div className="manga-compare-empty">
          <strong>{works.length ? 'あと1作品選ぶと比較できます' : '「比較に追加」を2〜3作品押してください'}</strong>
          <span>選択中 {works.length}/3</span>
          {works.length === 1 && (
            <button type="button" onClick={() => onRemove(works[0])}>「{works[0].title}」を外す</button>
          )}
        </div>
      ) : (
        <div className="manga-compare-scroll">
          <div className="manga-compare-grid" style={{ '--compare-count': works.length }}>
            <div className="compare-labels" aria-hidden="true">
              <strong>作品</strong>
              <span>巻数</span>
              <span>ジャンル</span>
              <span>読みごたえ</span>
              <span>こんな人に</span>
            </div>
            {works.map((work) => (
              <article key={work.title} className="compare-work">
                <div className="compare-work-title">
                  <small>{work.category}</small>
                  <strong>{work.title}</strong>
                  <em>{work.author}</em>
                </div>
                <b>{work.volumes || '未確認'}</b>
                <span>{work.category}</span>
                <span>{completedLengthLabel(work)}</span>
                <p>{work.note}</p>
                <div className="compare-work-actions">
                  <a href={seriesHref({ type: 'manga', title: work.title })}>作品を見る <ChevronRight size={14} /></a>
                  <button type="button" onClick={() => onRemove(work)}>外す</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

export default function App() {
  const [type, setType] = useState('manga')
  const [sort, setSort] = useState('weekly')
  const [query, setQuery] = useState('')
  const [saved, setSaved] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem('yomipic-saved') || '[]')) } catch { return new Set() }
  })
  const [localSavedWorks, setLocalSavedWorks] = useState(() => {
    try {
      const value = JSON.parse(localStorage.getItem('yomipic-local-saved-works') || '[]')
      return Array.isArray(value) ? value.slice(0, 200) : []
    } catch { return [] }
  })
  const [selected, setSelected] = useState(null)
  const [detailWork, setDetailWork] = useState(()=>{const route=routeInfo();return route.kind==='series'?catalogDetail(route.type,route.title):null})
  const [detailReturnUrl, setDetailReturnUrl] = useState('')
  const [shareStatus, setShareStatus] = useState('')
  const [reviewOpen, setReviewOpen] = useState(false)
  const [rating, setRating] = useState(5)
  const [mood, setMood] = useState('')
  const [reviewText, setReviewText] = useState('')
  const [reviewSpoiler, setReviewSpoiler] = useState(false)
  const [readWorks, setReadWorks] = useState(() => {
    try {
      const value = JSON.parse(localStorage.getItem('yomipic-read-works') || '[]')
      return Array.isArray(value) ? value.slice(0, 200) : []
    } catch { return [] }
  })
  const [recentEditions, setRecentEditions] = useState([])
  const [recentEditionStatus, setRecentEditionStatus] = useState('idle')
  const [editionMonth,setEditionMonth]=useState('all')
  const [shelfQuery,setShelfQuery]=useState('')
  const [shelfStatus,setShelfStatus]=useState('all')
  const [catalogueHideRead,setCatalogueHideRead]=useState(false)
  const [groupLimits,setGroupLimits]=useState({})
  const searchSequence=useRef(0)
  const [backupStatus, setBackupStatus] = useState('')
  const [randomWork, setRandomWork] = useState(null)
  const [readingGoal, setReadingGoal] = useState(() => {try{return Math.max(1,Math.min(100,Number(localStorage.getItem('yomipic-month-goal'))||5))}catch{return 5}})
  const [readingDates, setReadingDates] = useState(() => {try{const value=JSON.parse(localStorage.getItem('yomipic-read-dates')||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:{}}catch{return {}}})
  const [favoriteOrder,setFavoriteOrder] = useState('saved')
  useEffect(()=>{try{localStorage.setItem('yomipic-month-goal',String(readingGoal));localStorage.setItem('yomipic-read-dates',JSON.stringify(readingDates))}catch{}},[readingGoal,readingDates])
  const [recentViews, setRecentViews] = useState(() => {
    try {
      const value = JSON.parse(localStorage.getItem('yomipic-recent-views') || '[]')
      return Array.isArray(value) ? value.slice(0, 8) : []
    } catch { return [] }
  })
  const [completedVolumeFilter, setCompletedVolumeFilter] = useState('all')
  const [completedGenreFilter, setCompletedGenreFilter] = useState('all')
  const [completedSort, setCompletedSort] = useState('rank')
  const [diagnosisAnswers, setDiagnosisAnswers] = useState({ mood: '', length: '', pace: '' })
  const [compareTitles, setCompareTitles] = useState(() => {
    try {
      const value = new URLSearchParams(window.location.search).get('compare') || ''
      return [...new Set(value.split('|').map((item) => item.trim()))].filter((title) => mangaCatalog.some((work) => work.title === title)||completedMangaPicks.some((work) => work.title === title)).slice(0, 3)
    } catch { return [] }
  })
  const [searchFocused, setSearchFocused] = useState(false)
  const [catalogueExpanded, setCatalogueExpanded] = useState(false)
  const [catalogueQuery, setCatalogueQuery] = useState('')
  const [similarCompletedOnly,setSimilarCompletedOnly]=useState(false)
  const [readingProgress, setReadingProgress] = useState(() => { try { return JSON.parse(localStorage.getItem('yomipic-progress-v1') || '{}') || {} } catch { return {} } })
  useEffect(() => { try { localStorage.setItem('yomipic-progress-v1', JSON.stringify(readingProgress)) } catch {} }, [readingProgress])
  const [includedTags,setIncludedTags]=useState([])
  const [excludedTags,setExcludedTags]=useState([])
  const [adaptationFilter,setAdaptationFilter]=useState('all')
  const [libraryTitle,setLibraryTitle]=useState('')
  const [librarySearch,setLibrarySearch]=useState('')
  const [libraryFolderFilter,setLibraryFolderFilter]=useState('')
  const [catalogueView,setCatalogueView]=useState('covers')
  const [catalogueGroup, setCatalogueGroup] = useState('all')
  const [catalogueStatus, setCatalogueStatus] = useState('all')
  const [catalogueLength, setCatalogueLength] = useState('all')
  const [catalogueSort, setCatalogueSort] = useState('featured')
  const [searchHistory, setSearchHistory] = useState(() => {
    try {
      const value = JSON.parse(localStorage.getItem('yomipic-search-history') || '[]')
      return Array.isArray(value) ? value.slice(0, 6) : []
    } catch { return [] }
  })
  const [diagnosisShareStatus, setDiagnosisShareStatus] = useState('')
  const [compareShareStatus, setCompareShareStatus] = useState('')
  const [showComparePanel,setShowComparePanel]=useState(false)
  useEffect(()=>{if(!showComparePanel)return;const onKey=e=>{if(e.key==='Escape')setShowComparePanel(false)};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey)},[showComparePanel])
  const [reviewSort, setReviewSort] = useState('new')
  const [detailReviewSort, setDetailReviewSort] = useState('new')
  const [installPrompt, setInstallPrompt] = useState(null)
  const [isInstalled, setIsInstalled] = useState(() => window.matchMedia?.('(display-mode: standalone)')?.matches || false)
  const [sharedReviews, setSharedReviews] = useState([])
  const [sharedSaves, setSharedSaves] = useState([])
  const [starterByType, setStarterByType] = useState(()=>({manga:initialRankingWorks('manga'),novel:initialRankingWorks('novel')}))
  const [rankingLoading, setRankingLoading] = useState(false)
  const [communityError, setCommunityError] = useState('')
  const [communityAvailable, setCommunityAvailable] = useState(true)
  const [communityStatus, setCommunityStatus] = useState('')
  const [postingReview, setPostingReview] = useState(false)
  const [deletingReviewId, setDeletingReviewId] = useState(null)
  const [savingId, setSavingId] = useState('')
  const [deviceId] = useState(() => getDeviceId())
  const [liveResults, setLiveResults] = useState([])
  const [showExtraLandingResults,setShowExtraLandingResults]=useState(false)
  const [liveLoading, setLiveLoading] = useState(false)
  const [liveError, setLiveError] = useState('')
  const [hasSearched, setHasSearched] = useState(false)
  const [pageRoute, setPageRoute] = useState(() => routeInfo())
  const lastTrackedPage = useRef('')
  const standaloneDetail=Boolean(detailWork&&pageRoute.kind==='series'&&!detailReturnUrl)

  useEffect(() => {
    localStorage.setItem('yomipic-saved', JSON.stringify([...saved]))
  }, [saved])

  useEffect(() => {
    localStorage.setItem('yomipic-local-saved-works', JSON.stringify(localSavedWorks))
  }, [localSavedWorks])

  useEffect(() => {
    localStorage.setItem('yomipic-read-works', JSON.stringify(readWorks))
  }, [readWorks])

  useEffect(() => {
    localStorage.setItem('yomipic-recent-views', JSON.stringify(recentViews))
  }, [recentViews])

  useEffect(() => {
    localStorage.setItem('yomipic-search-history', JSON.stringify(searchHistory))
  }, [searchHistory])

  useEffect(() => {
    const onBeforeInstall = (event) => {
      event.preventDefault()
      setInstallPrompt(event)
    }
    const onInstalled = () => {
      setInstallPrompt(null)
      setIsInstalled(true)
      trackEvent('yomipic_pwa_installed')
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  useEffect(() => {
    if (!detailWork?.title) return
    const next = workSnapshot(detailWork)
    const key = seriesKey(next.type, next.title)
    setRecentViews((prev) => [
      next,
      ...prev.filter((item) => seriesKey(item.type, item.title) !== key),
    ].slice(0, 8))
  }, [detailWork])

  const readSeriesKeys = useMemo(
    () => new Set(readWorks.map((work) => seriesKey(work.type, work.title))),
    [readWorks],
  )

  const filteredCompletedMangaPicks = useMemo(() => {
    const filtered = completedMangaPicks.filter((work) => {
      const count = completedVolumeCount(work)
      const volumeMatches =
        completedVolumeFilter === 'all' ||
        (completedVolumeFilter === 'short' && count > 0 && count <= 10) ||
        (completedVolumeFilter === 'medium' && count >= 11 && count <= 20) ||
        (completedVolumeFilter === 'long' && count >= 21)

      const genreMatches =
        completedGenreFilter === 'all' ||
        completedGenreGroup(work.category) === completedGenreFilter

      return volumeMatches && genreMatches
    })

    if (completedSort === 'short') return [...filtered].sort((a, b) => completedVolumeCount(a) - completedVolumeCount(b))
    if (completedSort === 'long') return [...filtered].sort((a, b) => completedVolumeCount(b) - completedVolumeCount(a))
    return filtered
  }, [completedVolumeFilter, completedGenreFilter, completedSort])

  const catalogueWorks = useMemo(() => {
    const completedByKey = new Map(completedMangaPicks.map(work => [seriesKey('manga',work.title),work]))
    const popularByKey = new Map(popularSeries.filter(work => work.type === 'manga').map(work => [seriesKey('manga',work.title),work]))
    return mangaCatalog.map((work, index) => {
    const key = seriesKey('manga',work.title)
    const completed = completedByKey.get(key)
    const popular = popularByKey.get(key)
    const bibliography = madbByTitle.get(work.title)
    const volumeCount = completedVolumeCount(completed || {})
    const workTags=tagIndex.get(work.title)||[]
    return {
      ...work,
      id: `catalog-${index}`,
      type: 'manga',
      genre: work.category,
      author: completed?.author || popular?.author || bibliography?.author || '',
      bibliography,
      volumes: completed?.volumes || '',
      volumeCount,
      completed: Boolean(completed),
      note: completed?.note || (bibliography ? '公開書誌から登録した漫画シリーズです。ジャンルは編集分類がある場合のみ表示し、完結状況は確認済み情報に限ります。' : `${work.category}から選べるヨミピク登録作品です。作品ページで書影や書籍情報を確認できます。`),
      catalogIndex: index,
      tags: workTags.map(group=>group.slug),
      searchText: normalizeSearchText(`${work.title} ${completed?.author || popular?.author || bibliography?.author || ''} ${bibliography?.sourceTitle || ''} ${bibliography?.publisher || ''} ${work.category} ${workTags.map(group=>group.label).join(' ')}`),
    }
  }) }, [])

  const libraryOptions=useMemo(()=>pickerOptions(catalogueWorks,librarySearch,libraryTitle,normalizeSearchText),[catalogueWorks,librarySearch,libraryTitle])
  const blockedTitles=useMemo(()=>new Set(catalogueWorks.filter(w=>readSeriesKeys.has(seriesKey('manga',w.title))||['読了','中断'].includes(readingProgress[seriesKey('manga',w.title)]?.status)).map(w=>w.title)),[catalogueWorks,readSeriesKeys,readingProgress])
  const similarTagNames=useMemo(()=>new Map([...classifiedGroups,...mangaDiscoveryThemes].map(g=>[g.slug,g.label])),[])
  const filteredCatalogueWorks = useMemo(() => {
    const term = normalizeSearchText(catalogueQuery)
    const selectedTitles = catalogueGroup === 'all' ? null : new Set([...mangaCatalogGroups, ...mangaDiscoveryThemes].find(g => g.slug === catalogueGroup)?.titles || [])
    let rows = catalogueWorks.filter((work) => {
      if (catalogueHideRead && blockedTitles.has(work.title)) return false
      if (term && !String(catalogueQuery).trim().split(/\s+/).every(part => work.searchText.includes(normalizeSearchText(part)))) return false
      if (selectedTitles && !selectedTitles.has(work.title)) return false
      if(!includedTags.every(tag=>work.tags.includes(tag)) || excludedTags.some(tag=>work.tags.includes(tag))) return false
      if(excludedTags.length && work.slug===archiveSlug) return false
      if(adaptationFilter!=='all' && !verifiedAdaptations[work.title]?.[adaptationFilter]) return false
      if (catalogueStatus === 'completed' && !work.completed) return false
      if (catalogueStatus === 'other' && work.completed) return false
      if (catalogueLength === 'short' && !(work.volumeCount > 0 && work.volumeCount <= 10)) return false
      if (catalogueLength === 'medium' && !(work.volumeCount >= 11 && work.volumeCount <= 20)) return false
      if (catalogueLength === 'long' && !(work.volumeCount >= 21)) return false
      return true
    })

    if (catalogueSort === 'az') rows = [...rows].sort((a, b) => a.title.localeCompare(b.title, 'ja'))
    if (catalogueSort === 'completed') rows = [...rows].sort((a, b) => Number(b.completed) - Number(a.completed) || a.catalogIndex - b.catalogIndex)
    return rows
  }, [catalogueWorks, catalogueQuery, catalogueGroup, catalogueStatus, catalogueLength, catalogueSort, includedTags, excludedTags, adaptationFilter, catalogueHideRead, blockedTitles])

  useEffect(()=>{setGroupLimits({});setCatalogueExpanded(false)},[catalogueQuery,catalogueGroup,catalogueStatus,catalogueLength,catalogueSort,includedTags,excludedTags,adaptationFilter,catalogueHideRead])
  const catalogueVisibleGroups = useMemo(() => (catalogueGroup==='all' ? mangaCatalogGroups : [...mangaCatalogGroups,...mangaDiscoveryThemes].filter(g=>g.slug===catalogueGroup))
    .map((group) => ({
      ...group,
      works: filteredCatalogueWorks.filter((work) => group.titles.includes(work.title) && (catalogueGroup !== 'all' || work.slug === group.slug)),
    }))
    .filter((group) => group.works.length > 0), [filteredCatalogueWorks, catalogueGroup])

  const diagnosisReady = Boolean(diagnosisAnswers.mood && diagnosisAnswers.length && diagnosisAnswers.pace)

  const diagnosisRecommendations = useMemo(() => {
    if (!diagnosisReady) return []

    const moodMatch = {
      hot: /スポーツ|バトル|冒険|歴史|メカ/,
      funny: /コメディ|日常|ギャグ|ラブコメ/,
      fantasy: /ファンタジー|異世界|冒険|魔法/,
      healing: /日常|癒|グルメ/,
      horror: /ホラー|怪異|サスペンス/,
      learning: /医療|仕事|歴史|音楽|芸術|SF/,
      emotional: /青春|人間ドラマ|音楽|芸術|少女|女性|日常|癒/,
      romance: /恋愛|ラブコメ|少女|女性/,
      mystery: /サスペンス|ミステリー|SF|頭脳|ホラー|怪異/,
    }[diagnosisAnswers.mood]

    return catalogueWorks
      .filter(work=>work.slug!==archiveSlug&&!blockedTitles.has(work.title))
      .map((work, index) => {
        const count = work.volumeCount || 0
        let score = 0
        if (moodMatch?.test(work.category)) score += 24
        if (diagnosisAnswers.length === 'short') score += count > 0 && count <= 10 ? 22 : count ? -6 : 1
        if (diagnosisAnswers.length === 'medium') score += count >= 11 && count <= 20 ? 22 : count ? -4 : 2
        if (diagnosisAnswers.length === 'long') score += count >= 21 ? 20 : !count ? 6 : 0
        if (diagnosisAnswers.pace === 'binge' && /バトル|冒険|ミステリー|サスペンス|頭脳|ホラー/.test(work.category)) score += 14
        if (diagnosisAnswers.pace === 'deep' && /歴史|人間ドラマ|SF|青年|医療|仕事|芸術/.test(work.category)) score += 14
        if (diagnosisAnswers.pace === 'easy' && /コメディ|日常|癒|恋愛|ラブコメ|グルメ/.test(work.category)) score += 14
        if (work.completed) score += diagnosisAnswers.pace === 'finished' ? 40 : 4
        if (diagnosisAnswers.pace === 'finished' && !work.completed) score -= 20
        if (readSeriesKeys.has(seriesKey('manga',work.title))) score -= 100
        return { ...work, diagnosisScore: score, diagnosisReason: [moodMatch?.test(work.category) ? '気分に合うジャンル' : '', (diagnosisAnswers.length === 'short' && count > 0 && count <= 10) || (diagnosisAnswers.length === 'medium' && count >= 11 && count <= 20) || (diagnosisAnswers.length === 'long' && count >= 21) ? '希望の巻数に一致' : '', !count ? '巻数未確認' : ''].filter(Boolean).join('・') || '登録作品からの候補' }
      })
      .sort((a, b) => b.diagnosisScore - a.diagnosisScore)
      .slice(0, 3)
  }, [diagnosisAnswers, diagnosisReady, catalogueWorks, readSeriesKeys, blockedTitles])

  const compareWorks = useMemo(
    () => compareTitles.map((title) => completedMangaPicks.find((work) => work.title === title) || catalogueWorks.find(work=>work.title===title)).filter(Boolean),
    [compareTitles,catalogueWorks],
  )

  const activeCompletedIntentGuide = pageRoute.kind === 'guide'
    ? completedIntentGuides.find((guide) => guide.slug === pageRoute.guide?.slug)
    : null

  const activeCompletedIntentPicks = useMemo(
    () => activeCompletedIntentGuide
      ? activeCompletedIntentGuide.titles
          .map((title) => completedMangaPicks.find((work) => work.title === title))
          .filter(Boolean)
      : [],
    [activeCompletedIntentGuide],
  )

  const searchSuggestions = useMemo(() => {
    const term = normalizeSearchText(query)
    if (!term) return []

    const pool = [
      ...catalogueWorks,
      ...popularSeries,
      ...completedMangaPicks.map((work) => ({ type: 'manga', title: work.title, author: work.author })),
    ]
    const seen = new Set()
    return pool.filter(work => work.type === type).flatMap(work => {
      const key = seriesKey(work.type, work.title)
      if (seen.has(key)) return []
      seen.add(key)
      const title = normalizeSearchText(work.title)
      const author = normalizeSearchText(work.author)
      const publisher = normalizeSearchText(work.bibliography?.publisher || '')
      const aliases = [...searchAliases.filter(([kind,, target]) => kind === work.type && target === work.title).map(([, alias]) => normalizeSearchText(alias)),normalizeSearchText(work.bibliography?.sourceTitle || '')].filter(Boolean)
      let score = title === term || aliases.includes(term) ? 100 : title.startsWith(term) ? 80 : title.includes(term) ? 60 : author.includes(term) ? 50 : publisher.includes(term) ? 45 : aliases.some(alias => alias.startsWith(term)) ? 40 : 0
      if (!score && term.length >= 3 && Math.abs(title.length - term.length) <= 2) {
        const distance = editDistance(term, title)
        if (distance <= (term.length <= 5 ? 1 : 2)) score = 20 - distance
      }
      return score ? [{work, score}] : []
    }).sort((a,b) => b.score-a.score || a.work.title.length-b.work.title.length).slice(0,6).map(row => row.work)
  }, [query, type, catalogueWorks])

  useEffect(() => {
    let active = true

    fetch(`/api/community?deviceId=${encodeURIComponent(deviceId)}`)
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'みんなの反応を取得できませんでした')
        if (active) {
          setSharedReviews(data.reviews || [])
          setSharedSaves(data.saves || [])
          const available = !data.unavailable
          setCommunityAvailable(available)
          setCommunityStatus(available ? '' : '共有レビュー・共有「読みたい」は一時停止中です。検索・診断・比較・端末内の保存は通常どおり使えます。')
        }
      })
      .catch(() => {
        if (active) {
          setCommunityAvailable(false)
          setCommunityStatus('共有レビュー・共有「読みたい」は一時停止中です。検索・診断・比較・端末内の保存は通常どおり使えます。')
        }
      })

    return () => { active = false }
  }, [deviceId])

  useEffect(() => {
    let active = true
    if (pageRoute.kind !== 'home' && pageRoute.kind !== 'ranking') return
    setRankingLoading(true)

    fetch(`/api/featured?type=${type}`)
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || '初期ランキングを取得できませんでした')
        if (active && Array.isArray(data.items) && data.items.length) {
          setStarterByType((prev) => ({ ...prev, [type]: data.items }))
        }
      })
      .catch((error) => {
        if (active && !starterByType[type]?.length) {
          setCommunityError(error.message || '初期ランキングを取得できませんでした')
        }
      })
      .finally(() => {
        if (active) setRankingLoading(false)
      })

    return () => { active = false }
  }, [type,pageRoute.kind])

  useEffect(() => {
    let active = true

    const loadDetailFromUrl = async () => {
      const route = routeInfo()
      const params = new URLSearchParams(window.location.search)
      const legacyBookId = params.get('book')
      const legacyType = params.get('type') === 'novel' ? 'novel' : 'manga'
      const urlType = route.kind === 'series' ? route.type : legacyType
      const seriesName = route.kind === 'series' ? seriesTitle(route.title) : ''

      if (!legacyBookId && !seriesName) {
        if (active) setDetailWork(null)
        return
      }

      const fallback = seriesName ? catalogDetail(urlType, seriesName) : null
      if (active && fallback) { setType(urlType); setDetailWork(fallback) }
      try {
        if (seriesName) {
          const response = await fetch(`/api/books?q=${encodeURIComponent(seriesName)}&type=${urlType}`)
          const data = await response.json()
          if (!response.ok) throw new Error(data.error || '作品情報を取得できませんでした')

          const expectedKey = seriesKey(urlType, seriesName)
          const item = (data.items || []).find((candidate) => seriesKey(urlType, candidate.title) === expectedKey) || fallback

          if (active && item) {
            setType(urlType)
            setDetailWork({
              ...fallback, ...item,
              author: fallback?.author || item.author || '',
              genre: fallback?.genre || item.genre,
              title: seriesName,
              seriesTitle: seriesName,
            })
          }
          return
        }

        const response = await fetch(`/api/books?id=${encodeURIComponent(legacyBookId)}&type=${urlType}`)
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || '作品情報を取得できませんでした')
        if (active && data.item) {
          const normalizedTitle = seriesTitle(data.item.title)
          setType(urlType)
          setDetailWork({
            ...data.item,
            title: normalizedTitle,
            seriesTitle: normalizedTitle,
          })
        }
      } catch (error) {
        if (active) setCommunityError(error.message || '共有された作品情報を開けませんでした')
      }
    }

    loadDetailFromUrl()
    window.addEventListener('popstate', loadDetailFromUrl)

    return () => {
      active = false
      window.removeEventListener('popstate', loadDetailFromUrl)
    }
  }, [])

  const saveCountMap = useMemo(() => {
    const map = new Map()
    for (const row of sharedSaves) {
      map.set(row.work_id, (map.get(row.work_id) || 0) + 1)
    }
    return map
  }, [sharedSaves])

  const reviewCountMap = useMemo(() => {
    const map = new Map()
    for (const row of sharedReviews) {
      map.set(row.work_id, (map.get(row.work_id) || 0) + 1)
    }
    return map
  }, [sharedReviews])

  const savedSeriesKeys = useMemo(() => {
    const keys = new Set()

    for (const row of sharedSaves) {
      if (!saved.has(row.work_id)) continue
      const [rowType = 'book'] = String(row.work_id || '').split('::')
      keys.add(seriesKey(rowType, row.title))
    }

    for (const work of localSavedWorks) {
      keys.add(seriesKey(work.type, work.title))
    }

    return keys
  }, [saved, sharedSaves, localSavedWorks])

  const seriesStatsMap = useMemo(() => {
    const map = new Map()

    const ensure = (row) => {
      const [rowType = 'book'] = String(row.work_id || '').split('::')
      const key = seriesKey(rowType, row.title)
      if (!map.has(key)) map.set(key, { saves: 0, reviews: 0, ratingTotal: 0 })
      return map.get(key)
    }

    for (const row of sharedSaves) {
      ensure(row).saves += 1
    }

    for (const row of sharedReviews) {
      const stats = ensure(row)
      stats.reviews += 1
      stats.ratingTotal += Number(row.rating || 0)
    }

    for (const stats of map.values()) {
      stats.score = stats.reviews ? stats.ratingTotal / stats.reviews : 0
    }

    return map
  }, [sharedSaves, sharedReviews])

  const communityWorks = useMemo(() => {
    const map = new Map()

    const ensure = (row) => {
      const base = rowWork(row)
      const key = seriesKey(base.type, row.title)

      if (!map.has(key)) {
        map.set(key, {
          ...base,
          title: seriesTitle(row.title),
          seriesKey: key,
          sourceWorkIds: new Set(),
        })
      }

      const work = map.get(key)
      work.sourceWorkIds.add(row.work_id)

      if (!work.image && row.image_url) work.image = row.image_url
      if (!work.author && row.author) work.author = row.author
      if (!work.genre && row.genre) work.genre = row.genre

      return work
    }

    for (const row of sharedSaves) {
      const work = ensure(row)
      work.saves += 1
      const age = Date.now() - new Date(row.created_at).getTime()
      if (age < 7 * 86400000) work.recent = (work.recent || 0) + 1
    }

    for (const row of sharedReviews) {
      const work = ensure(row)
      work.reviews += 1
      work.ratingTotal = (work.ratingTotal || 0) + Number(row.rating || 0)
      const age = Date.now() - new Date(row.created_at).getTime()
      if (age < 7 * 86400000) work.recent = (work.recent || 0) + 2
    }

    return [...map.values()].map((work) => ({
      ...work,
      sourceWorkIds: [...work.sourceWorkIds],
      score: work.reviews ? work.ratingTotal / work.reviews : 0,
      popularity: work.saves * 2 + work.reviews * 3 + (work.recent || 0),
    }))
  }, [sharedSaves, sharedReviews])

  const works = useMemo(() => {
    const community = communityWorks.filter((work) => work.type === type)
    const communityBySeries = new Map(
      community.map((work) => [work.seriesKey || seriesKey(work.type, work.title), work])
    )
    const used = new Set()

    const seeded = (starterByType[type] || []).map((starter) => {
      const id = dbWorkId(starter)
      const key = seriesKey(starter.type, starter.title)
      const reactions = communityBySeries.get(key)
      used.add(key)

      const saves = reactions?.saves || 0
      const reviews = reactions?.reviews || 0
      const recent = reactions?.recent || 0
      const baseline = Math.max(0, Number(starter.baselineScore || 0) - 60)

      return {
        ...starter,
        dbId: id,
        seriesKey: key,
        saves,
        reviews,
        recent,
        score: reviews ? reactions.score : 0,
        popularity: baseline + saves * 7 + reviews * 10 + recent * 4,
        tagline: reactions
          ? '作品タイトル単位で、各巻に付いたヨミピク内の反応をまとめて反映しています。'
          : '公開ランキングや販売動向を参考にした初期ランキング作品です。',
      }
    })

    const communityOnly = community
      .filter((work) => !used.has(work.seriesKey || seriesKey(work.type, work.title)))
      .map((work) => ({
        ...work,
        title: seriesTitle(work.title),
        popularity: (work.saves || 0) * 7 + (work.reviews || 0) * 10 + (work.recent || 0) * 4,
      }))

    const combined = [...seeded, ...communityOnly]

    if (sort === 'rising') {
      return combined.sort((a, b) =>
        (b.recent || 0) - (a.recent || 0) ||
        ((b.saves || 0) + (b.reviews || 0)) - ((a.saves || 0) + (a.reviews || 0)) ||
        b.popularity - a.popularity
      )
    }
    if (sort === 'rated') {
      const reviewed=combined.filter(work=>Number(work.reviews)>0)
      const total=reviewed.reduce((sum,work)=>sum+Number(work.reviews),0)
      const prior=total?reviewed.reduce((sum,work)=>sum+Number(work.score)*Number(work.reviews),0)/total:0
      const adjusted=work=>Number(work.reviews)>0?(Number(work.score)*Number(work.reviews)+prior*5)/(Number(work.reviews)+5):0
      return combined.sort((a,b)=>adjusted(b)-adjusted(a)||Number(b.reviews||0)-Number(a.reviews||0)||b.popularity-a.popularity)
    }
    return combined.sort((a, b) => b.popularity - a.popularity)
  }, [communityWorks, starterByType, type, sort])

  const weeklyTrendingWorks = useMemo(
    () => [...works]
      .filter((work) => work.type === 'manga' && Number(work.recent || 0) > 0)
      .sort((a, b) => Number(b.recent || 0) - Number(a.recent || 0) || Number(b.popularity || 0) - Number(a.popularity || 0))
      .slice(0, 10),
    [works],
  )

  const rankingIsEmpty = works.length === 0
  const extendedRankingWorks = useMemo(() => {
    if (type !== 'manga') return []
    const topKeys = new Set((starterByType.manga || []).map((work) => seriesKey('manga', work.title)))
    return catalogueWorks
      .filter((work) => !topKeys.has(seriesKey('manga', work.title)))
      .slice(0, 70)
      .map((work, index) => ({ ...work, rank: 31 + index }))
  }, [type, starterByType.manga, catalogueWorks])

  const bookshelfWorks = useMemo(() => {
    const bySeries = new Map()

    for (const row of sharedSaves) {
      if (!saved.has(row.work_id)) continue
      const base = rowWork(row)
      const key = seriesKey(base.type, row.title)

      if (!bySeries.has(key)) {
        bySeries.set(key, {
          ...base,
          title: seriesTitle(row.title),
          seriesKey: key,
        })
      }
    }

    for (const localWork of localSavedWorks) {
      const key = seriesKey(localWork.type, localWork.title)
      if (!bySeries.has(key)) {
        bySeries.set(key, {
          ...localWork,
          dbId: seriesWorkId(localWork),
          seriesKey: key,
        })
      }
    }

    return [...bySeries.values()].map((work) => {
      const stats = seriesStatsMap.get(work.seriesKey) || {}
      return {
        ...work,
        score: stats.score || 0,
        reviews: stats.reviews || 0,
        saves: stats.saves || 0,
      }
    })
  }, [saved, sharedSaves, seriesStatsMap, localSavedWorks])

  const preferenceProfile=useMemo(()=>localMangaProfile(catalogueWorks,[...bookshelfWorks,...readWorks],readingProgress),[catalogueWorks,bookshelfWorks,readWorks,readingProgress])
  const dailyPick=useMemo(()=>{const candidates=catalogueWorks.filter(w=>!blockedTitles.has(w.title)&&w.slug!==archiveSlug);const seed=Array.from(localDayKey()).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0);return candidates.length?candidates[seed%candidates.length]:null},[catalogueWorks,blockedTitles])
  const libraryEntries=useMemo(()=>catalogueWorks.filter(w=>{const p=readingProgress[seriesKey('manga',w.title)];return p&&(p.tier||p.rank||p.memo||p.folder||p.status)}),[catalogueWorks,readingProgress])
  const updateLibrary=(title,patch)=>{const key=seriesKey('manga',title);setReadingProgress(prev=>({...prev,[key]:{...prev[key],...patch}}))}
  const shareShelfImage=async()=>{
    try {
      const rows=bookshelfWorks.slice().sort((a,b)=>Number(Boolean(readingProgress[seriesKey(b.type,b.title)]?.pinned))-Number(Boolean(readingProgress[seriesKey(a.type,a.title)]?.pinned))).slice(0,12)
      const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=200+rows.length*85+100
      const ctx=canvas.getContext('2d');ctx.fillStyle='#faf5ff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#6d28d9';ctx.fillRect(0,0,1080,170);ctx.fillStyle='#fff';ctx.font='bold 48px sans-serif';ctx.fillText('ヨミピク · 読みたい本棚',48,100)
      rows.forEach((w,i)=>{ctx.fillStyle='#fff';ctx.fillRect(32,185+i*85,1016,76);ctx.fillStyle='#281c39';ctx.font='32px sans-serif';let title=w.title;while(title.length>1&&ctx.measureText(title).width>940)title=title.slice(0,-1);ctx.fillText(title===w.title?title:title+'…',60,235+i*85)})
      ctx.fillStyle='#6d28d9';ctx.font='28px sans-serif';ctx.fillText('yomipic.vercel.app · '+bookshelfWorks.length+'作品',48,canvas.height-42)
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('image');const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='yomipic-bookshelf.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);setBackupStatus('本棚画像を保存しました')
    }catch{setBackupStatus('本棚画像を保存できませんでした')}
  }
  const savePersonalRankingImage=async(mode)=>{
    try{
      const selected=libraryEntries.filter(w=>mode==='tier'?readingProgress[seriesKey('manga',w.title)]?.tier:readingProgress[seriesKey('manga',w.title)]?.rank)
      if(!selected.length){setBackupStatus('先に作品を登録してください');return}
      const rows=mode==='tier'?['S','A','B','C','D'].map(t=>[t,selected.filter(w=>readingProgress[seriesKey('manga',w.title)].tier===t).map(w=>w.title)]):selected.sort((a,b)=>readingProgress[seriesKey('manga',a.title)].rank-readingProgress[seriesKey('manga',b.title)].rank).map(w=>[String(readingProgress[seriesKey('manga',w.title)].rank)+'位',[w.title]])
      const canvas=document.createElement('canvas');canvas.width=1080;const ctx=canvas.getContext('2d');if(!ctx)throw Error('canvas')
      const prepared=rows.map(([label,titles])=>{const lines=[];ctx.font='32px sans-serif';for(const title of titles){let line='';for(const char of title){if(line&&ctx.measureText(line+char).width>810){lines.push(line);line=''}line+=char}if(line)lines.push(line)}return {label,lines:lines.slice(0,20),more:lines.length>20}})
      canvas.height=220+prepared.reduce((n,r)=>n+Math.max(80,30+46*(r.lines.length+(r.more?1:0))),0)+85
      ctx.fillStyle='#faf5ff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#6d28d9';ctx.fillRect(0,0,1080,180);ctx.font='bold 48px sans-serif';ctx.fillStyle='#fff';ctx.fillText(mode==='tier'?'ヨミピク 漫画Tier表':'ヨミピク マイ漫画TOP10',48,100)
      let y=200;for(const row of prepared){const h=Math.max(80,30+46*(row.lines.length+(row.more?1:0)));ctx.fillStyle='#fff';ctx.fillRect(30,y,1020,h-8);ctx.fillStyle='#6d28d9';ctx.font='bold 36px sans-serif';ctx.fillText(row.label,52,y+48);ctx.fillStyle='#211b2a';ctx.font='32px sans-serif';row.lines.forEach((line,i)=>ctx.fillText(line,180,y+44+i*46));if(row.more)ctx.fillText('ほかの登録作品あり',180,y+44+row.lines.length*46);y+=h}
      ctx.fillStyle='#6d28d9';ctx.font='28px sans-serif';ctx.fillText('yomipic.vercel.app',48,y+50)
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('image')
      const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='yomipic-'+mode+'.png';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);setBackupStatus('画像を保存しました')
    }catch{setBackupStatus('画像を作成できませんでした')}
  }
  const personalRecommendations = useMemo(() => {
    const signals = [...recentViews, ...readWorks, ...bookshelfWorks]
    if (!signals.length) return []

    const seen = new Set(signals.map((work) => seriesKey(work.type, work.title)))
    const categoryCounts = new Map()
    const themeCounts = new Map()
    const catalogByKey = new Map(catalogueWorks.map(work => [seriesKey('manga',work.title),work]))
    const signalKeys = new Set()

    for (const signal of signals) {
      if (signal.type !== 'manga') continue
      const key = seriesKey('manga',signal.title)
      if (signalKeys.has(key)) continue
      signalKeys.add(key)
      const known = catalogByKey.get(key)
      const category = known?.category || signal.genre || ''
      const weight = readingProgress[key]?.status==='中断'?0:readingProgress[key]?.favorite ? 3 : 1
      if (category) categoryCounts.set(category, (categoryCounts.get(category) || 0) + weight)
      if (known) for (const theme of mangaDiscoveryThemes) if (theme.titles.includes(known.title)) themeCounts.set(theme.slug,(themeCounts.get(theme.slug)||0)+weight)
    }

    return catalogueWorks
      .filter((work) => !seen.has(seriesKey('manga', work.title))&&!blockedTitles.has(work.title)&&work.slug!==archiveSlug)
      .map((work) => ({
        ...work,
        personalReason: [categoryCounts.get(work.category)?work.category:'',...work.tags.filter(t=>themeCounts.has(t)).map(t=>similarTagNames.get(t))].filter(Boolean).join('・'),
        personalScore: (categoryCounts.get(work.category) || 0) * 24 + mangaDiscoveryThemes.reduce((sum,theme) => sum + (theme.titles.includes(work.title) ? (themeCounts.get(theme.slug)||0)*12 : 0),0) + Math.max(0, 5 - work.catalogIndex * 0.005) + (work.completed ? 3 : 0),
      }))
      .filter(work=>work.personalReason)
      .sort((a, b) => b.personalScore - a.personalScore)
      .slice(0, 6)
  }, [recentViews, readWorks, bookshelfWorks, catalogueWorks, readingProgress, blockedTitles, similarTagNames])

  const detailDbId = detailWork ? (detailWork.dbId || dbWorkId(detailWork)) : ''
  const detailSeriesKey = detailWork ? seriesKey(detailWork.type, detailWork.seriesTitle || detailWork.title) : ''
  const detailReviews = useMemo(
    () => detailSeriesKey
      ? sharedReviews.filter((review) => {
          const [rowType = 'book'] = String(review.work_id || '').split('::')
          return seriesKey(rowType, review.title) === detailSeriesKey
        })
      : [],
    [detailSeriesKey, sharedReviews],
  )
  const detailAverage = detailReviews.length
    ? detailReviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / detailReviews.length
    : 0
  const detailSaveCount = useMemo(
    () => detailSeriesKey
      ? sharedSaves.filter((row) => {
          const [rowType = 'book'] = String(row.work_id || '').split('::')
          return seriesKey(rowType, row.title) === detailSeriesKey
        }).length
      : 0,
    [detailSeriesKey, sharedSaves],
  )

  const sortedFeedReviews = useMemo(
    () => sortReviewRows(sharedReviews, reviewSort),
    [sharedReviews, reviewSort],
  )

  const sortedDetailReviews = useMemo(
    () => sortReviewRows(detailReviews, detailReviewSort),
    [detailReviews, detailReviewSort],
  )

  const detailCompletedInfo = useMemo(
    () => detailWork?.type === 'manga'
      ? completedMangaPicks.find((work) => seriesKey('manga', work.title) === detailSeriesKey) || null
      : null,
    [detailWork, detailSeriesKey],
  )

  const detailCatalogInfo = useMemo(() => detailWork?.type === 'manga' ? catalogueWorks.find(work => seriesKey('manga',work.title) === detailSeriesKey) : null, [detailWork, detailSeriesKey, catalogueWorks])
  const detailThemes = useMemo(() => detailCatalogInfo ? mangaDiscoveryThemes.filter(theme => theme.titles.includes(detailCatalogInfo.title)) : [], [detailCatalogInfo])
  useEffect(() => {
    if (!detailWork || detailWork.sourceId || !detailCatalogInfo || detailWork.metadataStatus === 'unavailable') return
    const controller = new AbortController()
    const title = detailWork.title
    fetch('/api/books?q=' + encodeURIComponent(title) + '&type=manga', {signal:controller.signal})
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        const hit = data?.items?.find(item => seriesKey('manga',item.title) === detailSeriesKey)
        if (controller.signal.aborted) return
        if (!hit?.sourceId) {setDetailWork(prev=>prev && seriesKey(prev.type,prev.title)===detailSeriesKey?{...prev,metadataStatus:'unavailable'}:prev);return}
        setDetailWork(prev => prev && seriesKey(prev.type,prev.title) === detailSeriesKey ? {...prev,...hit,title:prev.title,seriesTitle:prev.title,author:detailCatalogInfo.author || hit.author || prev.author,genre:detailCatalogInfo.category || hit.genre} : prev)
      }).catch(() => {if(!controller.signal.aborted)setDetailWork(prev=>prev&&seriesKey(prev.type,prev.title)===detailSeriesKey?{...prev,metadataStatus:'unavailable'}:prev)})
    return () => controller.abort()
  }, [detailSeriesKey, detailWork?.sourceId, detailCatalogInfo, detailWork?.metadataStatus])

  const detailRecommendations = useMemo(() => {
    if (!detailWork) return []

    if (detailWork.type !== 'manga') {
      return popularSeries
        .filter((work) => work.type === detailWork.type && seriesKey(work.type, work.title) !== detailSeriesKey)
        .slice(0, 6)
    }

    const current = catalogueWorks.find((work) => seriesKey('manga', work.title) === detailSeriesKey)
    const currentGroup = completedGenreGroup(current?.category || detailWork.genre || '')
    const currentCount = completedVolumeCount(current || {})

    const scored = catalogueWorks
      .filter((work) => seriesKey('manga', work.title) !== detailSeriesKey&&!blockedTitles.has(work.title)&&work.slug!==archiveSlug)
      .map((work, index) => {
        const sameGroup = current?.slug && work.slug === current.slug ? 45 : completedGenreGroup(work.category) === currentGroup ? 28 : 0
        const sharedThemes = current ? mangaDiscoveryThemes.filter(theme => theme.titles.includes(current.title) && theme.titles.includes(work.title)).length : 0
        const count = completedVolumeCount(work)
        const lengthScore = currentCount && count ? Math.max(0, 14 - Math.abs(currentCount - count) * 0.45) : 0
        return { ...work, type: 'manga', genre: work.category, recommendationReason:[sameGroup?'近いジャンル':'',...(current?work.tags.filter(t=>current.tags.includes(t)).map(t=>similarTagNames.get(t)):[])].filter(Boolean).join('・'), recommendationScore: sameGroup + sharedThemes * 35 + lengthScore + Math.max(0, 5 - index * 0.005) }
      })
      .sort((a, b) => b.recommendationScore - a.recommendationScore)

    return scored.slice(0, 6)
  }, [detailWork, detailSeriesKey, catalogueWorks, blockedTitles, similarTagNames])

  useEffect(() => {
    if (!detailWork && !reviewOpen) return undefined
    const previous = document.body.style.overflow
    if(!standaloneDetail||reviewOpen)document.body.style.overflow = 'hidden'
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (reviewOpen) setReviewOpen(false)
        else closeDetail()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [detailWork, reviewOpen, standaloneDetail])

  const openDetail = (work) => {
    const canonicalTitle = seriesTitle(work?.seriesTitle || work?.title)
    if (!canonicalTitle) return

    if(!standaloneDetail)setDetailReturnUrl(`${window.location.pathname}${window.location.search}${window.location.hash}`)
    setDetailWork({
      ...work,
      title: canonicalTitle,
      seriesTitle: canonicalTitle,
    })
    setShareStatus('')
    window.history.pushState({ yomipicDetail: true }, '', seriesHref({ ...work, title: canonicalTitle }))
  }

  const closeDetail = () => {
    setDetailWork(null)
    setShareStatus('')

    const target = detailReturnUrl && !detailReturnUrl.startsWith('/series/')
      ? detailReturnUrl
      : '/'

    window.history.replaceState({}, '', target)
    setDetailReturnUrl('')
    setPageRoute(routeInfo())
  }

  const shareDetail = async () => {
    if (!detailWork) return

    const url = buildDetailUrl(detailWork)
    const shareData = {
      title: `${detailWork.title} | ヨミピク`,
      text: `「${detailWork.title}」の感想・評価をヨミピクで見る`,
      url,
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
        trackEvent('yomipic_share', {
          method: 'native',
          content_type: detailWork.type === 'novel' ? 'novel' : 'manga',
          item_name: seriesTitle(detailWork.title),
        })
        setShareStatus('共有しました')
      } else {
        await navigator.clipboard.writeText(url)
        trackEvent('yomipic_share', {
          method: 'clipboard',
          content_type: detailWork.type === 'novel' ? 'novel' : 'manga',
          item_name: seriesTitle(detailWork.title),
        })
        setShareStatus('リンクをコピーしました')
      }
    } catch (error) {
      if (error?.name !== 'AbortError') {
        try {
          await navigator.clipboard.writeText(url)
          setShareStatus('リンクをコピーしました')
        } catch {
          setShareStatus('共有リンクをコピーできませんでした')
        }
      }
    }
  }

  useEffect(() => {
    const origin = 'https://yomipic.vercel.app'
    const homeTitle = homeSeo.title
    const homeDescription = homeSeo.description
    const searchLabel = query ? searchPageLabel(query, type) : ''
    const rankingLabel = pageRoute.type === 'novel' ? '小説' : '漫画'
    const rankingDescription = pageRoute.type === 'manga'
      ? '2026年のおすすめ漫画30作品を紹介。オリコンの読者10,564人調査を初期順位の参考にし、ヨミピク内の「読みたい」と感想も反映します。完結・ジャンル別の探し方にも対応。'
      : '小説の人気作品をタイトル単位で紹介。公開ランキング・販売動向を参考にした初期順位へ、ヨミピク内の「読みたい」と感想を反映しています。'
    const themeDescription = pageRoute.kind === 'theme' && pageRoute.topic
      ? `${pageRoute.topic.label}のおすすめ・定番作品を探せます。${pageRoute.topic.description} 感想や「読みたい」数もチェックできます。`
      : ''
    const isCompletedMangaGuide = pageRoute.kind === 'guide' && pageRoute.guide?.type === 'manga' && pageRoute.guide?.slug === 'completed'
    const completedIntentSeo = pageRoute.kind === 'guide'
      ? completedIntentGuides.find((guide) => guide.slug === pageRoute.guide?.slug)
      : null
    const guideDescription = pageRoute.kind === 'guide' && pageRoute.guide
      ? isCompletedMangaGuide
        ? '完結漫画のおすすめランキング100作品を、全巻数つきで紹介。名作、一気読み、短い作品、恋愛・青春など目的別に絞り込み・比較できます。'
        : completedIntentSeo?.metaDescription || `${pageRoute.guide.label}を探す特集ページ。${pageRoute.guide.description} 感想や「読みたい」数も比較できます。`
      : ''
    const seriesName = detailWork?.seriesTitle || detailWork?.title || (pageRoute.kind === 'series' ? pageRoute.title : '')
    const seriesInfo = seriesName ? curatedSeriesInfo(detailWork?.type || pageRoute.type || type, seriesName) : null
    const seriesDescription = seriesName
      ? seriesInfo?.completed
        ? `${seriesName}（${seriesInfo.author}）は${seriesInfo.volumes}の完結漫画。${seriesInfo.category}。${seriesInfo.note} 感想・評価や似ている漫画も確認できます。`
        : `${seriesName}の感想・評価をヨミピクでチェック。みんなのレビューや「読みたい」数、次に読むおすすめ作品を確認できます。`
      : ''
    const searchDescription = searchLabel
      ? `${searchLabel}をヨミピクで検索。実在する作品を探し、みんなの感想・評価・「読みたい」数を確認できます。`
      : homeDescription

    const isArbitrarySearch = !detailWork && pageRoute.kind === 'home' && ((hasSearched && query)||new URLSearchParams(window.location.search).has('q'))
    const publicSeo = !isArbitrarySearch && publicSeoForPath(window.location.pathname)
    const isUnlistedPage = !publicSeo
    let pageTitle = detailWork
      ? `${seriesName}の感想・評価｜ヨミピク`
      : pageRoute.kind === 'ranking'
        ? pageRoute.type === 'manga'
          ? '漫画おすすめランキング2026｜人気作品30選・完結/ジャンル別｜ヨミピク'
          : '小説人気ランキング30選｜おすすめ作品・感想｜ヨミピク'
        : pageRoute.kind === 'theme' && pageRoute.topic
          ? `${pageRoute.topic.label}おすすめ・人気作品｜ヨミピク`
          : pageRoute.kind === 'guide' && pageRoute.guide
            ? isCompletedMangaGuide
              ? '完結漫画おすすめランキング100選｜全巻数・ジャンル別【2026年】｜ヨミピク'
              : completedIntentSeo?.seoTitle || `${pageRoute.guide.label}｜おすすめ作品特集｜ヨミピク`
            : pageRoute.kind === 'series' && pageRoute.title
              ? `${pageRoute.title}の感想・評価｜ヨミピク`
              : hasSearched && query
                ? `${searchLabel}を探す｜ヨミピク`
                : homeTitle

    let pageDescription = detailWork
      ? seriesDescription
      : pageRoute.kind === 'ranking'
        ? rankingDescription
        : pageRoute.kind === 'theme'
          ? themeDescription
          : pageRoute.kind === 'guide'
            ? guideDescription
            : pageRoute.kind === 'series'
              ? seriesDescription
              : hasSearched && query
                ? searchDescription
                : homeDescription

    let pageUrl = detailWork
      ? buildDetailUrl(detailWork)
      : pageRoute.kind === 'ranking'
        ? `${origin}${rankingHref(pageRoute.type)}`
        : pageRoute.kind === 'theme' && pageRoute.topic
          ? `${origin}${topicHref(pageRoute.topic)}`
          : pageRoute.kind === 'guide' && pageRoute.guide
            ? `${origin}${guideHref(pageRoute.guide)}`
            : pageRoute.kind === 'series' && pageRoute.title
              ? `${origin}${seriesHref({ type: pageRoute.type, title: pageRoute.title })}`
              : hasSearched && query
                ? `${origin}/?q=${encodeURIComponent(query)}&type=${type}`
                : `${origin}/`

    if(publicSeo){pageTitle=publicSeo.title;pageDescription=publicSeo.description;pageUrl=origin+canonicalPath(publicSeo)}

    const pageImage = seriesInfo?.completed
      ? `${origin}/api/og?title=${encodeURIComponent(seriesName)}&meta=${encodeURIComponent(`${seriesInfo.volumes}｜${seriesInfo.category}`)}`
      : detailWork?.image || `${origin}/api/og?title=${encodeURIComponent(pageTitle)}&meta=${encodeURIComponent('次に読む一冊が、きっと見つかる。')}`

    const setMeta = (selector, value) => {
      const element = document.querySelector(selector)
      if (element) element.setAttribute('content', value)
    }

    const upsertJsonLd = (id, data) => {
      let script = document.getElementById(id)
      if (!data) {
        script?.remove()
        return
      }
      if (!script) {
        script = document.createElement('script')
        script.id = id
        script.type = 'application/ld+json'
        document.head.appendChild(script)
      }
      script.textContent = JSON.stringify(data)
    }

    document.title = pageTitle
    setMeta('meta[name="description"]', pageDescription)
    setMeta('meta[name="robots"]', (isArbitrarySearch || isUnlistedPage) ? 'noindex,follow,max-image-preview:large' : 'index,follow,max-image-preview:large')
    setMeta('meta[property="og:title"]', pageTitle)
    setMeta('meta[property="og:description"]', pageDescription)
    setMeta('meta[property="og:url"]', pageUrl)
    setMeta('meta[property="og:image"]', pageImage)
    setMeta('meta[name="twitter:title"]', pageTitle)
    setMeta('meta[name="twitter:description"]', pageDescription)
    setMeta('meta[name="twitter:image"]', pageImage)

    let canonical = document.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.setAttribute('rel', 'canonical')
      document.head.appendChild(canonical)
    }
    canonical.setAttribute('href', pageUrl)

    const bookData = detailWork
      ? {
          '@context': 'https://schema.org',
          '@type': 'Book',
          name: seriesName,
          url: pageUrl,
          image: detailWork.image || undefined,
          genre: detailWork.genre || undefined,
          author: detailWork.author ? { '@type': 'Person', name: detailWork.author } : undefined,
          aggregateRating: detailReviews.length
            ? {
                '@type': 'AggregateRating',
                ratingValue: Number(detailAverage.toFixed(2)),
                reviewCount: detailReviews.length,
                bestRating: 5,
                worstRating: 1,
              }
            : undefined,
        }
      : null
    upsertJsonLd('yomipic-book-jsonld', bookData)
    upsertJsonLd('yomipic-page-jsonld', publicSeo?.path ? {
      '@context':'https://schema.org','@type':'WebPage',name:pageTitle,description:pageDescription,url:pageUrl,
      isPartOf:{'@type':'WebSite',name:'ヨミピク',url:origin+'/'},
    } : null)

    const listWorks = !detailWork && pageRoute.kind === 'ranking'
      ? works.slice(0, 10)
      : !detailWork && (pageRoute.kind === 'theme' || pageRoute.kind === 'guide')
        ? liveResults.slice(0, 10)
        : []

    const listName = pageRoute.kind === 'ranking'
      ? `${rankingLabel}人気ランキング`
      : pageRoute.kind === 'theme'
        ? `${pageRoute.topic?.label || searchLabel}おすすめ作品`
        : pageRoute.kind === 'guide'
          ? `${pageRoute.guide?.label || searchLabel}おすすめ作品`
          : ''

    const listData = listWorks.length
      ? {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: listName,
          itemListElement: listWorks.map((work, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: seriesTitle(work.title),
            url: new URL(detailHref(work), origin).toString(),
          })),
        }
      : null
    upsertJsonLd('yomipic-list-jsonld', listData)

    let breadcrumbLabel = ''
    if (pageRoute.kind === 'ranking') breadcrumbLabel = `${rankingLabel}人気ランキング`
    if (pageRoute.kind === 'theme') breadcrumbLabel = pageRoute.topic?.label || ''
    if (pageRoute.kind === 'guide') breadcrumbLabel = pageRoute.guide?.label || ''
    if (pageRoute.kind === 'series') breadcrumbLabel = pageRoute.title || ''
    if (detailWork) breadcrumbLabel = seriesName

    let breadcrumbItems = []
    if (breadcrumbLabel) {
      breadcrumbItems = [{ '@type': 'ListItem', position: 1, name: 'ヨミピク', item: `${origin}/` }]
      const isCompletedChild = pageRoute.kind === 'guide' && pageRoute.guide?.type === 'manga' && pageRoute.guide?.slug?.startsWith('completed-')
      const isCompletedSeries = Boolean(seriesInfo?.completed)
      if (isCompletedChild || isCompletedSeries) {
        breadcrumbItems.push({
          '@type': 'ListItem',
          position: 2,
          name: '完結漫画おすすめランキング100選',
          item: `${origin}/guide/manga/completed`,
        })
      }
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: breadcrumbItems.length + 1,
        name: breadcrumbLabel,
        item: pageUrl,
      })
    }

    upsertJsonLd(
      'yomipic-breadcrumb-jsonld',
      breadcrumbItems.length
        ? { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: breadcrumbItems }
        : null,
    )


  }, [
    detailWork,
    detailAverage,
    detailReviews.length,
    hasSearched,
    query,
    type,
    pageRoute,
    works,
    liveResults,
  ])

  useEffect(() => {
    if (typeof window.gtag !== 'function') return

    const pageLocation = window.location.href
    const publicPage = publicSeoForPath(window.location.pathname)
    const fields=analyticsPage(pageLocation,document.title,Boolean(publicPage),publicPage?canonicalPath(publicPage):undefined)
    lastTrackedPage.current=trackGa4PageView(window.gtag,fields,lastTrackedPage.current)
  }, [detailWork, pageRoute, hasSearched, query, type])

  const trackEvent = (name, params = {}) => {
    if (typeof window.gtag !== 'function') return
    window.gtag('event', name, {...params,send_to:GA4_MEASUREMENT_ID})
  }

  const toggleCompare = (work) => {
    const title = work?.title
    if (!title) return

    const alreadySelected = compareTitles.includes(title)
    if (!alreadySelected && compareTitles.length >= 3) return

    setCompareShareStatus('')
    if(alreadySelected&&compareTitles.length===1)setShowComparePanel(false)
    setCompareTitles((prev) => alreadySelected
      ? prev.filter((item) => item !== title)
      : [...prev, title]
    )

    trackEvent(alreadySelected ? 'yomipic_compare_remove' : 'yomipic_compare_add', {
      item_name: title,
      compare_count: alreadySelected ? Math.max(0, compareTitles.length - 1) : compareTitles.length + 1,
    })
  }

  const clearComparison = () => {
    setCompareTitles([])
    setShowComparePanel(false)
    trackEvent('yomipic_compare_clear')
  }

  const shareComparison = async () => {
    if (compareWorks.length < 2) return
    const titles = compareWorks.map((work) => work.title)
    const params = new URLSearchParams()
    params.set('compare', titles.join('|'))
    const url = `https://yomipic.vercel.app/guide/manga/completed?${params.toString()}#manga-compare`
    const text = `${titles.join(' vs ')}をヨミピクで比較中！ #ヨミピク #漫画比較`

    try {
      if (navigator.share) {
        await navigator.share({ title: 'ヨミピク 漫画比較', text, url })
        setCompareShareStatus('共有しました')
        trackEvent('yomipic_compare_share', { method: 'native', items: titles.join('|') })
      } else {
        await navigator.clipboard.writeText(`${text}\n${url}`)
        setCompareShareStatus('比較リンクをコピーしました')
        trackEvent('yomipic_compare_share', { method: 'clipboard', items: titles.join('|') })
      }
    } catch (error) {
      if (error?.name !== 'AbortError') setCompareShareStatus('共有できませんでした')
    }
  }

  const installPwa = async () => {
    if (!installPrompt) return
    installPrompt.prompt()
    const choice = await installPrompt.userChoice.catch(() => null)
    trackEvent('yomipic_pwa_install_prompt', { outcome: choice?.outcome || 'unknown' })
    if (choice?.outcome === 'accepted') setInstallPrompt(null)
  }

  const shareDiagnosis = async () => {
    if (!diagnosisRecommendations.length) return
    const titles = diagnosisRecommendations.map((work) => work.title)
    const text = `ヨミピクの3問漫画診断で「${titles.join('・')}」がおすすめに出た！ #ヨミピク #漫画診断`
    const url = 'https://yomipic.vercel.app/#manga-diagnosis'

    try {
      if (navigator.share) {
        await navigator.share({ title: 'ヨミピク 3問漫画診断', text, url })
        setDiagnosisShareStatus('共有しました')
        trackEvent('yomipic_diagnosis_share', { method: 'native', picks: titles.join('|') })
      } else {
        await navigator.clipboard.writeText(`${text}\n${url}`)
        setDiagnosisShareStatus('診断結果をコピーしました')
        trackEvent('yomipic_diagnosis_share', { method: 'clipboard', picks: titles.join('|') })
      }
    } catch (error) {
      if (error?.name !== 'AbortError') {
        try {
          await navigator.clipboard.writeText(`${text}\n${url}`)
          setDiagnosisShareStatus('診断結果をコピーしました')
        } catch {
          setDiagnosisShareStatus('共有できませんでした')
        }
      }
    }
  }

  const saveDiagnosisImage = async () => {
    if (!diagnosisRecommendations.length) return
    try {
      const canvas = document.createElement('canvas')
      canvas.width = 1080; canvas.height = 1080
      const ctx = canvas.getContext('2d')
      if (!ctx) throw Error('Canvas unavailable')
      ctx.fillStyle = '#faf5ff'; ctx.fillRect(0,0,1080,1080)
      ctx.fillStyle = '#6d28d9'; ctx.fillRect(0,0,1080,220)
      ctx.font = 'bold 56px sans-serif'; ctx.fillStyle = '#ffffff'; ctx.fillText('ヨミピク 漫画診断',64,100)
      ctx.font = '32px sans-serif'; ctx.fillText('今のあなたにおすすめの3作品',64,165)
      diagnosisRecommendations.slice(0,3).forEach((work,index) => {
        const y=260+index*225
        ctx.fillStyle='#ffffff'; ctx.fillRect(48,y,984,190)
        ctx.fillStyle='#6d28d9'; ctx.font='bold 42px sans-serif'; ctx.fillText(String(index+1),76,y+65)
        ctx.fillStyle='#211b2a'; ctx.font='bold 36px sans-serif'
        const chars=Array.from(work.title); let lines=[], line=''
        for(const char of chars){if(ctx.measureText(line+char).width>820&&line){lines.push(line);line=''}line+=char}
        if(line) lines.push(line)
        const visible=lines.slice(0,2); if(lines.length>2) visible[1]=Array.from(visible[1]).slice(0,-1).join('')+'…'
        visible.forEach((s,i)=>ctx.fillText(s,145,y+60+i*46))
        ctx.fillStyle='#625b6c';ctx.font='26px sans-serif';ctx.fillText(work.category || '漫画',145,y+158)
      })
      ctx.fillStyle='#6d28d9';ctx.font='28px sans-serif';ctx.fillText('yomipic.vercel.app  ｜  無料漫画診断',64,1015)
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
      if(!blob) throw Error('Image unavailable')
      const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='yomipic-diagnosis.png';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
      setDiagnosisShareStatus('診断画像を保存しました')
      trackEvent('yomipic_diagnosis_image_save')
    } catch { setDiagnosisShareStatus('画像を作成できませんでした') }
  }

  const loadRecentEditions = async () => {
    setRecentEditionStatus('loading')
    try {
      const response=await fetch('/api/books?mode=recent&type=manga')
      const data=await response.json()
      if(!response.ok) throw Error(data.error || '取得できませんでした')
      setRecentEditions(Array.isArray(data.items)?data.items:[]);setEditionMonth('all')
      setRecentEditionStatus('ready')
    } catch { setRecentEditionStatus('error') }
  }
  const exportBookshelf = () => {
    try {
      const data={version:1, savedWorks:bookshelfWorks.map(workSnapshot), readWorks:readWorks.map(workSnapshot), progress:readingProgress,readingDates,readingGoal}
      const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
      const a=document.createElement('a');a.href=url;a.download='yomipic-bookshelf.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
      setBackupStatus('バックアップを保存しました')
    } catch {setBackupStatus('保存できませんでした')}
  }
  const importBookshelf = async (event) => {
    const file=event.target.files?.[0];event.target.value=''
    if(!file) return
    try {
      if(file.size>2000000) throw Error('too large')
      const data=JSON.parse(await file.text())
      if(data.version!==1 || !Array.isArray(data.savedWorks) || !Array.isArray(data.readWorks) || !data.progress || typeof data.progress!=='object' || Array.isArray(data.progress)) throw Error('invalid')
      const clean=rows=>rows.slice(0,200).filter(w=>w && ['manga','novel'].includes(w.type)&&typeof w.title==='string'&&w.title.trim()&&w.title.length<=300).map(w=>workSnapshot({type:w.type,title:w.title,author:typeof w.author==='string'?w.author.slice(0,200):'',genre:typeof w.genre==='string'?w.genre.slice(0,100):'',id:'catalog-'+encodeURIComponent(w.title)}))
      const savedRows=clean(data.savedWorks), readRows=clean(data.readWorks)
      const merge=(old,rows)=>{const byKey=new Map(old.map(w=>[seriesKey(w.type,w.title),w]));for(const w of rows){const key=seriesKey(w.type,w.title);if(!byKey.has(key))byKey.set(key,w)}return [...byKey.values()].slice(0,200)}
      const allowed=new Set([...savedRows,...readRows,...mangaCatalog].map(w=>seriesKey(w.type,w.title)))
      const progress=Object.fromEntries(Object.entries(data.progress).filter(([key,v])=>allowed.has(key)&&v&&typeof v==='object').map(([key,v])=>[key,{volumes:Math.max(0,Math.min(9999,Math.floor(Number(v.volumes)||0))),favorite:v.favorite===true,pinned:v.pinned===true,tier:['S','A','B','C','D'].includes(v.tier)?v.tier:'',rank:Math.max(0,Math.min(10,Math.floor(Number(v.rank)||0))),memo:typeof v.memo==='string'?v.memo.slice(0,1000):'',folder:typeof v.folder==='string'?v.folder.slice(0,40):'',status:['積読','読書中','読了','保留','中断'].includes(v.status)?v.status:''}]))
      setLocalSavedWorks(prev=>merge(prev,savedRows));setReadWorks(prev=>merge(prev,readRows))
      setSaved(prev=>new Set([...prev,...savedRows.map(seriesWorkId)]))
      setReadingProgress(prev=>({...progress,...prev}))
      if(data.readingDates&&typeof data.readingDates==='object'&&!Array.isArray(data.readingDates)){const imported=Object.fromEntries(Object.entries(data.readingDates).filter(([key,date])=>allowed.has(key)&&typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)));setReadingDates(prev=>({...imported,...prev}))}
      setBackupStatus('現在の本棚を残して復元しました（端末内の記録）')
    } catch {setBackupStatus('対応するヨミピクのバックアップファイルではありません')}
  }
  const chooseRandomWork = () => {
    const pool=filteredCatalogueWorks.filter(work=>!blockedTitles.has(work.title)&&work.slug!==archiveSlug&&!savedSeriesKeys.has(seriesKey(work.type,work.title))&&work.title!==randomWork?.title)
    setRandomWork(pool.length?pool[Math.floor(Math.random()*pool.length)]:null);trackEvent('yomipic_random_discovery',{candidate_count:pool.length})
  }

  const toggleLocalSave = (work, forceSaved = null) => {
    const snapshot = workSnapshot(work)
    const key = seriesKey(snapshot.type, snapshot.title)
    const currentlySaved = localSavedWorks.some((item) => seriesKey(item.type, item.title) === key)
    const nextSaved = forceSaved === null ? !currentlySaved : forceSaved
    const stableId = seriesWorkId(snapshot)

    setLocalSavedWorks((prev) => nextSaved
      ? [snapshot, ...prev.filter((item) => seriesKey(item.type, item.title) !== key)].slice(0, 200)
      : prev.filter((item) => seriesKey(item.type, item.title) !== key)
    )
    setSaved((prev) => {
      const next = new Set(prev)
      if (nextSaved) next.add(stableId)
      else next.delete(stableId)
      return next
    })

    trackEvent(nextSaved ? 'yomipic_save_local' : 'yomipic_unsave_local', {
      content_type: snapshot.type,
      item_name: snapshot.title,
    })
  }

  const saveWork = async (work) => {
    if (!work || work.demo || savingId) return

    const key = seriesKey(work.type, work.seriesTitle || work.title)
    const stableId = seriesWorkId(work)
    const ownRows = sharedSaves.filter((row) => {
      if (!saved.has(row.work_id)) return false
      const [rowType = 'book'] = String(row.work_id || '').split('::')
      return seriesKey(rowType, row.title) === key
    })
    const ownIds = [...new Set(ownRows.map((row) => row.work_id))]
    const isSaved = ownIds.length > 0 || savedSeriesKeys.has(key)

    setSavingId(key)
    setCommunityError('')

    if (!communityAvailable) {
      toggleLocalSave(work, !isSaved)
      setSavingId('')
      return
    }

    try {
      if (isSaved) {
        const idsToRemove = ownIds.length ? ownIds : [stableId]

        for (const id of idsToRemove) {
          const response = await fetch('/api/community', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              kind: 'unsave',
              deviceId,
              work: {
                workId: id,
                title: seriesTitle(work.title),
                author: work.author || '',
                imageUrl: work.image || '',
                genre: work.genre || '',
              },
            }),
          })

          const data = await response.json()
          if (!response.ok) throw new Error(data.error || '「読みたい」を解除できませんでした')
        }

        const removeSet = new Set(idsToRemove)
        setSaved((prev) => {
          const next = new Set(prev)
          for (const id of removeSet) next.delete(id)
          return next
        })
        setSharedSaves((prev) => prev.filter((row) => !removeSet.has(row.work_id)))
        trackEvent('yomipic_unsave', {
          content_type: work.type === 'novel' ? 'novel' : 'manga',
          item_name: seriesTitle(work.title),
        })
      } else {
        const response = await fetch('/api/community', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            kind: 'save',
            deviceId,
            work: {
              workId: stableId,
              title: seriesTitle(work.title),
              author: work.author || '',
              imageUrl: work.image || '',
              genre: work.genre || '',
            },
          }),
        })

        const data = await response.json()
        if (!response.ok) throw new Error(data.error || '「読みたい」を保存できませんでした')

        setSaved((prev) => new Set([...prev, stableId]))
        if (data.save) setSharedSaves((prev) => [data.save, ...prev])
        trackEvent('yomipic_save', {
          content_type: work.type === 'novel' ? 'novel' : 'manga',
          item_name: seriesTitle(work.title),
        })
      }
    } catch {
      setCommunityAvailable(false)
      setCommunityStatus('共有レビュー・共有「読みたい」は一時停止中です。端末内の「読みたい」に切り替えました。')
      toggleLocalSave(work, !isSaved)
    } finally {
      setSavingId('')
    }
  }

  const toggleRead = (work) => {
    if (!work?.title) return
    const snapshot = workSnapshot(work)
    const key = seriesKey(snapshot.type, snapshot.title)
    const isRead = readSeriesKeys.has(key)

    setReadWorks((prev) => isRead
      ? prev.filter((item) => seriesKey(item.type, item.title) !== key)
      : [snapshot, ...prev.filter((item) => seriesKey(item.type, item.title) !== key)].slice(0, 200)
    )

    setReadingDates(prev=>{const next={...prev};if(isRead)delete next[key];else{const now=new Date();next[key]=String(now.getFullYear())+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0')}return next})
    trackEvent(isRead ? 'yomipic_unread' : 'yomipic_read', {
      content_type: snapshot.type,
      item_name: snapshot.title,
    })
  }

  const deleteReview = async (review) => {
    if (!review?.is_mine || deletingReviewId) return

    const ok = window.confirm('この感想を削除しますか？')
    if (!ok) return

    setDeletingReviewId(review.id)
    setCommunityError('')

    try {
      const response = await fetch('/api/community', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'delete-review',
          deviceId,
          reviewId: review.id,
        }),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || '感想を削除できませんでした')

      setSharedReviews((prev) => prev.filter((item) => item.id !== review.id))
    } catch (error) {
      setCommunityError(error.message || '感想を削除できませんでした')
    } finally {
      setDeletingReviewId(null)
    }
  }

  const openReview = (work) => {
    setSelected(work)
    setReviewOpen(true)
    setRating(5)
    setMood('')
    setReviewText('')
    setReviewSpoiler(false)
    setCommunityError('')
  }

  const submitReview = async (event) => {
    event.preventDefault()
    if (!selected || !reviewText.trim() || postingReview) return
    if (!communityAvailable) {
      setCommunityError('共有レビュー機能は現在一時停止中です。復旧後に投稿できます。')
      return
    }

    setPostingReview(true)
    setCommunityError('')

    try {
      const response = await fetch('/api/community', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'review',
          deviceId,
          work: {
            workId: seriesWorkId(selected),
            title: seriesTitle(selected.title),
            author: selected.author || '',
            imageUrl: selected.image || '',
            genre: selected.genre || '',
          },
          rating,
          mood,
          text: reviewSpoiler
            ? `${SPOILER_PREFIX}${reviewText.trim().slice(0, 220)}`
            : reviewText.trim().slice(0, 240),
        }),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error || '感想を投稿できませんでした')

      if (data.review) setSharedReviews((prev) => [data.review, ...prev])
      trackEvent('yomipic_review', {
        content_type: selected.type === 'novel' ? 'novel' : 'manga',
        item_name: seriesTitle(selected.title),
        rating,
        mood: mood || 'none',
        spoiler: reviewSpoiler,
      })
      setReviewOpen(false)
      setReviewText('')
    } catch (error) {
      setCommunityError(error.message || '感想を投稿できませんでした')
      if (/fetch failed|共有機能|共有データ|Supabase/i.test(String(error.message || ''))) {
        setCommunityAvailable(false)
        setCommunityStatus('共有レビュー・共有「読みたい」は一時停止中です。検索・診断・比較・端末内の保存は通常どおり使えます。')
      }
    } finally {
      setPostingReview(false)
    }
  }

  const searchBooks = async (event, forcedQuery, forcedType, options = {}) => {
    event?.preventDefault()
    const term = (forcedQuery ?? query).trim()
    if (!term) return

    const requestId=++searchSequence.current
    const targetType = forcedType === 'novel' ? 'novel' : (forcedType === 'manga' ? 'manga' : type)
    const landing = options.landing || landingForQuery(term, targetType)
    const resolvedTerm = landing ? term : resolveSearchTerm(term, targetType)

    setSearchHistory((prev) => [
      { term, type: targetType },
      ...prev.filter((item) => !(item.term === term && item.type === targetType)),
    ].slice(0, 6))
    setSearchFocused(false)

    if (forcedQuery !== undefined) setQuery(forcedQuery)
    if (forcedType) setType(targetType)

    if (!options.keepUrl) {
      window.history.replaceState({ yomipicSearch: true }, '', landing?.kind==='theme'?topicHref(landing.item):landing?.kind==='guide'?guideHref(landing.item):searchHref(term,targetType))
    }

    if (landing?.kind === 'theme') {
      setPageRoute({ kind: 'theme', type: targetType, topic: landing.item })
    } else if (landing?.kind === 'guide') {
      setPageRoute({ kind: 'guide', type: targetType, guide: landing.item })
    } else {
      setPageRoute({ kind: 'home' })
    }

    setHasSearched(true)
    setShowExtraLandingResults(false)
    setLiveLoading(true)
    setLiveError('')

    let localMatches = targetType === 'manga' ? (landing?.kind==='theme' && landing.item?.slug && catalogueWorks.some(work=>work.tags.includes(landing.item.slug)) ? catalogueWorks.filter(work=>work.tags.includes(landing.item.slug)).slice(0,30) : matchingWorks(catalogueWorks,resolvedTerm,30)).map(work=>({...work,id:'catalog-'+encodeURIComponent(work.title),seriesTitle:work.title})) : []
    if(landing){
      const rows=editorialLandingRows(landing.kind,targetType,landing.item.slug).slice(0,30)
      localMatches=preferredLandingWorks(rows,targetType,catalogueWorks,localMatches)
    }
    setLiveResults(localMatches)
    try {
      const exactCatalogMatch = targetType === 'manga' && mangaCatalog.some((work) => normalizeSearchText(work.title) === normalizeSearchText(resolvedTerm))
      const cached = readSearchCache(targetType, resolvedTerm)
      let rawItems = cached

      if (!rawItems) {
        const response = await fetch(`/api/books?q=${encodeURIComponent(resolvedTerm)}&type=${targetType}`)
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || '検索に失敗しました')
        rawItems = data.items || []
        writeSearchCache(targetType, resolvedTerm, rawItems, exactCatalogMatch ? 7 * 86400000 : 6 * 3600000)
      }

      if(requestId!==searchSequence.current)return
      const uniqueSeries = []
      const seenSeries = new Set()
      const ordered = landing ? [...localMatches.map(work=>{
        const item=(rawItems||[]).find(other=>seriesKey(other.type,other.seriesTitle||other.title)===seriesKey(work.type,work.title))
        return item?{...work,...item,title:work.title,seriesTitle:work.title,author:work.author||item.author}:work
      }),...(rawItems||[])] : [...(rawItems||[]),...localMatches]
      for (const item of ordered) {
        const canonicalTitle = item.seriesTitle || seriesTitle(item.title)
        const key = seriesKey(item.type, canonicalTitle)
        if (seenSeries.has(key)) continue
        seenSeries.add(key)
        uniqueSeries.push({ ...item, title: canonicalTitle, seriesTitle: canonicalTitle })
      }
      if(!landing)uniqueSeries.sort((a,b)=>Number(normalizeSearchText(b.title)===normalizeSearchText(resolvedTerm))-Number(normalizeSearchText(a.title)===normalizeSearchText(resolvedTerm)))
      setLiveResults(uniqueSeries)
      if(!uniqueSeries.length)trackEvent('yomipic_search_zero',{content_type:targetType,query_length:term.length})
      trackEvent('yomipic_search', {
        ...safeSearchFields(term,resolvedTerm,knownSearchTerms),
        content_type: targetType,
        results_count: uniqueSeries.length,
        cache_hit: Boolean(cached),
      })
      if (!options.noScroll) {
        setTimeout(() => document.getElementById('search-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30)
      }
    } catch (error) {
      if(requestId!==searchSequence.current)return
      trackEvent('yomipic_search_error',{content_type:targetType,local_results:localMatches.length})
      setLiveResults(localMatches)
      setLiveError(localMatches.length ? '外部書籍検索は利用できませんでした。登録作品を表示しています。' : (error.message || '検索に失敗しました'))
    } finally {
      if(requestId===searchSequence.current)setLiveLoading(false)
    }
  }

  const switchSearchType = (targetType) => {
    const nextType = targetType === 'novel' ? 'novel' : 'manga'

    if (pageRoute.kind === 'theme' && pageRoute.topic) {
      const counterpart = discoveryTopics.find((item) => item.type === nextType && item.slug === pageRoute.topic.slug)
      if (counterpart) {
        searchBooks(null, counterpart.query, nextType)
        return
      }
    }

    if (pageRoute.kind === 'guide' && pageRoute.guide) {
      const counterpart = intentGuides.find((item) => item.type === nextType && item.slug === pageRoute.guide.slug)
      if (counterpart) {
        searchBooks(null, counterpart.query, nextType)
        return
      }
    }

    if (query) searchBooks(null, query, nextType)
    else setType(nextType)
  }

  const navigateRanking = (event, targetType) => {
    event?.preventDefault()
    const nextType = targetType === 'novel' ? 'novel' : 'manga'
    setType(nextType)
    setPageRoute({ kind: 'ranking', type: nextType })
    setHasSearched(false)
    setQuery('')
    window.history.pushState({ yomipicRanking: true }, '', rankingHref(nextType))
    setTimeout(() => document.getElementById('ranking')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30)
  }

  useEffect(() => {
    const loadRoute = () => {
      const route = routeInfo()
      setPageRoute(route)

      if (route.kind === 'ranking') {
        setType(route.type)
        setHasSearched(false)
        setQuery('')
        return
      }

      if (route.kind === 'theme') {
        searchBooks(null, route.topic.query, route.type, { keepUrl: true, noScroll: true, landing:{kind:'theme',item:route.topic} })
        return
      }

      if (route.kind === 'guide') {
        searchBooks(null, route.guide.query, route.type, { keepUrl: true, noScroll: true, landing:{kind:'guide',item:route.guide} })
        return
      }

      if (route.kind === 'series') {
        setType(route.type)
        setHasSearched(false)
        setQuery('')
        return
      }

      const params = new URLSearchParams(window.location.search)
      if (params.get('book')) return

      const initialQuery = String(params.get('q') || '').trim()
      if (!initialQuery) {
        setHasSearched(false)
        return
      }

      const initialType = params.get('type') === 'novel' ? 'novel' : 'manga'
      searchBooks(null, initialQuery, initialType, { keepUrl: true, noScroll: true })
    }

    loadRoute()
    window.addEventListener('popstate', loadRoute)
    return () => window.removeEventListener('popstate', loadRoute)
  }, [])

  const editorialPath=pageRoute.kind==='theme'&&pageRoute.topic
    ? 'theme/'+pageRoute.topic.type+'/'+pageRoute.topic.slug
    : pageRoute.kind==='guide'&&pageRoute.guide
      ? 'guide/'+pageRoute.guide.type+'/'+pageRoute.guide.slug : ''
  const activeEditorial=editorialGuide(editorialPath)
  const selectedResults=activeEditorial?liveResults.filter(work=>work.editorial):liveResults
  const showSelected=activeEditorial&&selectedResults.length>0&&!showExtraLandingResults
  const displayedResults=showSelected?selectedResults:liveResults

  return (
    <div className="app-shell">
      {!standaloneDetail && <>
      <header className="site-header">
        <a className="brand" href="/" aria-label="ヨミピク トップ">
          <span className="brand-icon"><BookOpen size={21} /></span>
          <span>ヨミピク</span>
        </a>

        <nav className="desktop-nav" aria-label="メインメニュー">
          <a href={rankingHref('manga')} onClick={(event) => navigateRanking(event, 'manga')}>おすすめ漫画</a>
          <a href="/guide/manga/completed">完結漫画</a>
          <a href="/#manga-catalogue">条件から探す</a>
          <a href="/#bookshelf">本棚</a>
        </nav>

        <button className="header-action" onClick={() => {
          if (liveResults[0]) openReview(liveResults[0])
          else {
            document.getElementById('book-search')?.focus()
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }
        }}>
          <PenLine size={17} />
          感想を書く
        </button>
      </header>

      <main id="top">
        <section className={`hero ${pageRoute.kind === 'home' ? 'home-hero' : ''}`}>
          <div className="hero-inner">
            <div className="eyebrow"><Sparkles size={16} /> みんなの「読んだ」が、次の一冊につながる。</div>
            {pageRoute.kind === 'ranking' ? (
              <>
                <h1>{pageRoute.type === 'novel' ? '小説' : '漫画'}人気ランキング<br /><span>次に読む作品を見つけよう。</span></h1>
                <p>巻ごとではなく作品タイトル単位で集計。外部の人気情報を土台に、ヨミピク内の「読みたい」と感想を反映します。</p>
              </>
            ) : pageRoute.kind === 'theme' && pageRoute.topic ? (
              <>
                <h1>{pageRoute.topic.label}<br /><span>おすすめ・人気作品</span></h1>
                <p>{pageRoute.topic.description} 感想や「読みたい」数も見ながら選べます。</p>
              </>
            ) : pageRoute.kind === 'guide' && pageRoute.guide ? (
              pageRoute.guide.type === 'manga' && pageRoute.guide.slug === 'completed' ? (
                <>
                  <h1>完結漫画おすすめランキング100選<br /><span>名作を最後まで一気読み。</span></h1>
                  <p>完結済み100作品を、巻数・ジャンル・一気読み向けなどから絞り込み。気になる作品は最大3作まで比較できます。</p>
                </>
              ) : (
                <>
                  <h1>{pageRoute.guide.label}<br /><span>今の気分に合う一冊を。</span></h1>
                  <p>{pageRoute.guide.description} 感想や「読みたい」数も見ながら比較できます。</p>
                </>
              )
            ) : (
              <>
                <h1>次に読む漫画を<br /><span>好みから見つける。</span></h1>
                <p>{mangaCatalog.length}作品から、好きな漫画・ジャンル・完結状況・巻数で探せます。小説も検索できます。</p>
              </>
            )}

            <div className="search-shell">
              <form className="search-box" onSubmit={searchBooks}>
                <Search size={21} />
                <input
                  id="book-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => window.setTimeout(() => setSearchFocused(false), 140)}
                  placeholder="作品名・作者名を入力すると候補が出ます"
                  aria-label="作品検索"
                  autoComplete="off"
                />
                {query && (
                  <button className="search-clear-button" type="button" onClick={() => setQuery('')} aria-label="検索文字を消す">
                    <X size={15} />
                  </button>
                )}
                <button className="search-submit" type="submit" disabled={liveLoading}>
                  {liveLoading ? <LoaderCircle size={17} className="spin" /> : '検索'}
                </button>
              </form>

              {searchFocused && (searchSuggestions.length > 0 || (!query.trim() && searchHistory.length > 0)) && (
                <div className="search-suggestion-panel">
                  {query.trim() ? (
                    <>
                      <strong>作品候補</strong>
                      {searchSuggestions.map((work) => (
                        <button
                          key={`suggest-${work.type}-${work.title}`}
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => searchBooks(null, work.title, work.type)}
                        >
                          <Search size={14} />
                          <span><b>{work.title}</b><small>{work.author || ''} ・ {work.type === 'manga' ? '漫画' : '小説'}</small></span>
                          <ChevronRight size={14} />
                        </button>
                      ))}
                    </>
                  ) : (
                    <>
                      <div className="search-history-head">
                        <strong>最近の検索</strong>
                        <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => setSearchHistory([])}>履歴を消す</button>
                      </div>
                      {searchHistory.map((item) => (
                        <button
                          key={`history-${item.type}-${item.term}`}
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => searchBooks(null, item.term, item.type)}
                        >
                          <Search size={14} />
                          <span><b>{item.term}</b><small>{item.type === 'manga' ? '漫画' : '小説'}で再検索</small></span>
                          <ChevronRight size={14} />
                        </button>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="hero-chips">
              {pageRoute.kind === 'home' ? (
                <>
                  <span>すぐ探す:</span>
                  <a href="/guide/manga/completed">✅ 完結漫画</a>
                  <a href="/guide/manga/binge">📚 一気読み</a>
                  <a href="#favorite-discovery">好きな漫画から探す</a>
                  <a href="#manga-catalogue">条件で絞る</a><a href="#manga-catalogue" onClick={()=>setAdaptationFilter("anime")}>アニメ化確認済み</a>
                  <a href="#manga-diagnosis">✨ 3問診断</a>
                  <a href="/guide/manga/completed-adult">🌙 大人向け</a>
                  <a href="/guide/manga/short">⏱ 10巻前後・短め</a>
                  <a href="/theme/manga/romance">💕 恋愛</a>
                  <a href="/guide/manga/completed#manga-compare">⚖️ 作品比較</a>
                </>
              ) : (
                <>
                  <span>人気テーマ:</span>
                  {discoveryTopics.filter((topic) => topic.type === type).slice(0, 5).map((topic) => (
                    <a
                      key={`hero-${topic.type}-${topic.slug}`}
                      href={topicHref(topic)}
                      onClick={(event) => {
                        event.preventDefault()
                        searchBooks(null, topic.query, topic.type,{landing:{kind:'theme',item:topic}})
                      }}
                    >
                      {topic.label}
                    </a>
                  ))}
                </>
              )}
            </div>

            {pageRoute.kind === 'home' && works.length > 0 && (
              <div className="home-top-preview" aria-label="2026年おすすめ漫画上位3作品">
                <div className="home-top-preview-label">
                  <Flame size={16} />
                  <span>今、まず見る3作品</span>
                </div>
                {works.slice(0, 3).map((work, index) => (
                  <a
                    key={`hero-top-${work.id || work.title}`}
                    href={detailHref(work)}
                    onClick={(event) => { event.preventDefault(); openDetail(work) }}
                  >
                    <b>{index + 1}</b>
                    <Cover work={work} small eager={index < 2} />
                    <div>
                      <small>{work.genre || '漫画'}</small>
                      <strong>{work.title}</strong>
                    </div>
                    <ChevronRight size={15} />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="hero-orb orb-one" />
          <div className="hero-orb orb-two" />
        </section>

        {pageRoute.kind === 'home' && !hasSearched && (
          <section className="home-choice-hub" aria-labelledby="home-choice-title">
            <div className="home-choice-heading">
              <span>CHOOSE FAST</span>
              <h2 id="home-choice-title">「何を読む？」から探す。</h2>
              <p>好きな作品や読みたい条件から選べます。</p>
            </div>
            <div className="home-choice-grid">
              <a className="choice-card choice-featured" href="#favorite-discovery"><span>好みから選ぶ</span><strong>好きな3作品から探す</strong><p>共通の設定・ジャンルからおすすめ。</p><ChevronRight size={18}/></a>
              <a className="choice-card choice-featured" href="#manga-diagnosis">
                <span>✨ 迷ったらこれ</span><strong>3問で漫画診断</strong><p>気分・長さ・読み方からおすすめ3作品を出します。</p><ChevronRight size={18} />
              </a>
              <a className="choice-card" href="/ranking/manga">
                <span>🏆 王道</span><strong>2026年 人気漫画TOP30</strong><p>まずは人気作から選ぶ。</p><ChevronRight size={18} />
              </a>
              <a className="choice-card" href="/guide/manga/completed">
                <span>✅ 待たずに読める</span><strong>完結漫画100選</strong><p>全巻数つき。最大3作品を比較できます。</p><ChevronRight size={18} />
              </a>
              <a className="choice-card" href="/guide/manga/short">
                <span>⏱ 時間がない</span><strong>短く読める漫画</strong><p>少ない巻数・短編から選ぶ。</p><ChevronRight size={18} />
              </a>
              <a className="choice-card" href="/guide/manga/binge">
                <span>📚 沼りたい</span><strong>一気読みしたい漫画</strong><p>続きが気になる作品をチェック。</p><ChevronRight size={18} />
              </a>
              <a className="choice-card" href="/theme/manga/romance">
                <span>💕 ときめきたい</span><strong>恋愛漫画</strong><p>胸キュン・ラブコメ・青春恋愛。</p><ChevronRight size={18} />
              </a>
            </div>
            <nav className="yp-chips" aria-label="注目の漫画・小説">
              <a className="ghost-button" href="/series/manga/SPY%C3%97FAMILY">SPY×FAMILY・関連漫画</a>
              <a className="ghost-button" href="/series/manga/SLAM%20DUNK">SLAM DUNK・完結巻数</a>
              <a className="ghost-button" href="/series/novel/わたしの幸せな結婚">わたしの幸せな結婚</a>
              <a className="ghost-button" href="/theme/manga/hidden-power">実力を隠す主人公</a>
            </nav>
            <div className="home-trust-row">
              <div><strong>3問</strong><span>漫画おすすめ診断</span></div>
              <div><strong>100</strong><span>完結漫画＋全巻数</span></div>
              <div><strong>3冊</strong><span>同時に作品比較</span></div>
              <div><strong>無料</strong><span>本棚・読書記録</span></div>
            </div>
            {!isInstalled && installPrompt && (
              <button className="pwa-install-card" type="button" onClick={installPwa}>
                <BookOpen size={18} />
                <span><strong>ヨミピクをホーム画面に追加</strong><small>アプリのようにすぐ開けます。無料・インストール不要のWebアプリです。</small></span>
                <ChevronRight size={18} />
              </button>
            )}
          </section>
        )}

        {pageRoute.kind === 'home' && !hasSearched && (
          <section className="home-diagnosis" id="manga-diagnosis" aria-labelledby="diagnosis-title">
            <div className="diagnosis-head">
              <div>
                <span className="section-kicker">3 QUESTIONS</span>
                <h2 id="diagnosis-title">3問で、次に読む漫画を決める。</h2>
                <p>ヨミピクの登録漫画から、今の気分に合う3作品を選びます。答えはいつでも変更できます。</p>
              </div>
              {diagnosisReady && (
                <button type="button" onClick={() => {
                  setDiagnosisAnswers({ mood: '', length: '', pace: '' })
                  setCompareTitles([])
    setShowComparePanel(false)
                }}>やり直す</button>
              )}
            </div>

            <div className="diagnosis-questions">
              <fieldset>
                <legend><b>Q1</b><span>今どんな気分？</span></legend>
                <div>
                  {[
                    ['hot', '🔥 熱くなりたい'],
                    ['emotional', '😭 心を動かされたい'],
                    ['romance', '💕 キュンとしたい'],
                    ['mystery', '🧠 謎・伏線を楽しみたい'],
                    ['funny', '😂 笑いたい'],
                    ['fantasy', '✨ 異世界に浸りたい'],
                    ['healing','🌿 癒やされたい'],
                    ['horror','👻 ゾクッとしたい'],
                    ['learning','💡 知識を深めたい'],
                  ].map(([value, label]) => (
                    <button key={value} type="button" className={diagnosisAnswers.mood === value ? 'active' : ''} onClick={() => setDiagnosisAnswers((prev) => ({ ...prev, mood: value }))}>{label}</button>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend><b>Q2</b><span>どのくらいの長さ？</span></legend>
                <div>
                  {[
                    ['short', '⚡ 10巻以内'],
                    ['medium', '📚 11〜20巻'],
                    ['long', '🌙 21巻以上でもOK'],
                    ['any','巻数は気にしない'],
                  ].map(([value, label]) => (
                    <button key={value} type="button" className={diagnosisAnswers.length === value ? 'active' : ''} onClick={() => setDiagnosisAnswers((prev) => ({ ...prev, length: value }))}>{label}</button>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend><b>Q3</b><span>どう読みたい？</span></legend>
                <div>
                  {[
                    ['binge', '🚀 一気読みしたい'],
                    ['deep', '☕ じっくり浸りたい'],
                    ['easy', '🌿 気軽に読みたい'],
                    ['finished','✅ 完結作品が読みたい'],
                  ].map(([value, label]) => (
                    <button key={value} type="button" className={diagnosisAnswers.pace === value ? 'active' : ''} onClick={() => setDiagnosisAnswers((prev) => ({ ...prev, pace: value }))}>{label}</button>
                  ))}
                </div>
              </fieldset>
            </div>

            {!diagnosisReady ? (
              <div className="diagnosis-waiting">
                <Sparkles size={20} />
                <span>3つ答えると、おすすめ3作品がここに出ます。</span>
              </div>
            ) : (
              <div className="diagnosis-results">
                <div className="diagnosis-result-title">
                  <div>
                    <span>YOUR PICKS</span>
                    <h3>今のあなたに、この3作品。</h3>
                    <p>{catalogueWorks.length}作品から診断しています。完結作品は「比較に追加」で巻数や読みごたえも見比べられます。</p>
                  </div>
                  <div className="diagnosis-share-wrap">
                    <button type="button" onClick={shareDiagnosis}><Share2 size={14} /> 診断結果を共有</button>
                    <button type="button" onClick={saveDiagnosisImage}>診断画像を保存</button>
                    {diagnosisShareStatus && <small>{diagnosisShareStatus}</small>}
                  </div>
                </div>
                <div className="diagnosis-result-grid">
                  {diagnosisRecommendations.map((work, index) => {
                    const comparing = compareTitles.includes(work.title)
                    return (
                      <article key={work.title}>
                        <b>{index + 1}</b>
                        <small>{work.category} ・ {work.volumes || '巻数は作品ページで確認'}</small>
                        <h4>{work.title}</h4>
                        <span>{work.author || '著者は作品ページで確認'}</span>
                        <p>{work.note}</p>
                        <small>おすすめ理由：{work.diagnosisReason}</small>
                        <div>
                          <a href={seriesHref({ type: 'manga', title: work.title })}>作品を見る <ChevronRight size={14} /></a>
                          {work.completed && (
                            <button
                              type="button"
                              className={comparing ? 'selected' : ''}
                              disabled={!comparing && compareTitles.length >= 3}
                              onClick={() => toggleCompare(work)}
                            >{comparing ? '比較から外す' : '比較に追加'}</button>
                          )}
                        </div>
                      </article>
                    )
                  })}
                </div>
                <MangaComparison works={compareWorks} onRemove={toggleCompare} onClear={clearComparison} onShare={shareComparison} shareStatus={compareShareStatus} />
              </div>
            )}
          </section>
        )}

        {pageRoute.kind==='home'&&!hasSearched&&<section className="content-section" aria-label="漫画探しクイックメニュー">
          <div className="detail-guide-links"><a href="#manga-catalogue">設定・条件から探す</a><a href="#manga-diagnosis">3問診断</a><a href="#personal-library">マイランキング・読書メモ</a><a href="#reading-orders">読む順番</a><a href="#new-editions">新着漫画</a></div>
          {dailyPick&&<div className="detail-guide-section"><h2>今日のおすすめ漫画</h2><p>日替わりの登録作品から、まだ読んでいない候補を提案します。</p><a href={seriesHref(dailyPick)}><strong>{dailyPick.title}</strong>（{dailyPick.category}）</a></div>}
          {preferenceProfile.length>0&&<div className="detail-guide-section"><h2>あなたの漫画の好み</h2><p>この端末の本棚・読了・お気に入りから集計した上位ジャンルです。</p>{preferenceProfile.map(([label,n])=><p key={label}>{label}：{n}ポイント</p>)}</div>}
        </section>}
        {pageRoute.kind === 'home' && !hasSearched && personalRecommendations.length > 0 && (
          <section className="personal-home-section" id="for-you">
            <div className="section-top">
              <div>
                <span className="section-kicker">FOR YOU</span>
                <h2>あなた向けの次の漫画。</h2>
                <p>「読みたい」「読んだ」「最近見た」「お気に入り」のジャンル・テーマから、この端末だけでおすすめを選んでいます。</p>
              </div>
            </div>
            <div className="personal-home-grid">
              {personalRecommendations.map((work) => (
                <a key={work.title} href={seriesHref({ type: 'manga', title: work.title })}>
                  <span>{work.category}</span>
                  <strong>{work.title}</strong>
                  <small>{work.author || '著者は作品ページで確認'} ・ {work.volumes || '巻数は作品ページで確認'}</small>
                  <p>{work.personalReason?'好みに近い条件：'+work.personalReason:work.note}</p>
                  <ChevronRight size={16} />
                </a>
              ))}
            </div>
          </section>
        )}

        {pageRoute.kind !== 'home' && (
          <nav className="breadcrumbs" aria-label="パンくず">
            <a href="/">ヨミピク</a>
            <ChevronRight size={14} />
            {pageRoute.kind === 'guide' && pageRoute.guide?.type === 'manga' && pageRoute.guide?.slug?.startsWith('completed-') && (
              <>
                <a href="/guide/manga/completed">完結漫画100選</a>
                <ChevronRight size={14} />
              </>
            )}
            <span>
              {pageRoute.kind === 'ranking'
                ? `${pageRoute.type === 'novel' ? '小説' : '漫画'}人気ランキング`
                : pageRoute.kind === 'theme'
                  ? pageRoute.topic?.label
                  : pageRoute.kind === 'guide'
                    ? pageRoute.guide?.label
                    : pageRoute.kind === 'series'
                      ? pageRoute.title
                      : ''}
            </span>
          </nav>
        )}

        {pageRoute.kind==='home'&&!hasSearched&&<ReadingNote path="" />}
        {pageRoute.kind==='guide'&&editorialPath==='guide/manga/completed'&&<ReadingNote path={editorialPath}/>}
        {pageRoute.kind==='ranking'&&pageRoute.type==='novel'&&<ReadingNote path="ranking/novel"/>}
        {activeEditorial && (
          <section className="content-section editorial-reading-guide" data-editorial-guide={editorialPath} aria-labelledby="editorial-reading-title">
            <h2 id="editorial-reading-title">読みたい内容から選ぶ3作品</h2>
            <p>{activeEditorial.intro}</p>
            <div className="editorial-pick-grid">
              {activeEditorial.picks.map(([title,reason])=>{
                const known=publicSeoForSeries(pageRoute.type,title)
                return <div key={title}><strong>{known?<a href={canonicalPath(known)}>{title}</a>:title}</strong><p>{reason}</p></div>
              })}
            </div>
            {activeEditorial.selection&&<p>{activeEditorial.selection}</p>}
            <small>好みに合わせてヨミピクが選んだ候補です。売上順ではありません。</small>
            <nav aria-label="関連するテーマ" className="editorial-related">
              {activeEditorial.related.map(([path,label])=><a key={path} href={'/'+path}>{label}<ChevronRight size={14}/></a>)}
            </nav>
          </section>
        )}

        {hasSearched && (
          <section className="content-section search-results-section" id="search-results">
            <div className="section-top">
              <div>
                <span className="section-kicker">BOOK DISCOVERY</span>
                <h2>{pageRoute.kind === 'guide' && pageRoute.guide?.slug === 'completed' && pageRoute.guide?.type === 'manga' ? 'まず読みたい完結漫画8作品' : `${searchPageLabel(query, type)}を探す`}</h2>
                <p className="search-intro">
                  {pageRoute.kind === 'theme' && pageRoute.topic
                    ? pageRoute.topic.description
                    : pageRoute.kind === 'guide' && pageRoute.guide
                      ? pageRoute.guide.description
                      : `${searchPageLabel(query, type)}の実在作品を検索しています。気になる作品は感想・評価や「読みたい」数を確認して、本棚に保存できます。`}
                </p>
                <small className="search-source-note">{activeEditorial?'ヨミピクの選定作品を優先表示。書籍情報はGoogle Booksも利用しています。':'書籍情報はGoogle Booksのデータを利用しています。'}</small>
              </div>
              <div className="type-switch" role="tablist" aria-label="検索する作品タイプ">
                <button
                  className={type === 'manga' ? 'active' : ''}
                  onClick={() => switchSearchType('manga')}
                >
                  漫画
                </button>
                <button
                  className={type === 'novel' ? 'active' : ''}
                  onClick={() => switchSearchType('novel')}
                >
                  小説
                </button>
              </div>
            </div>

            {liveLoading && !liveResults.length ? (
              <div className="search-status"><LoaderCircle size={28} className="spin" /><p>作品を探しています…</p></div>
            ) : liveError && !liveResults.length ? (
              <div className="search-status error-status">
                <Search size={26} />
                <h3>外部書籍検索を利用できませんでした</h3>
                <p>{liveError}</p><div className="yp-chips">{searchSuggestions.map(work=><a className="ghost-button" key={work.title} href={seriesHref(work)} onClick={e=>{e.preventDefault();openDetail(work)}}>{work.title}</a>)}<a className="ghost-button" href="/#manga-catalogue">登録作品を条件で探す</a></div>
              </div>
            ) : liveResults.length ? (
              <><div role="status">{liveLoading?'登録作品を先に表示しています。外部書籍も検索中…':liveError}</div><div className="ranking-grid">
                {displayedResults.map((work) => {
                  const id = dbWorkId(work)
                  return (
                    <ResultCard
                      key={work.id}
                      work={work}
                      saved={savedSeriesKeys.has(seriesKey(work.type, work.title))}
                      read={readSeriesKeys.has(seriesKey(work.type, work.title))}
                      saving={savingId === seriesKey(work.type, work.title)}
                      saveCount={seriesStatsMap.get(seriesKey(work.type, work.title))?.saves || 0}
                      reviewCount={seriesStatsMap.get(seriesKey(work.type, work.title))?.reviews || 0}
                      onSave={saveWork}
                      onRead={toggleRead}
                      onReview={openReview}
                      onOpen={openDetail}
                    />
                  )
                })}
              </div>
              {activeEditorial&&selectedResults.length>0&&selectedResults.length<liveResults.length&&<button type="button" className="ghost-button" aria-expanded={showExtraLandingResults} onClick={()=>setShowExtraLandingResults(v=>!v)}>{showExtraLandingResults?'選定作品だけ表示':'その他の検索候補も表示（'+(liveResults.length-selectedResults.length)+'件）'}</button>}
              </>
            ) : (
              <div className="search-zero-state">
                <div className="search-status">
                  <Search size={28} />
                  <h3>「{query}」では見つかりませんでした</h3>
                  <p>表記を短くするか、作者名だけでも試せます。迷ったら人気作品から探してみてください。</p>
                  <button type="button" onClick={() => {
                    setQuery('')
                    setSearchFocused(true)
                    setTimeout(() => document.getElementById('book-search')?.focus(), 20)
                  }}>検索し直す</button>
                </div>
                <div className="zero-recommendations">
                  <strong>{searchSuggestions.length?'表記の近い登録作品':'代わりに人気作品を見る'}</strong>
                  <div>
                    {(searchSuggestions.length?searchSuggestions:popularSeries.filter((work) => work.type === type).slice(0, 6)).map((work) => (
                      <a key={`zero-${work.type}-${work.title}`} href={seriesHref(work)}>
                        <span>{work.title}</span>
                        <small>{work.author}</small>
                        <ChevronRight size={14} />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {!activeEditorial && pageRoute.kind === 'theme' && pageRoute.topic && (
              <div className="theme-explainer">
                <h3>{pageRoute.topic.label}を探すときのポイント</h3>
                <p>{pageRoute.topic.description} ヨミピクでは、作品名だけでなく感想や「読みたい」数も一緒に見られるので、次に読む候補を比較しやすくしています。</p>
              </div>
            )}

            {!activeEditorial && pageRoute.kind === 'guide' && pageRoute.guide && (
              <div className="theme-explainer">
                <h3>{pageRoute.guide.type === 'manga' && pageRoute.guide.slug === 'completed' ? '完結漫画を選ぶポイント' : `${pageRoute.guide.label}の選び方`}</h3>
                <p>{pageRoute.guide.type === 'manga' && pageRoute.guide.slug === 'completed'
                  ? '完結漫画なら最終話まで待たずに読めるため、休日の一気読みや長編への挑戦にも向いています。短く読み切りたいなら10巻前後、じっくり浸りたいなら20巻以上を目安に、好きなジャンルから選ぶのがおすすめです。'
                  : `${pageRoute.guide.description} ここでは定番作品を中心に並べ、シリーズ単位の感想や「読みたい」数も一緒に比較できます。`}</p>
              </div>
            )}

            {activeCompletedIntentGuide && activeCompletedIntentPicks.length > 0 && (
              <section className="completed-intent-landing" aria-labelledby="completed-intent-title">
                <div className="completed-intent-head">
                  <span className="section-kicker">COMPLETED PICKS</span>
                  <h2 id="completed-intent-title">{activeCompletedIntentGuide.label}</h2>
                  <p>{activeCompletedIntentGuide.description}</p>
                  <div className="completed-intent-links">
                    <a href="/guide/manga/completed">完結漫画100選をすべて見る</a>
                    {completedIntentGuides.filter((guide) => guide.slug !== activeCompletedIntentGuide.slug).map((guide) => (
                      <a key={guide.slug} href={guideHref(guide)}>{guide.emoji} {guide.label}</a>
                    ))}
                  </div>
                </div>
                <div className="completed-intent-grid">
                  {activeCompletedIntentPicks.map((work, index) => {
                    const comparing = compareTitles.includes(work.title)
                    return (
                      <article key={work.title} className={`completed-intent-card ${comparing ? 'comparing' : ''}`}>
                        <b>{index + 1}</b>
                        <small>{work.category} ・ {work.volumes}</small>
                        <h3>{work.title}</h3>
                        <span>{work.author}</span>
                        <p>{work.note}</p>
                        <div>
                          <a href={seriesHref({ type: 'manga', title: work.title })}>作品を見る <ChevronRight size={14} /></a>
                          <button type="button" className={comparing ? 'selected' : ''} disabled={!comparing && compareTitles.length >= 3} onClick={() => toggleCompare(work)}>
                            {comparing ? '比較中 ✓' : '比較に追加'}
                          </button>
                        </div>
                      </article>
                    )
                  })}
                </div>
                <MangaComparison works={compareWorks} onRemove={toggleCompare} onClear={clearComparison} onShare={shareComparison} shareStatus={compareShareStatus} />
              </section>
            )}

            {pageRoute.kind === 'guide' && pageRoute.guide?.type === 'manga' && pageRoute.guide?.slug === 'completed' && (
              <section className="completed-guide-section" aria-labelledby="completed-30-title">
                <div className="completed-guide-head">
                  <span className="section-kicker">COMPLETE MANGA 100</span>
                  <h2 id="completed-30-title">完結漫画おすすめランキング100選</h2>
                  <p>漫画のおすすめを完結作品から探したい人向けに、100作品をジャンル横断で紹介します。巻数・ジャンル・並び順で絞り込み、最大3作品まで比較できます。</p>
                  <p className="completed-volume-basis">巻数は原則として通常コミックス版を基準にしています。新装版・愛蔵版・文庫版などは巻数が異なる場合があります。</p>
                </div>
                <section className="completed-fast-choice" aria-labelledby="completed-fast-title">
                  <div className="completed-fast-head">
                    <span>迷ったらここから</span>
                    <h3 id="completed-fast-title">まず読みたい完結漫画3作品</h3>
                    <p>100作品から迷う人向けに、ジャンルと巻数の違う3作品を先に紹介します。</p>
                  </div>
                  <div className="completed-fast-grid">
                    {completedQuickPickTitles.map((title, index) => {
                      const work = completedMangaPicks.find((item) => item.title === title)
                      if (!work) return null
                      const reasons = [
                        '王道ファンタジー・伏線・成長をバランスよく楽しみたい人に。',
                        '壮大な謎と伏線を最後まで一気に追いたい人に。',
                        '全12巻の頭脳戦。長編すぎない完結漫画を探す人に。',
                      ]
                      return (
                        <a key={work.title} href={seriesHref({ type: 'manga', title: work.title })}>
                          <b>{index + 1}</b>
                          <small>{work.category} ・ {work.volumes}</small>
                          <strong>{work.title}</strong>
                          <span>{work.author}</span>
                          <p>{reasons[index]}</p>
                          <em>作品を見る <ChevronRight size={14} /></em>
                        </a>
                      )
                    })}
                  </div>
                </section>

                <section className="completed-comparison-summary" aria-labelledby="completed-compare-summary-title">
                  <div className="completed-summary-head">
                    <div>
                      <span className="section-kicker">QUICK COMPARE</span>
                      <h3 id="completed-compare-summary-title">人気・名作12作品を早見表で比較</h3>
                      <p>最初に巻数とジャンルを比較してから、気になる作品を詳しく見ることができます。</p>
                    </div>
                    <a href="#completed-all-100">100作品すべて見る <ChevronRight size={14} /></a>
                  </div>
                  <div className="completed-summary-table-wrap">
                    <table className="completed-summary-table">
                      <thead><tr><th>作品</th><th>巻数</th><th>ジャンル</th><th>長さ</th><th>おすすめポイント</th></tr></thead>
                      <tbody>
                        {completedComparisonTitles.map((title) => {
                          const work = completedMangaPicks.find((item) => item.title === title)
                          if (!work) return null
                          return (
                            <tr key={work.title}>
                              <td><a href={seriesHref({ type: 'manga', title: work.title })}>{work.title}</a></td>
                              <td><b>{work.volumes}</b></td>
                              <td>{work.category}</td>
                              <td>{completedLengthText(work)}</td>
                              <td>{work.note}</td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="completed-selection-criteria" aria-labelledby="completed-criteria-title">
                  <div className="completed-summary-head">
                    <div>
                      <span className="section-kicker">HOW WE PICK</span>
                      <h3 id="completed-criteria-title">ヨミピクの完結漫画100選の選び方</h3>
                      <p>売上だけの順位ではなく、「次に読む漫画を選びやすいか」を重視したヨミピク独自の掲載・おすすめ順です。</p>
                    </div>
                  </div>
                  <div className="completed-criteria-grid">
                    {completedSelectionCriteria.map((item, index) => (
                      <article key={item.title}><b>{index + 1}</b><strong>{item.title}</strong><p>{item.text}</p></article>
                    ))}
                  </div>
                </section>

                <div id="completed-all-100" className="completed-all-anchor" />
                <div className="completed-filter-bar" aria-label="完結漫画の絞り込み">
                  <label>
                    <span>巻数</span>
                    <select value={completedVolumeFilter} onChange={(event) => setCompletedVolumeFilter(event.target.value)}>
                      <option value="all">すべて</option>
                      <option value="short">10巻以内</option>
                      <option value="medium">11〜20巻</option>
                      <option value="long">21巻以上</option>
                    </select>
                  </label>
                  <label>
                    <span>ジャンル</span>
                    <select value={completedGenreFilter} onChange={(event) => setCompletedGenreFilter(event.target.value)}>
                      <option value="all">すべて</option>
                      <option value="action">バトル・冒険</option>
                      <option value="sports">スポーツ</option>
                      <option value="romance">恋愛・青春</option>
                      <option value="mystery">ミステリー・SF</option>
                      <option value="other">その他</option>
                    </select>
                  </label>
                  <label>
                    <span>並び順</span>
                    <select value={completedSort} onChange={(event) => setCompletedSort(event.target.value)}>
                      <option value="rank">おすすめ順</option>
                      <option value="short">巻数が少ない順</option>
                      <option value="long">巻数が多い順</option>
                    </select>
                  </label>
                  <strong>{filteredCompletedMangaPicks.length}作品</strong>
                  {(completedVolumeFilter !== 'all' || completedGenreFilter !== 'all' || completedSort !== 'rank') && (
                    <button type="button" onClick={() => { setCompletedVolumeFilter('all'); setCompletedGenreFilter('all'); setCompletedSort('rank') }}>絞り込みを解除</button>
                  )}
                </div>
                <div className="completed-pick-grid">
                  {filteredCompletedMangaPicks.map((work) => {
                    const comparing = compareTitles.includes(work.title)
                    return (
                      <article key={work.title} className={`completed-pick-card ${comparing ? 'comparing' : ''}`}>
                        <span className="completed-pick-rank">{completedMangaPicks.findIndex((item) => item.title === work.title) + 1}</span>
                        <a className="completed-pick-main" href={seriesHref({ type: 'manga', title: work.title })}>
                          <div>
                            <div className="completed-pick-meta">
                              <small>{work.category}</small>
                              <b>{work.volumes}</b>
                            </div>
                            <strong>{work.title}</strong>
                            <span>{work.author}</span>
                            <p>{work.note}</p>
                            {work.volumeNote && <em className="completed-volume-detail">※ {work.volumeNote}</em>}
                          </div>
                        </a>
                        <div className="completed-pick-controls">
                          <button
                            type="button"
                            className={comparing ? 'selected' : ''}
                            disabled={!comparing && compareTitles.length >= 3}
                            onClick={() => toggleCompare(work)}
                          >{comparing ? '比較中 ✓' : '比較'}</button>
                          <a href={seriesHref({ type: 'manga', title: work.title })} aria-label={`${work.title}を見る`}><ChevronRight size={17} /></a>
                        </div>
                      </article>
                    )
                  })}
                </div>
                <MangaComparison works={compareWorks} onRemove={toggleCompare} onClear={clearComparison} onShare={shareComparison} shareStatus={compareShareStatus} />
                <section className="completed-purpose-section" aria-labelledby="completed-purpose-title">
                  <h3 id="completed-purpose-title">目的別に完結漫画を探す</h3>
                  <div className="completed-purpose-grid">
                    {completedMangaGroups.map((group) => (
                      <article key={group.title}>
                        <h4>{group.title}</h4>
                        <p>{group.description}</p>
                        <div>
                          {group.titles.map((title) => (
                            <a key={title} href={seriesHref({ type: 'manga', title })}>{title}</a>
                          ))}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>

                <section className="completed-faq" aria-labelledby="completed-faq-title">
                  <h3 id="completed-faq-title">完結漫画選びのよくある疑問</h3>
                  <details>
                    <summary>完結漫画でまず読むなら、どんな作品がおすすめ？</summary>
                    <p>王道から選ぶなら『鋼の錬金術師』（全27巻）、『進撃の巨人』（全34巻）、『SLAM DUNK』（通常コミックス全31巻）、『ハイキュー!!』（全45巻）などから探すと選びやすいです。</p>
                  </details>
                  <details>
                    <summary>一気読みしやすい完結漫画は？</summary>
                    <p>謎や続きが気になる作品なら『DEATH NOTE』（全12巻）、『約束のネバーランド』（全20巻）、『僕だけがいない街』（全9巻・9巻は外伝）、『サマータイムレンダ』（全13巻）などが候補です。</p>
                  </details>
                  <details>
                    <summary>比較的短く読み切りやすい完結漫画は？</summary>
                    <p>長編を避けたいときは『彼方のアストラ』（全5巻）、『聲の形』（全7巻）、『チ。―地球の運動について―』（全8巻）、『僕だけがいない街』（全9巻・9巻は外伝）など、比較的コンパクトな作品から探すのがおすすめです。</p>
                  </details>
                </section>

                <div className="completed-guide-links">
                  <strong>ジャンルから完結漫画を探す</strong>
                  <a href="/theme/manga/fantasy">✨ ファンタジー漫画</a>
                  <a href="/theme/manga/sports">🏐 スポーツ漫画</a>
                  <a href="/theme/manga/romance">💕 恋愛漫画</a>
                  <a href="/theme/manga/mystery">🔎 ミステリー漫画</a>
                  <a href="/ranking/manga">🏆 漫画人気ランキング30選</a>
                  <a href="/guide/manga/completed-under5">⚡ 5巻以内</a>
                  <a href="/guide/manga/completed-short">⚡ 10巻以内</a>
                  <a href="/guide/manga/completed-under20">📚 20巻以内</a>
                  <a href="/guide/manga/completed-adult">🌙 大人向け</a>
                  <a href="/guide/manga/completed-masterpiece">🏆 名作完結漫画</a>
                  <a href="/guide/manga/completed-binge">📚 一気読み完結漫画</a>
                  <a href="/guide/manga/completed-romance">💕 恋愛完結漫画</a>
                </div>
              </section>
            )}

            <nav className="related-searches" aria-label="関連ページ">
              <strong>{pageRoute.kind === 'guide' ? 'ほかの読書特集も見る' : `ほかの${type === 'manga' ? '漫画' : '小説'}テーマも見る`}</strong>
              <div>
                {(pageRoute.kind === 'guide' ? intentGuides : discoveryTopics)
                  .filter((item) => item.type === type && item.query !== query)
                  .slice(0, 5)
                  .map((item) => (
                    <a
                      key={`related-${item.type}-${item.slug}`}
                      href={pageRoute.kind === 'guide' ? guideHref(item) : topicHref(item)}
                      onClick={(event) => {
                        event.preventDefault()
                        searchBooks(null, item.query, item.type)
                      }}
                    >
                      {item.emoji} {item.label}
                    </a>
                  ))}
              </div>
            </nav>
          </section>
        )}

        {!editorialPath && <section className="content-section" id="ranking">
          <div className="section-top">
            <div>
              <span className="section-kicker">RANKING</span>
              <h2>{type === 'manga' ? '2026年 おすすめ漫画ランキング' : '小説人気ランキング'}</h2>
              <p>{rankingIsEmpty
                ? 'ランキングを準備しています。'
                : type === 'manga'
                  ? '読者10,564人の2026年オリコン調査を初期順位の参考に、ヨミピク内の「読みたい」と感想を加えて並べています。'
                  : '公開ランキング・販売動向を参考にした初期順位へ、ヨミピク内の「読みたい」と感想を反映します。'}</p>
              <div className="ranking-sources">
                参考：
                {type === 'manga' ? (
                  <>
                    <a href="https://life.oricon.co.jp/rank-manga-apps/special/column/comic-ranking/" target="_blank" rel="noreferrer">オリコン 2026おすすめ漫画調査</a>
                    <span>・</span><span>ヨミピク内の反応</span>
                  </>
                ) : (
                  <>
                    <a href="https://booklive.jp/feature/index/id/firsthalf" target="_blank" rel="noreferrer">BookLive 2026年上半期</a>
                    <span>・</span>
                    <a href="https://www.oricon.co.jp/special/73240/" target="_blank" rel="noreferrer">ORICON 2025年間本ランキング</a>
                  </>
                )}
              </div>
            </div>

            <div className="type-switch" role="tablist" aria-label="作品タイプ">
              <a className={type === 'manga' ? 'active' : ''} href={rankingHref('manga')} onClick={(event) => navigateRanking(event, 'manga')}>漫画</a>
              <a className={type === 'novel' ? 'active' : ''} href={rankingHref('novel')} onClick={(event) => navigateRanking(event, 'novel')}>小説</a>
            </div>
          </div>

          <div className="sort-tabs">
            <button className={sort === 'weekly' ? 'active' : ''} onClick={() => setSort('weekly')}>
              <Flame size={16} /> 総合人気
            </button>
            <button className={sort === 'rising' ? 'active' : ''} onClick={() => setSort('rising')}>
              <TrendingUp size={16} /> 急上昇
            </button>
            <button className={sort === 'rated' ? 'active' : ''} onClick={() => setSort('rated')}>
              <Star size={16} /> 高評価
            </button>
          </div>

          {rankingLoading && rankingIsEmpty ? (
            <div className="search-status">
              <LoaderCircle size={28} className="spin" />
              <h3>ランキングを準備しています</h3>
              <p>定番作品の情報を取得しています…</p>
            </div>
          ) : rankingIsEmpty ? (
            <div className="search-status">
              <Trophy size={28} />
              <h3>ランキングを取得できませんでした</h3>
              <p>作品検索はそのまま使えます。少し時間を置いて再読み込みしてください。</p>
            </div>
          ) : (
            <div className="ranking-grid">
              {works.map((work, index) => (
                <article className="work-card" key={work.dbId || work.id}>
                  <div className={`rank-badge rank-${index + 1}`}>
                    {index < 3 ? <Trophy size={13} /> : null}
                    {index + 1}
                  </div>
                  <a
                    className="work-cover-button"
                    href={detailHref(work)}
                    onClick={(event) => { event.preventDefault(); openDetail(work) }}
                    aria-label={`${work.title}の詳細を見る`}
                  >
                    <Cover work={work} eager={index < 2} />
                  </a>
                  <div className="work-body">
                    <div className="work-meta">{work.seeded ? (work.type === 'manga' ? '2026人気候補 ・ ' : '定番候補 ・ ') : ''}{work.genre}</div>
                    <a className="work-title-button" href={detailHref(work)} onClick={(event) => { event.preventDefault(); openDetail(work) }}>{work.title}</a>
                    <p className="author">{work.author}</p>
                    <p className="tagline">{work.tagline}</p>
                    <div className="metrics">
                      <Stars score={work.score} />
                      <span><MessageCircle size={14} /> {work.reviews || 0}</span>
                      <span><Bookmark size={14} /> {work.saves || 0}</span>
                    </div>
                    <div className="card-actions">
                      <button className="ghost-button" onClick={() => openReview(work)}>
                        <PenLine size={16} /> 感想
                      </button>
                      <button
                        className={`wishlist-button compact ${savedSeriesKeys.has(seriesKey(work.type, work.title)) ? 'saved' : ''}`}
                        onClick={() => saveWork(work)}
                        disabled={savingId === seriesKey(work.type, work.title)}
                        aria-label={savedSeriesKeys.has(seriesKey(work.type, work.title)) ? '読みたいを解除' : '読みたいに追加'}
                      >
                        {savingId === seriesKey(work.type, work.title)
                          ? <LoaderCircle size={16} className="spin" />
                          : savedSeriesKeys.has(seriesKey(work.type, work.title))
                            ? <BookmarkCheck size={16} />
                            : <Bookmark size={16} />}
                        <span>{savedSeriesKeys.has(seriesKey(work.type, work.title)) ? '読みたい解除' : '読みたい'}</span>
                      </button>
                      <button
                        className={`read-button compact ${readSeriesKeys.has(seriesKey(work.type, work.title)) ? 'read' : ''}`}
                        onClick={() => toggleRead(work)}
                      >
                        <BookOpen size={16} />
                        <span>{readSeriesKeys.has(seriesKey(work.type, work.title)) ? '読んだ ✓' : '読んだ'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {type === 'manga' && extendedRankingWorks.length > 0 && (
            <section className="extended-ranking" aria-labelledby="extended-ranking-title">
              <div className="extended-ranking-head">
                <div><span className="section-kicker">MORE PICKS</span><h3 id="extended-ranking-title">31〜100位の注目候補</h3></div>
                <p>TOP30の外側も、{mangaCatalog.length}作品のカタログから次に読みたい候補を70作品まで見られます。</p>
              </div>
              <div className="extended-ranking-grid">
                {extendedRankingWorks.map((work) => (
                  <a key={work.title} href={seriesHref(work)}>
                    <b>{work.rank}</b>
                    <span><strong>{work.title}</strong><small>{work.category}{work.completed ? ` ・ ${work.volumes}完結` : ''}</small></span>
                    <ChevronRight size={14} />
                  </a>
                ))}
              </div>
            </section>
          )}
        </section>}

        {pageRoute.kind === 'home' && weeklyTrendingWorks.length > 0 && (
          <section className="content-section weekly-trending-section" id="weekly-trending">
            <div className="section-top">
              <div>
                <span className="section-kicker">TRENDING THIS WEEK</span>
                <h2>今週、ヨミピクで伸びている漫画。</h2>
                <p>直近7日間の「読みたい」と感想の増加をもとに、反応が伸びている作品だけを表示しています。</p>
              </div>
            </div>
            <div className="weekly-trending-grid">
              {weeklyTrendingWorks.map((work, index) => (
                <a key={`weekly-${work.title}`} href={seriesHref(work)}>
                  <b>{index + 1}</b>
                  <div>
                    <small>直近7日スコア {work.recent || 0}</small>
                    <strong>{work.title}</strong>
                    <span>{work.author || '著者情報なし'}</span>
                  </div>
                  <TrendingUp size={16} />
                </a>
              ))}
            </div>
          </section>
        )}

        {pageRoute.kind === 'ranking' && (
          <section className="seo-guide-section" aria-labelledby="ranking-guide-title">
            <span className="section-kicker">HOW TO READ</span>
            <h2 id="ranking-guide-title">{type === 'novel' ? '小説' : '漫画'}ランキングの見方</h2>
            <div className="seo-guide-grid">
              <article>
                <h3>作品タイトル単位で集計</h3>
                <p>巻ごとに順位を分けず、同じシリーズへの「読みたい」と感想をまとめて集計しています。</p>
              </article>
              <article>
                <h3>初期順位＋ヨミピク内の反応</h3>
                <p>公開ランキングや販売動向を参考にした初期順位を土台に、ヨミピク内の反応が増えるほど順位が変化します。</p>
              </article>
              <article className="ranking-formula-card">
                <h3>順位に反映する要素</h3>
                <p>総合人気では初期スコアに「読みたい ×7」「感想 ×10」「直近7日の反応」を加えて順位を更新します。急上昇は直近7日の反応、高評価はレビュー平均を優先します。</p>
              </article>
              <article>
                <h3>気になる作品は本棚へ</h3>
                <p>「読みたい」を押すと、この端末の読みたい本棚からあとで見返せます。</p>
              </article>
            </div>
            <div className="seo-guide-links">
              <strong>テーマから探す</strong>
              {discoveryTopics.filter((topic) => topic.type === type).map((topic) => (
                <a key={`guide-${topic.type}-${topic.slug}`} href={topicHref(topic)}>{topic.emoji} {topic.label}</a>
              ))}
            </div>
            {type === 'manga' && (
              <a className="ranking-completed-link" href="/guide/manga/completed">
                <span>✅ 完結作品から選びたい人へ</span>
                <strong>完結漫画おすすめランキング100選を見る</strong>
                <ChevronRight size={18} />
              </a>
            )}
          </section>
        )}

        {pageRoute.kind === 'home' && !hasSearched && <section className="content-section" id="new-editions">
          <div className="section-top"><div><span className="section-kicker">NEW EDITIONS</span><h2>最近出版された漫画を探す</h2><p>Google Booksで出版日が直近90日以内と確認できる日本語漫画の書籍版。新連載や最新刊を網羅する一覧ではありません。</p></div></div>
          <button className="ghost-button" type="button" onClick={loadRecentEditions} disabled={recentEditionStatus==='loading'}>{recentEditionStatus==='loading'?'取得中…':recentEditionStatus==='idle'?'新着書籍を表示':'更新する'}</button>
          {recentEditionStatus==='error' && <p role="status">書籍情報を取得できませんでした。再度お試しください。</p>}
          {recentEditionStatus==='ready' && !recentEditions.length && <p role="status">条件に一致する書籍が見つかりませんでした。</p>}
          {recentEditions.length>0&&<><label>刊行月<select value={editionMonth} onChange={e=>setEditionMonth(e.target.value)}><option value="all">すべて</option>{[...new Set(recentEditions.map(w=>w.publishedDate?.slice(0,7)).filter(Boolean))].sort().reverse().map(m=><option key={m}>{m}</option>)}</select></label>{groupEditions(recentEditions,editionMonth).map(([date,rows])=><div key={date}><h3>{date}</h3><div className="personal-home-grid">{rows.map(work=><a key={work.id} href={work.infoLink?.startsWith('https://')?work.infoLink:seriesHref(work)} target="_blank" rel="noopener noreferrer"><strong>{work.title}</strong><small>{work.author||'著者未確認'}</small><ChevronRight size={16}/></a>)}</div></div>)}</>}

        </section>}

        <section className="content-section" id="personal-library"><div className="section-top"><div><span className="section-kicker">MY MANGA</span><h2>マイ漫画ノート・Tier表・TOP10</h2><p>記録はこの端末に保存。本棚バックアップに含まれます。</p></div></div>
          <div className="catalogue-filter-panel"><label>記録する作品を検索<input type="search" value={librarySearch} onChange={e=>setLibrarySearch(e.target.value)} placeholder="作品名・作者名（全登録作品から検索）"/></label><label>記録する作品<select value={libraryTitle} onChange={e=>setLibraryTitle(e.target.value)}><option value="">作品を選択</option>{libraryOptions.map(w=><option key={w.title} value={w.title}>{w.title}</option>)}</select></label>
          {libraryTitle&&(()=>{const p=readingProgress[seriesKey('manga',libraryTitle)]||{};return <><label>読書状態<select value={p.status||''} onChange={e=>updateLibrary(libraryTitle,{status:e.target.value})}><option value="">未設定</option>{['積読','読書中','読了','保留','中断'].map(s=><option key={s}>{s}</option>)}</select></label><label>フォルダ<input maxLength={40} value={p.folder||''} onChange={e=>updateLibrary(libraryTitle,{folder:e.target.value})} placeholder="例：異世界、通学用"/></label><label>Tier<select value={p.tier||''} onChange={e=>updateLibrary(libraryTitle,{tier:e.target.value})}><option value="">未設定</option>{['S','A','B','C','D'].map(s=><option key={s}>{s}</option>)}</select></label><label>TOP10の順位<select value={p.rank||0} onChange={e=>{const rank=Number(e.target.value),key=seriesKey('manga',libraryTitle);setReadingProgress(prev=>{const next={...prev};if(rank)for(const k of Object.keys(next))if(k!==key&&next[k]?.rank===rank)next[k]={...next[k],rank:0};next[key]={...next[key],rank};return next})}}>{Array.from({length:11},(_,i)=><option key={i} value={i}>{i?i+'位':'未設定'}</option>)}</select></label><label style={{gridColumn:'1/-1'}}>読書メモ<textarea maxLength={1000} rows={3} value={p.memo||''} onChange={e=>updateLibrary(libraryTitle,{memo:e.target.value})}/></label></>})()}
          </div>
          {libraryEntries.length>0&&<><h3>Tier表</h3><button type="button" className="ghost-button" onClick={()=>savePersonalRankingImage('tier')}>Tier表を画像保存</button>{['S','A','B','C','D'].map(t=><div key={t} className="detail-facts"><strong>{t}</strong>{libraryEntries.filter(w=>readingProgress[seriesKey('manga',w.title)]?.tier===t).map(w=><a key={w.title} href={seriesHref(w)}>{w.title}</a>)}</div>)}<h3>自分のTOP10</h3><button type="button" className="ghost-button" onClick={()=>savePersonalRankingImage('top10')}>TOP10を画像保存</button><ol>{libraryEntries.filter(w=>readingProgress[seriesKey('manga',w.title)]?.rank).sort((a,b)=>readingProgress[seriesKey('manga',a.title)].rank-readingProgress[seriesKey('manga',b.title)].rank).map(w=><li key={w.title} value={readingProgress[seriesKey('manga',w.title)].rank}><a href={seriesHref(w)}>{w.title}</a></li>)}</ol>
          <button type="button" className="ghost-button" onClick={async()=>{const lines=['ヨミピク マイ漫画ランキング',...libraryEntries.filter(w=>readingProgress[seriesKey('manga',w.title)]?.rank).sort((a,b)=>readingProgress[seriesKey('manga',a.title)].rank-readingProgress[seriesKey('manga',b.title)].rank).map(w=>readingProgress[seriesKey('manga',w.title)].rank+'位 '+w.title),'https://yomipic.vercel.app/'];try{await navigator.clipboard.writeText(lines.join('\n'));setBackupStatus('ランキングをコピーしました')}catch{setBackupStatus('コピーできませんでした')}}}>TOP10をコピー</button><span role="status">{backupStatus}</span>
          <h3>フォルダ・積読一覧</h3><label>フォルダ名で絞り込み <input value={libraryFolderFilter} onChange={e=>setLibraryFolderFilter(e.target.value)}/></label><div className="personal-home-grid">{libraryEntries.filter(w=>!libraryFolderFilter||(readingProgress[seriesKey('manga',w.title)]?.folder||'').includes(libraryFolderFilter)).map(w=>{const p=readingProgress[seriesKey('manga',w.title)];return <button type="button" className="ghost-button" key={w.title} onClick={()=>setLibraryTitle(w.title)}>{w.title} ・ {p.status||'状態未設定'} ・ {p.folder||'未分類'}{p.memo?'（メモあり）':''}</button>})}</div></>}
        </section>
        <section className="content-section" id="reading-orders"><div className="section-top"><div><span className="section-kicker">READING ORDER</span><h2>漫画シリーズの読む順番</h2><p>本編から読む場合のおすすめ順。公式の作品情報を確認したシリーズから掲載します。</p></div></div>{officialReadingGuides.map(g=><div key={g.name} className="detail-guide-section"><h3>{g.name}</h3><ol>{g.titles.map(t=><li key={t}><a href={seriesHref({type:'manga',title:t})}>{t}</a></li>)}</ol><p>{g.note}</p><a href={g.url} target="_blank" rel="noopener noreferrer">出版社の作品情報</a></div>)}</section>
        <section className="content-section bookshelf-section" id="bookshelf">
          <div className="section-top">
            <div>
              <span className="section-kicker">MY BOOKSHELF</span>
              <h2>読みたい本棚</h2>
              <p>「読みたい」に保存した作品を、この端末でいつでも見返せます。</p>
            </div>
            <div className="bookshelf-count"><BookmarkCheck size={17} /> {bookshelfWorks.length}冊</div>
          </div>

          <div className="bookshelf-transfer">{bookshelfWorks.length>0&&<button className="ghost-button" type="button" onClick={shareShelfImage}>本棚画像を保存</button>}<button className="ghost-button" type="button" onClick={exportBookshelf}>本棚をバックアップ</button><label className="ghost-button">バックアップを復元<input type="file" accept=".json,application/json" onChange={importBookshelf} aria-label="本棚のバックアップを復元" /></label><small role="status">{backupStatus}</small></div>
          <div className="detail-facts" aria-label="この端末の読書統計" style={{display:'flex',flexWrap:'wrap',gap:12,margin:'0 0 16px'}}>
            <span>読みたい {bookshelfWorks.length}作品</span>
            <span>読んだ {readWorks.length}作品</span>
            <span>お気に入り {bookshelfWorks.filter(work => readingProgress[seriesKey(work.type,work.title)]?.favorite).length}作品</span>
            <span>記録した巻数 {bookshelfWorks.filter(work => work.type === 'manga').reduce((sum,work)=>sum+(Number(readingProgress[seriesKey(work.type,work.title)]?.volumes)||0),0)}巻</span>
          </div>
          {bookshelfWorks.length > 0 && <div className="yp-chips"><label>本棚内検索<input type="search" value={shelfQuery} onChange={e=>setShelfQuery(e.target.value)}/></label><label>状態<select value={shelfStatus} onChange={e=>setShelfStatus(e.target.value)}><option value="all">すべて</option>{['積読','読書中','読了','保留','中断'].map(v=><option key={v}>{v}</option>)}</select></label><label>並び順 <select value={favoriteOrder} onChange={e=>setFavoriteOrder(e.target.value)}><option value="saved">登録順</option><option value="favorite">お気に入り優先</option><option value="volumes">読んだ巻数が多い順</option></select></label></div>}
          {bookshelfWorks.length ? (
            <div className="bookshelf-grid">
              {[...bookshelfWorks].filter(w=>(!shelfQuery||normalizeSearchText(w.title+' '+w.author).includes(normalizeSearchText(shelfQuery)))&&(shelfStatus==='all'||readingProgress[seriesKey(w.type,w.title)]?.status===shelfStatus)).sort((a,b)=>{const x=readingProgress[seriesKey(a.type,a.title)]||{},y=readingProgress[seriesKey(b.type,b.title)]||{};return Number(Boolean(y.pinned))-Number(Boolean(x.pinned)) || (favoriteOrder==='favorite'?Number(Boolean(y.favorite))-Number(Boolean(x.favorite)):favoriteOrder==='volumes'?(Number(y.volumes)||0)-(Number(x.volumes)||0):0)}).map((work) => (
                <article className="bookshelf-card" key={work.dbId}>
                  <a
                    className="bookshelf-cover"
                    href={detailHref(work)}
                    onClick={(event) => { event.preventDefault(); openDetail(work) }}
                    aria-label={`${work.title}の詳細を見る`}
                  >
                    <Cover work={work} />
                  </a>
                  <div className="bookshelf-body">
                    <span>{work.genre || (work.type === 'manga' ? '漫画' : '小説')}</span>
                    <a className="bookshelf-title-link" href={detailHref(work)} onClick={(event) => { event.preventDefault(); openDetail(work) }}>{work.title}</a>
                    <p>{work.author || '著者情報なし'}</p>
                    <label>読んだ巻数 <input type="number" min="0" max="9999" inputMode="numeric" style={{width:"5em"}} value={readingProgress[seriesKey(work.type, work.title)]?.volumes ?? ""} onChange={e => { const value = e.target.value; setReadingProgress(prev => ({...prev, [seriesKey(work.type, work.title)]: {...prev[seriesKey(work.type, work.title)], volumes: value === "" ? "" : Math.max(0,Math.min(9999,Math.floor(Number(value)||0)))}})) }} /></label>
                    <label><input type="checkbox" checked={Boolean(readingProgress[seriesKey(work.type,work.title)]?.favorite)} onChange={e => { const checked=e.target.checked; setReadingProgress(prev => ({...prev,[seriesKey(work.type,work.title)]:{...prev[seriesKey(work.type,work.title)],favorite:checked}})) }} /> お気に入り</label>
                    <label><input type="checkbox" checked={Boolean(readingProgress[seriesKey(work.type,work.title)]?.pinned)} onChange={e=>{const pinned=e.target.checked,key=seriesKey(work.type,work.title);setReadingProgress(prev=>({...prev,[key]:{...prev[key],pinned}}))}}/> 最優先で読みたい（ピン留め）</label><label>読書状態<select value={readingProgress[seriesKey(work.type,work.title)]?.status||''} onChange={e=>{const status=e.target.value,key=seriesKey(work.type,work.title);setReadingProgress(prev=>({...prev,[key]:{...prev[key],status}}))}}><option value="">未設定</option>{['積読','読書中','読了','保留','中断'].map(v=><option key={v}>{v}</option>)}</select></label><div className="bookshelf-metrics">
                      <Stars score={work.score} />
                      <span><MessageCircle size={13} /> {work.reviews}</span>
                      <span><Bookmark size={13} /> {work.saves}</span>
                    </div>
                    <div className="bookshelf-actions">
                      <button className="bookshelf-remove-button" onClick={() => saveWork(work)} disabled={savingId === seriesKey(work.type, work.title)}>
                        {savingId === seriesKey(work.type, work.title) ? <LoaderCircle size={14} className="spin" /> : <BookmarkCheck size={14} />}
                        本棚から外す
                      </button>
                      <button className={`bookshelf-read-button ${readSeriesKeys.has(seriesKey(work.type, work.title)) ? 'read' : ''}`} onClick={() => toggleRead(work)}>
                        <BookOpen size={14} /> {readSeriesKeys.has(seriesKey(work.type, work.title)) ? '読んだ ✓' : '読んだ'}
                      </button>
                      <button className="bookshelf-detail-button" onClick={() => openDetail(work)}>
                        詳細を見る <ChevronRight size={15} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="bookshelf-empty">
              <Bookmark size={30} />
              <h3>まだ「読みたい」がありません</h3>
              <p>気になる漫画や小説を検索して、「読みたい」を押すとここに並びます。</p>
              <a href="#top">作品を探す <ChevronRight size={16} /></a>
            </div>
          )}
        </section>

        <section className="content-section read-library-section" id="read-library">
          <div className="section-top">
            <div>
              <span className="section-kicker">READ</span>
              <h2>読んだ作品</h2>
              <p>読み終えた漫画・小説をこの端末に記録できます。作品ページの「読んだ」から追加・解除できます。</p>
            </div>
            <div className="bookshelf-count"><BookOpen size={17} /> {readWorks.length}作品</div>
          </div>
          <div className="detail-guide-section reading-goal"><h3>今月の読書目標</h3><label>目標作品数 <input type="number" min="1" max="100" inputMode="numeric" value={readingGoal} onChange={e=>setReadingGoal(Math.max(1,Math.min(100,Number(e.target.value)||1)))}/></label>
            {(()=>{const today=new Date(),month=String(today.getFullYear())+'-'+String(today.getMonth()+1).padStart(2,'0'),dates=Object.values(readingDates).filter(d=>typeof d==='string'&&d.startsWith(month)),days=new Date(today.getFullYear(),today.getMonth()+1,0).getDate();return <><p>今月の読了：{dates.length} / {readingGoal}作品</p><progress max={readingGoal} value={Math.min(dates.length,readingGoal)} aria-label="今月の読書目標の達成率"/><div className="reading-calendar" aria-label="今月の読了日">{Array.from({length:days},(_,i)=>{const day=i+1,count=dates.filter(d=>d===month+'-'+String(day).padStart(2,'0')).length;return <span key={day} className={count?'reading-day active':'reading-day'} title={day+'日：'+count+'作品'}>{day}{count>0?' ✓':''}</span>})}</div><small>この機能の追加後に「読んだ」と記録した日を集計します。</small></>})()}
          </div>
          {readWorks.length ? (
            <div className="read-library-grid">
              {readWorks.map((work) => (
                <article className="read-library-card" key={seriesKey(work.type, work.title)}>
                  <a href={seriesHref(work)} onClick={(event) => { event.preventDefault(); openDetail(work) }} className="read-library-cover">
                    <Cover work={work} small />
                  </a>
                  <div>
                    <small>{work.type === 'manga' ? '漫画' : '小説'}</small>
                    <a href={seriesHref(work)} onClick={(event) => { event.preventDefault(); openDetail(work) }}><strong>{work.title}</strong></a>
                    <span>{work.author || '著者情報なし'}</span>
                  </div>
                  <button type="button" onClick={() => toggleRead(work)}>解除</button>
                </article>
              ))}
            </div>
          ) : (
            <div className="bookshelf-empty compact-empty">
              <BookOpen size={28} />
              <h3>まだ「読んだ」作品がありません</h3>
              <p>作品詳細の「読んだ」を押すと、ここに読書記録として残せます。</p>
            </div>
          )}
        </section>

        {!editorialPath && <><section className="discover-section" id="discover">
          <div className="discover-copy">
            <span className="section-kicker">DISCOVER</span>
            <h2>人気テーマから漫画・小説を探そう。</h2>
            <p>恋愛、青春、ミステリー、ファンタジーなど、読みたい気分に合わせて実在する漫画・小説を探せます。</p>
          </div>
          <div className="mood-grid topic-link-grid">
            {discoveryTopics.map((topic) => (
              <a
                key={`${topic.type}-${topic.query}`}
                href={searchHref(topic.query, topic.type)}
                onClick={(event) => {
                  event.preventDefault()
                  searchBooks(null, topic.query, topic.type,{landing:{kind:'theme',item:topic}})
                }}
              >
                <span><b>{topic.emoji}</b><small>{topic.type === 'manga' ? '漫画' : '小説'}</small>{topic.label}</span>
                <ChevronRight size={17} />
              </a>
            ))}
          </div>
        </section>

        <section className="content-section intent-section" id="reading-guides">
          <div className="section-top">
            <div>
              <span className="section-kicker">READING GUIDES</span>
              <h2>今の状況から、読みたい作品を探す。</h2>
              <p>「完結済み」「一気読みしたい」「大学生におすすめ」など、ジャンルより具体的な条件から探せます。</p>
            </div>
          </div>
          <div className="intent-guide-grid">
            {intentGuides.map((guide) => (
              <a
                key={`intent-${guide.type}-${guide.slug}`}
                href={guideHref(guide)}
                onClick={(event) => {
                  event.preventDefault()
                  searchBooks(null, guide.query, guide.type,{landing:{kind:'guide',item:guide}})
                }}
              >
                <span className="intent-guide-emoji">{guide.emoji}</span>
                <div>
                  <small>{guide.type === 'manga' ? '漫画' : '小説'}</small>
                  <strong>{guide.label}</strong>
                  <p>{guide.description}</p>
                </div>
                <ChevronRight size={18} />
              </a>
            ))}
          </div>
        </section></>}
        {editorialPath && <nav className="detail-guide-links" aria-label="ほかの作品を探す"><a href="/ranking/manga">漫画ランキング</a><a href="/ranking/novel">小説ランキング</a><a href="/#discover">全ジャンル</a><a href="/#reading-guides">全読書特集</a></nav>}

        {pageRoute.kind === 'home' && (
          <section className="content-section manga-catalogue-section" id="manga-catalogue">
            <div className="section-top">
              <div>
                <span className="section-kicker">MANGA CATALOG</span>
                <h2>{mangaCatalog.length}作品から漫画を探す。</h2>
                <p>作品名・作者名・ジャンル・完結状況・巻数で絞り込みできます。登録外の作品も上部の検索からGoogle Booksで探せます。</p><p>書誌追加分：{madbBibliography.records.length}作品。出典：<a href="https://github.com/mediaarts-db/dataset" target="_blank" rel="noopener noreferrer">メディア芸術データベースデータセット（独立行政法人国立美術館 国立アートリサーチセンター）</a>（自由な二次利用可）。ヨミピクが選定・重複除外・タイトル整形を実施。追加分のうち{madbBibliography.records.filter(r=>r.editorialGenre).length}作品は編集分類済み。完結状況は出版社確認済みの情報のみ表示します。</p>
              </div>
              <button className="catalogue-toggle" type="button" onClick={() => {setGroupLimits({});setCatalogueExpanded(value=>!value)}}>
                {catalogueExpanded ? '表示を少なくする' : '各ジャンルを24件まで表示'}
              </button>
            </div>

            <div className="detail-guide-links"><a href="/contact?request=1">掲載してほしい漫画をリクエスト</a></div>
            <div className="random-manga-picker"><button className="ghost-button" type="button" onClick={chooseRandomWork}>🎲 条件に合う未読漫画を発見</button>{randomWork && <a href={seriesHref(randomWork)}><strong>{randomWork.title}</strong>（{randomWork.category}）</a>}</div>
            <div className="catalogue-filter-panel">
              <div style={{gridColumn:'1 / -1'}}><DeferredDiscovery works={catalogueWorks} blocked={blockedTitles} completedOnly={similarCompletedOnly} included={includedTags} excluded={excludedTags} tagNames={similarTagNames} onOpen={openDetail} onSave={saveWork} isSaved={w=>savedSeriesKeys.has(seriesKey(w.type,w.title))} track={trackEvent} compare={toggleCompare} renderCover={w=><CatalogCover work={w}/>}/><label><input type="checkbox" checked={similarCompletedOnly} onChange={e=>setSimilarCompletedOnly(e.target.checked)}/> 好きな漫画からの提案は完結確認済みのみ</label></div>
              <div style={{gridColumn:"1 / -1"}}><details><summary>主人公・設定・世界観で探す（含める／除外）</summary><div className="yp-chips">{['hidden-power','overpowered','school-mind','ranked-school','secret-identity','robots'].map(slug=><button type="button" key={slug} aria-pressed={includedTags.includes(slug)} onClick={()=>{setIncludedTags(prev=>prev.includes(slug)?prev.filter(t=>t!==slug):[...prev,slug]);setExcludedTags(prev=>prev.filter(t=>t!==slug))}}>{similarTagNames.get(slug)}</button>)}</div><div style={{display:'grid',gap:6,maxHeight:360,overflowY:'auto'}}>{[...classifiedGroups,...mangaDiscoveryThemes].map(g=><div key={g.slug} style={{display:'flex',alignItems:'center',flexWrap:'wrap',gap:6}}><span style={{flex:'1 1 120px'}}>{g.label}</span><button type="button" className="ghost-button" aria-pressed={includedTags.includes(g.slug)} onClick={()=>{setIncludedTags(prev=>prev.includes(g.slug)?prev.filter(t=>t!==g.slug):[...prev,g.slug]);setExcludedTags(prev=>prev.filter(t=>t!==g.slug))}}>{includedTags.includes(g.slug)?'✓ 含める':'含める'}</button><button type="button" className="ghost-button" aria-pressed={excludedTags.includes(g.slug)} onClick={()=>{setExcludedTags(prev=>prev.includes(g.slug)?prev.filter(t=>t!==g.slug):[...prev,g.slug]);setIncludedTags(prev=>prev.filter(t=>t!==g.slug))}}>{excludedTags.includes(g.slug)?'✓ 除外':'除外'}</button></div>)}</div><p>含める：{includedTags.length}件／除外：{excludedTags.length}件。未分類の作品は該当タグの有無を判断できないため、除外条件を選択した場合は表示しません。</p></details><label>映像化<select value={adaptationFilter} onChange={e=>setAdaptationFilter(e.target.value)}><option value="all">指定なし</option><option value="anime">公式確認済みのアニメ化</option><option value="live">公式確認済みの実写化</option></select></label></div>
              <label className="catalogue-search"><Search size={15} /><input value={catalogueQuery} onChange={(event) => setCatalogueQuery(event.target.value)} placeholder="作品名・作者名・出版社で絞り込み" /></label>
              <select value={catalogueGroup} onChange={(event) => setCatalogueGroup(event.target.value)} aria-label="ジャンル">
                <option value="all">全ジャンル</option>
                {[...mangaCatalogGroups, ...mangaDiscoveryThemes].map((group) => <option key={group.slug} value={group.slug}>{group.emoji} {group.label}</option>)}
              </select>
              <select value={catalogueStatus} onChange={(event) => setCatalogueStatus(event.target.value)} aria-label="完結状況">
                <option value="all">完結状況すべて</option>
                <option value="completed">完結済み</option>
                <option value="other">完結情報なし・連載中含む</option>
              </select>
              <select value={catalogueLength} onChange={(event) => setCatalogueLength(event.target.value)} aria-label="巻数">
                <option value="all">巻数すべて</option>
                <option value="short">10巻以内</option>
                <option value="medium">11〜20巻</option>
                <option value="long">21巻以上</option>
              </select>
              <label><input type="checkbox" checked={catalogueHideRead} onChange={e=>setCatalogueHideRead(e.target.checked)}/> 読了・中断を除外</label><select value={catalogueSort} onChange={(event) => setCatalogueSort(event.target.value)} aria-label="並び順">
                <option value="featured">おすすめ順</option>
                <option value="az">50音・タイトル順</option>
                <option value="completed">完結作品を先に</option>
              </select>
            </div>

            <div className="catalogue-view-controls"><div role="group" aria-label="作品の表示形式"><button type="button" className="ghost-button" aria-pressed={catalogueView==='covers'} onClick={()=>setCatalogueView('covers')}>表紙付き</button><button type="button" className="ghost-button" aria-pressed={catalogueView==='list'} onClick={()=>setCatalogueView('list')}>タイトル一覧</button></div><small>第1巻と高解像度の書影を優先します。元画像が小さい場合は無理に引き伸ばしません。書影提供：<a href="https://openbd.jp/" target="_blank" rel="noopener noreferrer">openBD</a>・<a href="https://books.google.com/" target="_blank" rel="noopener noreferrer">Google Books</a>。取得できない場合は代替表示。通信量を抑えるため、1ページにつき最大60作品を順次取得します。</small></div>
            <div className="catalogue-result-summary" role="status">
              <strong>{filteredCatalogueWorks.length}作品</strong>
              <span>条件に一致</span>
              {(catalogueQuery || catalogueGroup !== 'all' || catalogueStatus !== 'all' || catalogueLength !== 'all' || includedTags.length || excludedTags.length || adaptationFilter!=='all' || catalogueHideRead || catalogueSort!=='featured') && (
                <button type="button" onClick={() => {
                  setCatalogueQuery('')
                  setCatalogueGroup('all')
                  setCatalogueStatus('all')
                  setCatalogueLength('all')
                  setIncludedTags([]);setExcludedTags([]);setAdaptationFilter('all');setCatalogueHideRead(false);setCatalogueSort('featured')
                }}>条件をクリア</button>
              )}
            </div>

            <div className="manga-catalogue-groups">
              {catalogueVisibleGroups.map((group) => {
                const visible = group.works.slice(0, groupLimits[group.slug] || (catalogueExpanded ? 24 : 8))
                return (
                  <article key={group.slug} className="manga-catalogue-group">
                    <div className="manga-catalogue-group-head">
                      <span>{group.emoji}</span>
                      <div>
                        {group.slug === archiveSlug ? <strong>{group.label}</strong> : <a href={topicHref({ type: 'manga', slug: group.slug })}><strong>{group.label}</strong></a>}
                        <small>{group.works.length}作品{group.slug === archiveSlug ? ' ・ 詳細タグ未分類' : ' ・ ジャンルページあり'}</small>
                      </div>
                    </div>
                    <div className={catalogueView==='covers'?'catalogue-cover-grid':'manga-title-chips'}>
                      {visible.map((work) => (
                        <a
                          key={`${group.slug}-${work.title}`}
                          href={seriesHref(work)}
                          onClick={(event) => {
                            event.preventDefault()
                            openDetail(work)
                          }}
                          className={catalogueView==='covers'?'catalogue-cover-card':undefined}
                          title={work.completed ? `完結・${work.volumes}` : work.category}
                        >
                          {catalogueView==='covers'?<><CatalogCover work={work}/><strong>{work.title}</strong><small>{work.completed?'完結・'+work.volumes:work.author||work.category}</small></>:<>{work.completed ? '✅ ' : ''}{work.title}</>}
                        </a>
                      ))}
                    </div>{visible.length<group.works.length&&<button type="button" className="ghost-button" onClick={()=>setGroupLimits(prev=>({...prev,[group.slug]:visible.length+24}))}>このジャンルをもっと見る（残り{group.works.length-visible.length}件）</button>}
                  </article>
                )
              })}
            </div>

            {!catalogueVisibleGroups.length && (
              <div className="search-status"><Search size={24} /><h3>条件に合う登録作品がありません</h3><p>条件を減らすか、上部の検索でサイト未登録作品も探せます。</p><button className="ghost-button" type="button" onClick={()=>{setCatalogueQuery('');setCatalogueGroup('all');setCatalogueStatus('all');setCatalogueLength('all');setIncludedTags([]);setExcludedTags([]);setAdaptationFilter('all');setCatalogueHideRead(false)}}>絞り込みを解除</button></div>
            )}
          </section>
        )}

        <section className="content-section popular-series-section" id="popular-series">
          <div className="section-top">
            <div>
              <span className="section-kicker">POPULAR SERIES</span>
              <h2>人気作品から探す。</h2>
              <p>ランキングで注目されている漫画・小説を、作品タイトル単位のページからチェックできます。</p>
            </div>
          </div>
          <div className="popular-series-grid">
            {popularSeries.map((work) => (
              <a key={`popular-${work.type}-${work.title}`} href={seriesHref(work)}>
                <span>{work.type === 'manga' ? '漫画' : '小説'}</span>
                <strong>{work.title}</strong>
                <small>{work.author}</small>
                <ChevronRight size={17} />
              </a>
            ))}
          </div>
        </section>

        {recentViews.length > 0 && (
          <section className="content-section recent-section" id="recent">
            <div className="section-top">
              <div>
                <span className="section-kicker">RECENT</span>
                <h2>最近見た作品</h2>
                <p>さっき気になった作品へすぐ戻れます。この履歴はこの端末だけに保存されます。</p>
              </div>
              <button className="recent-clear" type="button" onClick={() => setRecentViews([])}>履歴を消す</button>
            </div>
            <div className="recent-view-grid">
              {recentViews.map((work) => (
                <a
                  key={seriesKey(work.type, work.title)}
                  href={seriesHref(work)}
                  onClick={(event) => { event.preventDefault(); openDetail(work) }}
                >
                  <Cover work={work} small />
                  <div>
                    <small>{work.type === 'manga' ? '漫画' : '小説'}</small>
                    <strong>{work.title}</strong>
                    <span>{work.author || '著者情報なし'}</span>
                  </div>
                  <ChevronRight size={16} />
                </a>
              ))}
            </div>
          </section>
        )}

        <section className="content-section review-section" id="reviews">
          <div className="section-top">
            <div>
              <span className="section-kicker">REVIEWS</span>
              <h2>みんなのひとこと感想</h2>
              <p>長文じゃなくてもOK。投稿された感想は、すべてのヨミピク利用者に共有されます。</p>
            </div>
            <label className="review-sort-control">
              <span>並び替え</span>
              <select value={reviewSort} onChange={(event) => setReviewSort(event.target.value)}>
                <option value="new">新着順</option>
                <option value="high">高評価順</option>
                <option value="low">低評価順</option>
                <option value="no-spoiler">ネタバレなし</option>
              </select>
            </label>
          </div>

          {communityStatus && (
            <div className="community-note community-note-status">{communityStatus}</div>
          )}
          {communityError && (
            <div className="community-note">{communityError}</div>
          )}

          <div className="review-feed">
            {sortedFeedReviews.length > 0 ? sortedFeedReviews.slice(0, 8).map((review) => {
              const work = rowWork(review)
              return (
                <article className="review-card" key={review.id}>
                  <div className="review-user"><span>Y</span><div><strong>ヨミピク読者</strong><small>{new Date(review.created_at).toLocaleDateString('ja-JP')}</small></div></div>
                  <div className="review-work"><Cover work={work} small /><div><small>{work.genre}</small><strong>{work.title}</strong></div></div>
                  <div className="review-score"><Stars score={review.rating} /> {review.mood && <span>{review.mood}</span>}</div>
                  <ReviewBody body={review.body} />
                  {review.is_mine && (
                    <div className="own-review-actions">
                      <span>自分の感想</span>
                      <button onClick={() => deleteReview(review)} disabled={deletingReviewId === review.id}>
                        {deletingReviewId === review.id ? <LoaderCircle size={14} className="spin" /> : <Trash2 size={14} />}
                        {deletingReviewId === review.id ? '削除中' : '削除'}
                      </button>
                    </div>
                  )}
                </article>
              )
            }) : (
              <div className="search-status review-empty">
                <MessageCircle size={28} />
                <h3>まだ感想がありません</h3>
                <p>実在する作品を検索して「感想」を押すと、ここにみんなの感想として表示されます。</p>
              </div>
            )}
          </div>
        </section>

        <section className="cta-section">
          <div>
            <span className="section-kicker light">COMMUNITY</span>
            <h2>あなたの「好き」がランキングを動かす。</h2>
            <p>「読みたい」と感想が集まるほど、ヨミピク独自ランキングが育っていきます。</p>
          </div>
          <a href="#search-results">作品を探す <ChevronRight size={18} /></a>
        </section>
        {pageRoute.kind==='ranking'&&<section className="section-card"><h2>作品別の情報を探す</h2><p>掲載順位とは別の作品別ページです。</p><div className="yp-chips">{seriesPages.filter(p=>p.type===pageRoute.type&&!p.volumes).map(p=><a className="ghost-button" key={p.path} href={canonicalPath(p)}>{p.workTitle}</a>)}</div></section>}
      </main>

      <footer>
        <a className="brand footer-brand" href="/"><span className="brand-icon"><BookOpen size={19} /></span><span>ヨミピク</span></a>
        <p>漫画・小説のランキングと感想を楽しむ読書コミュニティ。</p>
        <nav className="footer-links" aria-label="フッターメニュー">
          <a href={rankingHref('manga')}>漫画ランキング</a>
          <a href={rankingHref('novel')}>小説ランキング</a>
          {discoveryTopics.slice(0, 4).map((topic) => (
            <a key={`footer-${topic.type}-${topic.slug}`} href={topicHref(topic)}>{topic.label}</a>
          ))}
          {intentGuides.slice(0, 4).map((guide) => (
            <a key={`footer-guide-${guide.type}-${guide.slug}`} href={guideHref(guide)}>{guide.label}</a>
          ))}
        </nav>
        <small>© 2026 YomiPic. 実作品検索にはGoogle Booksを利用しています。共有ランキングはヨミピク内の反応を集計しています。</small>
      </footer>
      </>}

      {showComparePanel&&compareWorks.length>0&&<div className="yp-compare-overlay" role="dialog" aria-modal="true" aria-label="作品比較"><button type="button" className="ghost-button" onClick={()=>setShowComparePanel(false)}>比較を閉じる</button><MangaComparison works={compareWorks} onRemove={toggleCompare} onClear={clearComparison} onShare={shareComparison} shareStatus={compareShareStatus}/></div>}
      {compareWorks.length > 0 && (
        <div className="compare-floating-tray" role="status" aria-live="polite">
          <div>
            <strong>{compareWorks.length}/3作品を比較中</strong>
            <span>{compareWorks.map((work) => work.title).join('・')}</span>
          </div>
          <a href="#manga-compare" onClick={e=>{e.preventDefault();const panel=document.getElementById('manga-compare');if(panel)panel.scrollIntoView({behavior:'smooth',block:'center'});else setShowComparePanel(true)}}>
            比較を見る <ChevronRight size={15} />
          </a>
          <button type="button" onClick={clearComparison} aria-label="比較をすべて解除"><X size={15} /></button>
        </div>
      )}

      {!standaloneDetail && <nav className="mobile-bottom-nav" aria-label="スマホメニュー">
        <a href="/"><BookOpen size={19} /><span>ホーム</span></a>
        <button type="button" onClick={() => {
          window.scrollTo({ top: 0, behavior: 'smooth' })
          setTimeout(() => document.getElementById('book-search')?.focus(), 250)
        }}><Search size={19} /><span>検索</span></button>
        <a href="/#manga-catalogue"><Sparkles size={19} /><span>条件検索</span></a><a href="/#ranking"><Trophy size={19} /><span>ランキング</span></a>
        <a href="/#bookshelf"><BookmarkCheck size={19} /><span>本棚</span></a>
      </nav>}

      {detailWork && (
        <div className={`detail-page${standaloneDetail?" is-document":""}`} role={standaloneDetail?"main":"dialog"} aria-modal={standaloneDetail?undefined:true} aria-label={`${detailWork.title}の作品詳細`}>
          <div className="detail-header">
            <button className="detail-back" onClick={closeDetail}>
              <ChevronRight size={18} />
              戻る
            </button>
            <a className="brand detail-brand" href="#top" onClick={closeDetail}>
              <span className="brand-icon"><BookOpen size={18} /></span>
              <span>ヨミピク</span>
            </a>
            <button className="detail-close" onClick={closeDetail} aria-label="詳細を閉じる">
              <X size={20} />
            </button>
          </div>

          <div className="detail-scroll">
            <nav className="detail-breadcrumbs" aria-label="作品ページのパンくず">
              <a href="/">ヨミピク</a><ChevronRight size={13} />
              {detailCompletedInfo && <><a href="/guide/manga/completed">完結漫画100選</a><ChevronRight size={13} /></>}
              <span>{detailWork.title}</span>
            </nav>
            <section className="detail-hero">
              <div className="detail-cover-wrap">
                <Cover work={detailWork} eager />
                {detailWork.image && detailWork.sourceId && <a className="cover-credit" href={'https://books.google.com/books?id='+encodeURIComponent(detailWork.sourceId)} target="_blank" rel="noopener noreferrer">書籍情報：Google Books</a>}
              </div>

              <div className="detail-main">
                <span className="detail-type">{detailWork.type === 'manga' ? '漫画' : '小説'} ・ {detailWork.genre || '書籍'}</span>
                <h1>{detailWork.title}</h1>
                <p className="detail-author">{detailCompletedInfo?.author || detailCatalogInfo?.author || detailWork.author || '著者情報は未確認'}</p>

                <div className="detail-stats">
                  <div>
                    <strong>{detailAverage ? detailAverage.toFixed(1) : '—'}</strong>
                    <span><Star size={15} fill={detailAverage ? 'currentColor' : 'none'} /> ヨミピク評価</span>
                  </div>
                  <div>
                    <strong>{detailReviews.length}</strong>
                    <span><MessageCircle size={15} /> 感想</span>
                  </div>
                  <div>
                    <strong>{detailSaveCount}</strong>
                    <span><Bookmark size={15} /> 読みたい</span>
                  </div>
                </div>

                <div className="detail-actions">
                  <button className="detail-review-button" onClick={() => openReview(detailWork)}>
                    <PenLine size={17} /> 感想を書く
                  </button>
                  <button
                    className={`wishlist-button detail-wishlist ${savedSeriesKeys.has(detailSeriesKey) ? 'saved' : ''}`}
                    onClick={() => saveWork(detailWork)}
                    disabled={savingId === detailSeriesKey}
                  >
                    {savingId === detailSeriesKey
                      ? <LoaderCircle size={17} className="spin" />
                      : savedSeriesKeys.has(detailSeriesKey)
                        ? <BookmarkCheck size={17} />
                        : <Bookmark size={17} />}
                    <span>{savedSeriesKeys.has(detailSeriesKey) ? '読みたい解除' : '読みたい'}</span>
                  </button>
                  <button
                    className={`read-button detail-read-button ${readSeriesKeys.has(detailSeriesKey) ? 'read' : ''}`}
                    onClick={() => toggleRead(detailWork)}
                  >
                    <BookOpen size={17} />
                    <span>{readSeriesKeys.has(detailSeriesKey) ? '読んだ ✓' : '読んだ'}</span>
                  </button>
                  <button className="detail-share-button" onClick={shareDetail}>
                    <Share2 size={17} /> 共有
                  </button>
                  {detailWork.infoLink && (
                    <a className="detail-info-link" href={detailWork.infoLink} target="_blank" rel="noreferrer">
                      <ExternalLink size={17} /> 書籍情報
                    </a>
                  )}
                  <a className="detail-info-link" href={`https://books.rakuten.co.jp/search?sitem=${encodeURIComponent(detailWork.title)}`} target="_blank" rel="noopener noreferrer" onClick={()=>trackEvent("yomipic_bookshop_click",{shop:"rakuten",item_name:detailWork.title,placement:'detail'})}>楽天ブックスで価格・試し読みを確認</a>
                  <a className="detail-info-link" href={`https://www.amazon.co.jp/s?k=${encodeURIComponent(detailWork.title)}&i=stripbooks`} target="_blank" rel="noopener noreferrer" onClick={()=>trackEvent("yomipic_bookshop_click",{shop:"amazon",item_name:detailWork.title})}>Amazonで探す</a>
                  {officialSampleLinks[detailWork.title] && <a className="detail-info-link" href={officialSampleLinks[detailWork.title]} target="_blank" rel="noopener noreferrer" onClick={()=>trackEvent('yomipic_sample_click',{source:'publisher'})}>出版社の試し読み・既刊一覧</a>}
                  {verifiedAdaptations[detailWork.title]?.anime && <a className="detail-info-link" href={verifiedAdaptations[detailWork.title].anime} target="_blank" rel="noopener noreferrer">{verifiedAdaptations[detailWork.title].relatedOriginal?'同原作のアニメ公式情報':'アニメ化の公式情報'}</a>}
                  {verifiedAdaptations[detailWork.title]?.live && <a className="detail-info-link" href={verifiedAdaptations[detailWork.title].live} target="_blank" rel="noopener noreferrer">実写化の公式情報</a>}
                  <a className="detail-info-link" href={`https://bookwalker.jp/search/?word=${encodeURIComponent(detailWork.title)}`} target="_blank" rel="noopener noreferrer">BOOK☆WALKERで探す</a>
                  <small>価格・試し読みの有無は各書店でご確認ください。</small>
                  {shareStatus && <span className="share-status">{shareStatus}</span>}
                </div>
              </div>
            </section>

            <ReadingNote detail path={publicSeoForSeries(detailWork.type,detailWork.seriesTitle||detailWork.title)?.path || null}/>
            {(detailCompletedInfo || detailWork.description || detailCatalogInfo) && (
              <section className="detail-guide-section">
                <div className="detail-section-head">
                  <div>
                    <span className="section-kicker">ABOUT</span>
                    <h2>{detailCompletedInfo ? `${detailWork.title}はどんな漫画？` : '作品について'}</h2>
                  </div>
                </div>
                {detailCompletedInfo ? (
                  <>
                    <div className="detail-facts">
                      <span>✅ 完結</span>
                      <span>📚 {detailCompletedInfo.volumes}</span>
                      <span>🏷 {detailCompletedInfo.category}</span>
                      <span>⏱ {completedLengthText(detailCompletedInfo)}</span>
                    </div>
                    <p className="detail-guide-copy">{detailCompletedInfo.note}</p>
                    {detailWork.description && <><h3>取得した書籍版の紹介</h3><p className="detail-guide-copy">{String(detailWork.description).replace(/<[^>]+>/g,'').slice(0,420)}</p></>}
                    {detailCompletedInfo.volumeNote && <p className="detail-volume-note">※ {detailCompletedInfo.volumeNote}</p>}
                    {detailCompletedInfo.sourceUrl&&<p><a href={detailCompletedInfo.sourceUrl} target="_blank" rel="noopener noreferrer">出版社の完結・巻数情報を確認</a></p>}
                    <div className="detail-guide-links">
                      <a href="/guide/manga/completed">完結漫画一覧を見る</a>
                      {completedIntentGuides.filter((guide) => guide.titles?.includes(detailCompletedInfo.title)).slice(0, 4).map((guide) => (
                        <a key={guide.slug} href={guideHref(guide)}>{guide.emoji} {guide.label}</a>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="detail-guide-copy">{detailCatalogInfo?.bibliography?.editorialIntroduction?.summary || (detailWork.description ? String(detailWork.description).replace(/<[^>]+>/g, '').slice(0, 420) : 'あらすじは未確認です。書籍情報や書店の作品紹介でご確認ください。')}</p>
                )}
              </section>
            )}

            {detailWork.type==='manga' && mangaEditions[detailWork.title] && <section className="detail-guide-section"><h2>漫画版は2種類</h2><p>原作：日向夏。キャラクター原案：しのとうこ。単行本を探す際は出版社・作画担当を確認してください。</p><ul>{mangaEditions[detailWork.title].map(([name,credit,url])=><li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{name}</a> — {credit}</li>)}</ul><a href="/theme/manga/mystery">ミステリー漫画を探す</a></section>}
            {detailWork.type === 'manga' && <section className="detail-guide-section">
              <div className="detail-section-head"><div><span className="section-kicker">BOOK FACTS</span><h2>作品情報・おすすめの探し方</h2></div></div>
              <div className="detail-facts">
                <span>著者：{detailCompletedInfo?.author || detailCatalogInfo?.author || detailWork.author || '未確認'}</span>
                <span>ジャンル：{detailCompletedInfo?.category || detailCatalogInfo?.category || detailWork.genre || '未確認'}</span>
                <span>巻数：{detailCompletedInfo?.volumes || '未確認'}</span>
                <span>完結状況：{detailCompletedInfo ? '完結（本編）' : '未確認'}</span>
              </div>
              {detailWork.publishedDate && <p className="detail-volume-note">取得した書籍版の出版日：{detailWork.publishedDate}（シリーズ開始日とは限りません）</p>}
              {detailCatalogInfo?.bibliography?.editorialIntroduction && <div className="detail-guide-copy"><p>おすすめ理由：{detailCatalogInfo.bibliography.editorialIntroduction.recommendation}</p><a href={detailCatalogInfo.bibliography.editorialIntroduction.sourceUrl} target="_blank" rel="noopener noreferrer">{detailCatalogInfo.bibliography.editorialIntroduction.sourceType || '紹介の参照元（公式）'}</a></div>}
              {detailCompletedInfo ? <p className="detail-guide-copy">おすすめ理由：{detailCompletedInfo.note}</p> : detailCatalogInfo && !detailCatalogInfo.bibliography && <p className="detail-guide-copy">{detailCatalogInfo.category}の作品を探している人向けの登録候補です。</p>}
              {detailCatalogInfo?.bibliography && <div className="detail-guide-copy"><h3>公開書誌情報</h3><p>書誌上の著者：{detailCatalogInfo.bibliography.author}</p><p>出版社：{detailCatalogInfo.bibliography.publisher.split('∥')[0].trim()}</p><p>書誌に記録された刊行年：{detailCatalogInfo.bibliography.firstPublicationYear}年（作品の初出年とは限りません）</p><a href={detailCatalogInfo.bibliography.sourceUrl} target="_blank" rel="noopener noreferrer">メディア芸術データベースの原典を確認</a><p className="detail-volume-note">自由な二次利用が可能なメディア芸術データベースデータセットをヨミピクが加工。ジャンルはヨミピク独自の編集分類です。未確認の巻数・完結状況は推定しません。</p></div>}
              {detailThemes.length > 0 && <div className="detail-guide-links">{detailThemes.map(theme => <a key={theme.slug} href={topicHref({type:'manga',slug:theme.slug})}>{theme.emoji} {theme.label}</a>)}</div>}
              <p className="detail-volume-note">情報源：ヨミピク登録カタログ・完結漫画データ{detailWork.sourceId ? '・Google Books' : ''}。巻数と完結状況は確認済みの登録情報だけを表示します。</p>
            </section>}

            <StorePriceComparison key={detailSeriesKey} title={detailWork.title} volumeCount={detailCatalogInfo?.volumeCount} track={trackEvent}/>
            <section className="detail-reviews-section">
              <div className="detail-section-head">
                <div>
                  <span className="section-kicker">REVIEWS</span>
                  <h2>この作品の感想</h2>
                </div>
                <div className="detail-review-tools">
                  <select value={detailReviewSort} onChange={(event) => setDetailReviewSort(event.target.value)} aria-label="感想の並び順">
                    <option value="new">新着順</option>
                    <option value="high">高評価順</option>
                    <option value="low">低評価順</option>
                    <option value="no-spoiler">ネタバレなし</option>
                  </select>
                  <button onClick={() => openReview(detailWork)}><PenLine size={16} /> 感想を書く</button>
                </div>
              </div>

              {sortedDetailReviews.length ? (
                <div className="detail-review-list">
                  {sortedDetailReviews.map((review) => (
                    <article className="detail-review-item" key={review.id}>
                      <div className="detail-review-top">
                        <div className="review-user">
                          <span>Y</span>
                          <div>
                            <strong>ヨミピク読者</strong>
                            <small>{new Date(review.created_at).toLocaleDateString('ja-JP')}</small>
                          </div>
                        </div>
                        <div className="review-score">
                          <Stars score={review.rating} />
                          {review.mood && <span>{review.mood}</span>}
                        </div>
                      </div>
                      <ReviewBody body={review.body} />
                      {review.is_mine && (
                        <div className="own-review-actions">
                          <span>自分の感想</span>
                          <button onClick={() => deleteReview(review)} disabled={deletingReviewId === review.id}>
                            {deletingReviewId === review.id ? <LoaderCircle size={14} className="spin" /> : <Trash2 size={14} />}
                            {deletingReviewId === review.id ? '削除中' : '削除'}
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <div className="detail-empty">
                  <MessageCircle size={28} />
                  <h3>まだ感想がありません</h3>
                  <p>この作品の最初の感想を投稿してみましょう。</p>
                  <button onClick={() => openReview(detailWork)}>感想を書く</button>
                </div>
              )}
            </section>

            <section className="detail-related-section">
              <div className="detail-section-head">
                <div>
                  <span className="section-kicker">NEXT READ</span>
                  <h2>{detailWork.type === 'manga' ? 'この漫画が好きなら、次はこれ。' : 'この小説の次に読むなら。'}</h2>
                  <p>{detailWork.type === 'manga' ? 'ジャンルと巻数の近さから、次に読みやすい作品を選んでいます。' : '人気作品から次の候補を紹介します。'}</p>
                </div>
              </div>
              <div className="detail-related-links">
                {detailRecommendations.map((work) => (
                  <a key={`detail-related-${work.type || detailWork.type}-${work.title}`} href={seriesHref({ type: work.type || detailWork.type, title: work.title })}>
                    <span>{work.genre || work.category || (detailWork.type === 'manga' ? '漫画' : '小説')}</span>
                    <strong>{work.title}</strong>
                    <small>{work.author}{work.volumes ? ` ・ ${work.volumes}` : ''}{work.recommendationReason?' ・ 共通：'+work.recommendationReason:''}</small>
                    <ChevronRight size={16} />
                  </a>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {reviewOpen && selected && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setReviewOpen(false)}>
          <div className="review-modal" role="dialog" aria-modal="true" aria-label="感想を書く">
            <button className="modal-close" onClick={() => setReviewOpen(false)} aria-label="閉じる"><X size={20} /></button>
            <div className="modal-head">
              <Cover work={selected} small />
              <div><small>感想を書く</small><h3>{selected.title}</h3><p>{selected.author}</p></div>
            </div>

            <form onSubmit={submitReview}>
              <label>評価</label>
              <div className="rating-row">
                {[1,2,3,4,5].map((n) => (
                  <button type="button" key={n} onClick={() => setRating(n)} className={n <= rating ? 'on' : ''}>
                    <Star size={25} fill={n <= rating ? 'currentColor' : 'none'} />
                  </button>
                ))}
                <strong>{rating}.0</strong>
              </div>

              <label>どんな作品だった？ <span>任意</span></label>
              <div className="mood-select">
                {moods.map((item) => (
                  <button type="button" key={item} className={mood === item ? 'active' : ''} onClick={() => setMood(item)}>{item}</button>
                ))}
              </div>

              {communityError && <div className="modal-error">{communityError}</div>}

              <label className="spoiler-toggle">
                <input type="checkbox" checked={reviewSpoiler} onChange={(event) => setReviewSpoiler(event.target.checked)} />
                <span><strong>ネタバレを含む</strong><small>ONにすると、他の人には本文を隠して表示します。</small></span>
              </label>

              <label htmlFor="reviewText">ひとこと感想</label>
              <textarea
                id="reviewText"
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="読んだ直後の気持ちを気軽に書いてみよう"
                maxLength={reviewSpoiler ? 220 : 240}
                required
              />
              <div className="form-bottom"><span>{reviewText.length}/{reviewSpoiler ? 220 : 240}</span><button type="submit" disabled={postingReview || !communityAvailable}>{postingReview ? '投稿中…' : communityAvailable ? 'みんなに投稿する' : '共有機能停止中'}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
