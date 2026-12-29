import { readingNote, recoveryRelease } from './seo-reading-notes.js'
import { editorialGuide } from './seo-editorial.js'
import { completedMangaPicks, completedIntentGuides } from './completed-manga-data.js'
import { mangaCatalog, mangaCatalogGroups, mangaDiscoveryThemes } from './manga-catalog-data.js'

export const homeSeo = {
  modified: recoveryRelease,
  title: '漫画おすすめ・漫画診断｜好きな作品・完結漫画から探す｜ヨミピク',
  description: '2,000作品から次に読む漫画を探す。好きな漫画を最大3作品選ぶおすすめ、ジャンル・主人公の特徴・完結状況・巻数の条件検索、3問診断、作品比較、本棚を無料で利用できます。',
}
export const popularSeries = [
  ['manga', 'キングダム', '原泰久'],
  ['manga', '葬送のフリーレン', '山田鐘人'],
  ['manga', 'ONE PIECE', '尾田栄一郎'],
  ['manga', 'メダリスト', 'つるまいかだ'],
  ['manga', 'ブルーロック', '金城宗幸'],
  ['manga', '呪術廻戦', '芥見下々'],
  ['manga', '薫る花は凛と咲く', '三香見サカ'],
  ['manga', 'SPY×FAMILY', '遠藤達哉'],
  ['manga', '薬屋のひとりごと', '日向夏'],
  ['manga', 'ダンダダン', '龍幸伸'],
  ['novel', 'プロジェクト・ヘイル・メアリー', 'アンディ・ウィアー'],
  ['novel', '変な地図', '雨穴'],
  ['novel', 'わたしの幸せな結婚', '顎木あくみ'],
  ['novel', '成瀬は都を駆け抜ける', '宮島未奈'],
  ['novel', '爆弾', '呉勝浩'],
  ['novel', '国宝', '吉田修一'],
  ['novel', 'カフネ', '阿部暁子'],
  ['novel', '方舟', '夕木春央'],
  ['novel', '十角館の殺人', '綾辻行人'],
  ['novel', '三体', '劉慈欣'],
].map(([type,title,author])=>({type,title,author}))
const baseSeriesPages=popularSeries.map(({type,title,author}) => ({
  path: `series/${type}/${title}`,
  title: title==='薬屋のひとりごと'?'薬屋のひとりごと｜漫画版2種類・出版社・感想｜ヨミピク':title==='SPY×FAMILY'?'SPY×FAMILYの作品情報・感想・似ている漫画｜ヨミピク':`${title}の感想・評価｜ヨミピク`,
  description: title==='薬屋のひとりごと'?'薬屋のひとりごとの漫画版2種類を、出版社・作画担当から確認。日向夏原作の作品情報、公式の既刊情報、関連するミステリー漫画、感想を探せます。':title==='SPY×FAMILY'?'SPY×FAMILY（遠藤達哉）の作品情報、家族・コメディ・正体を隠す主人公などの関連テーマ、公式アニメ情報と感想を確認できます。似た漫画を探したい人にも。':`${title}${author ? `（${author}）` : ''}の感想・評価をチェック。巻ごとの反応を作品タイトル単位にまとめ、レビューや「読みたい」数から次に読む作品を探せます。`,
  modified:['薬屋のひとりごと','SPY×FAMILY'].includes(title)?'2026-12-27':undefined,
  type,
  workTitle: title,
  author,
}))

export const seriesPages = [
  ...completedMangaPicks.map((work) => ({
    path: `series/manga/${work.title}`,
    title: `${work.title}｜${work.volumes}・完結・感想・似ている漫画｜ヨミピク`,
    description: `${work.title}（${work.author}）は${work.volumes}の完結漫画。${work.category}。${work.note} 感想・評価や似ている漫画も確認できます。`,
    modified:'2026-12-27',
    type: 'manga',
    workTitle: work.title,
    author: work.author,
    category: work.category,
    volumes: work.volumes,
    note: work.note,
    volumeNote: work.volumeNote || '',
    relatedTitles: completedMangaPicks
      .filter((other) => other.title !== work.title && other.category === work.category)
      .slice(0, 4)
      .map((other) => other.title),
  })),
  ...baseSeriesPages,
].filter((page, index, pages) => pages.findIndex((item) => item.path === page.path) === index).map(page => {
  const note=readingNote(page.path)
  return note ? {...page, title:note.title||page.title, description:note.description||page.description, modified:recoveryRelease} : page
})

const legacyMangaThemeSlugs = new Set(['romance','youth','fantasy','mystery','emotional','isekai','sports','horror'])
const catalogThemePages = [...mangaCatalogGroups, ...mangaDiscoveryThemes]
  .filter((group) => group.slug !== 'archive-unclassified' && !legacyMangaThemeSlugs.has(group.slug))
  .map((group) => ({
    path: `theme/manga/${group.slug}`,
    title: `${group.label.includes("漫画") ? group.label : group.label+"の漫画"}おすすめ・人気作品｜ヨミピク`,
    description: `${group.label.includes("漫画") ? group.label : group.label+"の漫画"}を${group.titles.length}作品から探せます。作品ページ・感想・「読みたい」につなげて、次に読む漫画を選べます。`,
    modified: group.combinedFrom?'2026-12-27':'2026-12-05',
  }))

export const seoPages = [
  {
    path: 'ranking/manga',
    title: '漫画おすすめランキング2026｜TOP30＋注目候補100作品｜ヨミピク',
    description: `2026年のおすすめ漫画TOP30に加え、${mangaCatalog.length}作品のカタログから31〜100位の注目候補も掲載。完結漫画や${mangaCatalogGroups.filter(g=>g.slug!=='archive-unclassified').length}ジャンルから次に読む作品を探せます。`,
    modified: '2026-11-24',
  },
  {
    path: 'ranking/novel',
    title: '小説人気ランキング30選｜おすすめ作品・感想｜ヨミピク',
    description: '小説の人気作品を30位までタイトル単位で紹介。公開ランキング・販売動向を参考にした初期順位へ、ヨミピク内の「読みたい」と感想を反映しています。',
  },
  { path: 'theme/manga/romance', title: '恋愛漫画おすすめ・人気作品｜ヨミピク', description: '胸キュンから大人の恋まで、定番の恋愛漫画を中心に紹介。感想や「読みたい」数も見ながら次に読む作品を探せます。' },
  { path: 'theme/manga/youth', title: '青春漫画おすすめ・人気作品｜ヨミピク', description: '学校、友情、部活、成長を描く青春漫画の定番作品を紹介。感想や「読みたい」数も確認できます。' },
  { path: 'theme/manga/fantasy', title: 'ファンタジー漫画おすすめ・人気作品｜ヨミピク', description: '冒険や魔法、異世界など世界観を楽しめるファンタジー漫画の定番作品を紹介します。' },
  { path: 'theme/manga/mystery', title: 'ミステリー漫画おすすめ・人気作品｜ヨミピク', description: '謎解き、事件、サスペンスを楽しめるミステリー漫画の人気・定番作品を紹介します。' },
  { path: 'theme/manga/emotional', title: '泣ける漫画おすすめ・感動作品｜ヨミピク', description: '家族、友情、別れ、成長を描いた心に残る泣ける漫画・感動漫画を探せます。' },
  { path: 'theme/manga/isekai', title: '異世界漫画おすすめ・人気作品｜ヨミピク', description: '転生・召喚・異世界冒険など、人気の異世界漫画・定番作品を中心に紹介します。' },
  { path: 'theme/manga/sports', title: 'スポーツ漫画おすすめ・人気作品｜ヨミピク', description: 'バレー、サッカー、バスケなど、熱いスポーツ漫画の人気・定番作品を紹介します。' },
  { path: 'theme/manga/horror', title: 'ホラー漫画おすすめ・人気作品｜ヨミピク', description: '怪異、都市伝説、心理ホラーなど、怖くて続きが気になるホラー漫画を探せます。' },
  ...catalogThemePages,
  { path: 'theme/novel/romance', title: '恋愛小説おすすめ・人気作品｜ヨミピク', description: '切ない恋から温かな恋愛まで、読み継がれる恋愛小説の人気・定番作品を紹介します。' },
  { path: 'theme/novel/youth', title: '青春小説おすすめ・人気作品｜ヨミピク', description: '学生生活、友情、成長を描いた青春小説の人気・定番作品を紹介します。' },
  { path: 'theme/novel/mystery', title: 'ミステリー小説おすすめ・人気作品｜ヨミピク', description: '本格推理からサスペンスまで、人気のミステリー小説・定番作品を紹介します。' },
  { path: 'theme/novel/fantasy', title: 'ファンタジー小説おすすめ・人気作品｜ヨミピク', description: '壮大な世界観や不思議な物語を楽しめるファンタジー小説の人気・定番作品を紹介します。' },
  { path: 'theme/novel/emotional', title: '泣ける小説おすすめ・感動作品｜ヨミピク', description: '読後に余韻が残る、感動や人とのつながりを描いた泣ける小説を探せます。' },
  { path: 'theme/novel/sf', title: 'SF小説おすすめ・人気作品｜ヨミピク', description: '宇宙、未来、科学をテーマにした国内外の人気SF小説・定番作品を紹介します。' },
  { path: 'theme/novel/horror', title: 'ホラー小説おすすめ・人気作品｜ヨミピク', description: '怪談、心理恐怖、異常な日常を描く人気ホラー小説・定番作品を紹介します。' },
  { path: 'theme/novel/historical', title: '歴史小説おすすめ・人気作品｜ヨミピク', description: '戦国・幕末など歴史の人物や時代を描いた人気の歴史小説・定番作品を紹介します。' },
  { path: 'guide/manga/completed', title: '完結漫画おすすめランキング100選｜全巻数・ジャンル別【2026年】｜ヨミピク', description: '漫画のおすすめを完結作品から探したい人へ。完結漫画100作品を巻数・ジャンルから比較。迷ったら3作品、早見表、大人向け・短め特集にも対応。', modified: '2026-12-02' },
  ...completedIntentGuides.map((guide) => ({
    path: `guide/manga/${guide.slug}`,
    title: guide.seoTitle,
    description: guide.metaDescription,
    modified: '2026-12-02',
  })),
  { path: 'guide/manga/binge', title: '一気読みしたい漫画おすすめ｜ヨミピク', description: '続きが気になって止まりにくい、テンポよく読み進めやすい漫画を中心に紹介します。' },
  { path: 'guide/manga/college', title: '大学生におすすめの漫画｜ヨミピク', description: '進路、人間関係、挑戦や成長など、大学生にも刺さりやすいテーマの漫画を紹介します。' },
  { path: 'guide/manga/short', title: '短く読める漫画おすすめ｜少ない巻数・短編作品｜ヨミピク', description: '少ない巻数や短編で読み切りやすく、初めてでも手に取りやすい漫画を紹介します。' },
  { path: 'guide/novel/bedtime', title: '寝る前に読みたい小説おすすめ｜ヨミピク', description: '寝る前の静かな時間に読みやすい、やさしい余韻や落ち着いた物語の小説を紹介します。' },
  { path: 'guide/novel/binge', title: '一気読みしたい小説おすすめ｜ヨミピク', description: '展開が気になり、ページをめくる手が止まりにくい小説を中心に紹介します。' },
  { path: 'guide/novel/college', title: '大学生におすすめの小説｜ヨミピク', description: '青春、将来、人間関係、自分らしさなど、大学生が共感しやすい小説を紹介します。' },
  { path: 'guide/novel/short', title: '短く読める小説おすすめ｜短編・読みやすい作品｜ヨミピク', description: '短編集や比較的コンパクトな作品を中心に、すきま時間でも楽しみやすい小説を紹介します。' },
  ...seriesPages,
].map(page => {
  const guide=editorialGuide(page.path)
  return guide ? {...page,title:guide.title,description:guide.intro,modified:guide.modified||'2026-12-27'} : readingNote(page.path)&&!page.workTitle ? {...page,modified:recoveryRelease} : page
})

// A series title is one URL segment, even if it contains a slash.
export function canonicalPath(page) {
  if(!page?.path)return '/'
  return page.workTitle ? '/series/'+page.type+'/'+encodeURIComponent(page.workTitle) : '/'+page.path.split('/').map(encodeURIComponent).join('/')
}
const pathMap = new Map(seoPages.map(page => ['/'+page.path,page]))
const normalizedSeriesMap = new Map(seriesPages.map(page=>[page.type+'::'+page.workTitle.normalize('NFKC'),page]))
export function publicSeoForSeries(type,title) {
  return pathMap.get('/series/'+type+'/'+title)||normalizedSeriesMap.get(type+'::'+String(title).normalize('NFKC'))||null
}
export function publicSeoForPath(pathname) {
  const path=pathname.replace(/\/+$/, '') || '/'
  if(path==='/')return homeSeo
  try{const decoded=decodeURIComponent(path);const m=decoded.match(/^\/series\/(manga|novel)\/(.+)$/);return pathMap.get(decoded) || (m?publicSeoForSeries(m[1],m[2]):null)}catch{return null}
}
