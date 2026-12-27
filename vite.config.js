import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { staticSeoItems } from './seo-static-data.js'
import { completedMangaPicks, completedIntentGuides } from './completed-manga-data.js'
import { mangaCatalog, mangaCatalogGroups, mangaDiscoveryThemes } from './manga-catalog-data.js'

const baseSeriesPages = [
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
].map(([type, title, author]) => ({
  path: `series/${type}/${title}`,
  title: `${title}の感想・評価｜ヨミピク`,
  description: `${title}${author ? `（${author}）` : ''}の感想・評価をチェック。巻ごとの反応を作品タイトル単位にまとめ、レビューや「読みたい」数から次に読む作品を探せます。`,
  type,
  workTitle: title,
  author,
}))

const seriesPages = [
  ...baseSeriesPages,
  ...completedMangaPicks.map((work) => ({
    path: `series/manga/${work.title}`,
    title: `${work.title}｜${work.volumes}・完結・感想・似ている漫画｜ヨミピク`,
    description: `${work.title}（${work.author}）は${work.volumes}の完結漫画。${work.category}。${work.note} 感想・評価や似ている漫画も確認できます。`,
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
].filter((page, index, pages) => pages.findIndex((item) => item.path === page.path) === index)

const legacyMangaThemeSlugs = new Set(['romance','youth','fantasy','mystery','emotional','isekai','sports','horror'])
const catalogThemePages = [...mangaCatalogGroups, ...mangaDiscoveryThemes]
  .filter((group) => group.slug !== 'archive-unclassified' && !legacyMangaThemeSlugs.has(group.slug))
  .map((group) => ({
    path: `theme/manga/${group.slug}`,
    title: `${group.label}おすすめ漫画｜人気・定番作品｜ヨミピク`,
    description: `${group.label}の漫画を${group.titles.length}作品から探せます。作品ページ・感想・「読みたい」につなげて、次に読む漫画を選べます。`,
    modified: group.combinedFrom?'2026-12-27':'2026-12-05',
  }))

const seoPages = [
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
]

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function pageType(page) {
  if (page.path.includes('/novel')) return 'novel'
  if (page.path.includes('/manga')) return 'manga'
  return page.type || 'manga'
}

function relatedLinks(page) {
  const type = pageType(page)
  const links = type === 'novel'
    ? [
        ['/ranking/novel', '小説人気ランキング30選'],
        ['/theme/novel/mystery', 'ミステリー小説'],
        ['/theme/novel/romance', '恋愛小説'],
        ['/guide/novel/college', '大学生におすすめの小説'],
      ]
    : [
        ['/ranking/manga', '漫画人気ランキング100候補'],
        ['/guide/manga/completed', '完結漫画おすすめランキング100選'],
        ['/guide/manga/completed-adult', '大人向け完結漫画'],
        ['/guide/manga/completed-under5', '5巻以内の完結漫画'],
        ['/guide/manga/completed-under20', '20巻以内の完結漫画'],
        ['/theme/manga/romance', '恋愛漫画'],
        ['/theme/manga/fantasy', 'ファンタジー漫画'],
        ['/guide/manga/college', '大学生におすすめの漫画'],
      ]
  const slug=page.path.split('/').at(-1)
  const group=mangaDiscoveryThemes.find(g=>g.slug===slug)
  if (type==='manga' && group?.combinedFrom) for(const key of group.combinedFrom){const source=[...mangaCatalogGroups,...mangaDiscoveryThemes].find(g=>g.slug===key);if(source)links.unshift(['/theme/manga/'+key,source.label])}
  if(type==='manga' && page.workTitle) for(const g of mangaDiscoveryThemes.filter(g=>g.titles.includes(page.workTitle)).slice(0,5))links.unshift(['/theme/manga/'+g.slug,g.label])
  return [...new Map(links.filter(([href])=>href!==`/${page.path}`).map(row=>[row[0],row])).values()]
}

function staticSeoPages() {
  return {
    name: 'yomipic-static-seo-pages',
    apply: 'build',
    closeBundle() {
      const knownTitles = new Set(mangaCatalog.map(work=>work.title))
      const slugs = [...mangaCatalogGroups,...mangaDiscoveryThemes].map(group=>group.slug)
      if(new Set(slugs).size!==slugs.length) throw Error('Duplicate manga theme slug')
      for(const group of mangaDiscoveryThemes) {
        if(group.titles.some(title=>!knownTitles.has(title))) throw Error('Unknown title in theme: '+group.slug)
        if(new Set(group.titles).size!==group.titles.length) throw Error('Duplicate title in theme: '+group.slug)
      }
      const normalizedTitles = new Set()
      for(const title of knownTitles) {
        const key=title.normalize('NFKC').toLowerCase().replace(/[\s!！?？・。、―－\-]/g,'')
        if(normalizedTitles.has(key)) throw Error('Normalized duplicate manga title: '+title)
        normalizedTitles.add(key)
      }
      console.info('[catalog audit] '+knownTitles.size+' distinct titles; '+slugs.length+' groups and themes')
      const dist = path.resolve('dist')
      const indexPath = path.join(dist, 'index.html')
      if (!fs.existsSync(indexPath)) return

      const baseHtml = fs.readFileSync(indexPath, 'utf8')

      const homeLinks = seoPages.filter(page => !page.path.startsWith('series/'))
      const homeFallback = `<main style="max-width:920px;margin:auto;padding:32px 20px;font-family:system-ui,sans-serif"><h1>次に読む漫画を30秒で探す｜ヨミピク</h1><p>${mangaCatalog.length}作品・${slugs.filter(s=>s!=='archive-unclassified').length}種類のジャンルとテーマから漫画を探せます。完結漫画、巻数別の特集、無料の3問診断で次に読む作品を選べます。</p><nav aria-label="漫画・小説の特集"><h2>ジャンル・目的から作品を探す</h2><ul style="line-height:1.8">${homeLinks.map(page=>`<li><a href="/${page.path}">${escapeHtml(page.title.replace(/｜ヨミピク$/,''))}</a></li>`).join('')}</ul></nav><p>検索・診断・本棚機能にはJavaScriptを使用します。</p></main>`
      fs.writeFileSync(indexPath,baseHtml.replace('<div id="root"></div>',`<div id="root">${homeFallback}</div>`))
      const indexedSeries = new Set(seriesPages.map(page=>page.path))
      for (const page of seoPages) {
        const url = `https://yomipic.vercel.app/${page.path.split("/").map(encodeURIComponent).join("/")}`
        const items = staticSeoItems[page.path] || []
        const breadcrumbLabel = page.title.replace(/｜ヨミピク$/, '')
        const jsonLd = [
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: page.title,
            description: page.description,
            url,
            dateModified: page.modified || '2026-10-06',
            isPartOf: {
              '@type': 'WebSite',
              name: 'ヨミピク',
              url: 'https://yomipic.vercel.app/',
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: page.path.startsWith('guide/manga/completed-') || page.volumes
              ? [
                  { '@type': 'ListItem', position: 1, name: 'ヨミピク', item: 'https://yomipic.vercel.app/' },
                  { '@type': 'ListItem', position: 2, name: '完結漫画おすすめランキング100選', item: 'https://yomipic.vercel.app/guide/manga/completed' },
                  { '@type': 'ListItem', position: 3, name: breadcrumbLabel, item: url },
                ]
              : [
                  { '@type': 'ListItem', position: 1, name: 'ヨミピク', item: 'https://yomipic.vercel.app/' },
                  { '@type': 'ListItem', position: 2, name: breadcrumbLabel, item: url },
                ],
          },
        ]

        if (items.length) {
          jsonLd.push({
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: breadcrumbLabel,
            numberOfItems: items.length,
            itemListElement: items.map(([title, author], index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: author ? `${title}（${author}）` : title,
            })),
          })
        }

        let html = baseHtml
          .replace(/<title>.*?<\/title>/s, `<title>${escapeHtml(page.title)}</title>`)
          .replace(/<meta\s+name="description"[\s\S]*?\/>/i, `<meta name="description" content="${escapeHtml(page.description)}" />`)
          .replace(/<meta\s+property="og:title"[^>]*>/i, `<meta property="og:title" content="${escapeHtml(page.title)}" />`)
          .replace(/<meta\s+property="og:description"[\s\S]*?>/i, `<meta property="og:description" content="${escapeHtml(page.description)}" />`)
          .replace(/<meta\s+property="og:url"[^>]*>/i, `<meta property="og:url" content="${url}" />`)
          .replace(/<meta\s+name="twitter:title"[^>]*>/i, `<meta name="twitter:title" content="${escapeHtml(page.title)}" />`)
          .replace(/<meta\s+name="twitter:description"[\s\S]*?>/i, `<meta name="twitter:description" content="${escapeHtml(page.description)}" />`)

        const ogMeta = page.volumes
          ? `${page.volumes}｜${page.category || '完結漫画'}`
          : page.path.startsWith('guide/manga/completed')
            ? '完結漫画｜巻数・ジャンルから選べる'
            : '次に読む一冊が、きっと見つかる。'
        const ogImage = `https://yomipic.vercel.app/api/og?title=${encodeURIComponent(page.workTitle || page.title.replace(/｜ヨミピク$/, ''))}&meta=${encodeURIComponent(ogMeta)}`
        html = html
          .replace(/<meta\s+property="og:image"[^>]*>/i, `<meta property="og:image" content="${ogImage}" />`)
          .replace(/<meta\s+name="twitter:image"[^>]*>/i, `<meta name="twitter:image" content="${ogImage}" />`)

        html = html
          .replace(/<link\s+rel="canonical"[^>]*>/i, `<link rel="canonical" href="${url}" />`)
          .replace(
            '</head>',
            `${jsonLd.map((data) => `    <script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`).join('\n')}\n  </head>`
          )

        const fallbackTitle = breadcrumbLabel
        const listTitle = page.path === 'guide/manga/completed'
          ? '完結漫画おすすめランキング100選'
          : page.path.startsWith('ranking/')
          ? '30位までの掲載作品'
          : page.path.startsWith('series/')
            ? 'この作品とあわせて探す'
            : 'この特集で紹介している作品'
        const itemList = items.length
          ? `<section style="margin-top:36px"><h2 style="font-size:22px;margin:0 0 16px">${escapeHtml(listTitle)}</h2><ol style="margin:0;padding-left:24px;display:grid;gap:10px;line-height:1.7">${items.map(([title, author, note]) => `<li><strong>${indexedSeries.has(`series/${pageType(page)}/${title}`) ? `<a href="/series/${pageType(page)}/${encodeURIComponent(title)}">${escapeHtml(title)}</a>` : escapeHtml(title)}</strong>${author ? ` <span style="color:#756d80">— ${escapeHtml(author)}</span>` : ''}${note ? `<div style="margin-top:3px;color:#756d80;font-size:13px">${escapeHtml(note)}</div>` : ''}</li>`).join('')}</ol></section>`
          : ''
        const related = relatedLinks(page)
          .map(([href, label]) => `<a href="${href}" style="display:inline-block;color:#6d28d9;font-weight:700;margin:0 14px 10px 0">${escapeHtml(label)}</a>`)
          .join('')
        const extraCopy = page.path === 'guide/manga/completed'
          ? '漫画のおすすめを完結作品から探したい人向けに100作品を掲載。全巻数、ジャンル、長さから比較でき、迷ったらまず3作品・人気名作12作品の早見表から選べます。巻数は原則として通常コミックス版を基準にしています。'
          : page.path.startsWith('ranking/')
          ? 'ヨミピクでは巻ごとではなく作品タイトル単位でまとめています。公開されている人気情報を初期の参考にしながら、サイト内の「読みたい」や感想の反応もランキングに加えています。'
          : page.path.startsWith('series/')
            ? page.volumes
              ? `${page.workTitle}は${page.volumes}の完結漫画です。${page.category}。${page.note}${page.volumeNote ? ` 巻数注記：${page.volumeNote}。` : ''} 同ジャンルの完結漫画やランキングから次の候補も探せます。`
              : '作品への感想や評価、「読みたい」の反応をシリーズ単位で確認できます。次に読む候補は、同じ種類のランキングやテーマ特集からも探せます。'
            : '作品名だけでなく、ヨミピク内の感想や「読みたい」の反応も見ながら、今の気分に合う次の一冊を探せます。'

        const completedSupport = page.path === 'guide/manga/completed'
          ? `
            <section style="margin-top:30px;padding:22px;border:1px solid #e9e4ef;border-radius:16px">
              <h2 style="font-size:22px;margin:0 0 10px">迷ったらまずこの3作品</h2>
              <p style="margin:0;color:#625b6c;line-height:1.8"><strong>鋼の錬金術師（全27巻）</strong>は王道ファンタジー、<strong>進撃の巨人（全34巻）</strong>は壮大な謎と伏線、<strong>DEATH NOTE（全12巻）</strong>は短めの頭脳戦を楽しみたい人におすすめです。</p>
            </section>
            <section style="margin-top:26px;padding-top:20px;border-top:1px solid #e9e4ef">
              <h2 style="font-size:22px;margin:0 0 10px">完結漫画100選の選び方</h2>
              <p style="margin:0;color:#625b6c;line-height:1.8">完結状況、通常コミックス版の巻数、ジャンルの幅、短く読む・一気読み・長編に浸るといった読み方の違いを見ながら、次の作品を選びやすい構成にしています。</p>
              <p style="margin:12px 0 0;line-height:1.8"><a href="/guide/manga/completed-under5">5巻以内の完結漫画</a> ・ <a href="/guide/manga/completed-under20">20巻以内の完結漫画</a> ・ <a href="/guide/manga/completed-adult">大人向け完結漫画</a></p>
            </section>
            <section style="margin-top:36px;padding-top:24px;border-top:1px solid #e9e4ef">
              <h2 style="font-size:22px;margin:0 0 12px">目的別に完結漫画を探す</h2>
              <h3 style="font-size:16px;margin:18px 0 6px">一気読みしたい完結漫画</h3>
              <p style="margin:0;color:#625b6c;line-height:1.8">DEATH NOTE、約束のネバーランド、僕だけがいない街、サマータイムレンダ、彼方のアストラなど、続きが気になる作品から探せます。</p>
              <h3 style="font-size:16px;margin:18px 0 6px">比較的短く読み切りやすい完結漫画</h3>
              <p style="margin:0;color:#625b6c;line-height:1.8">彼方のアストラ、聲の形、チ。―地球の運動について―、僕だけがいない街など、長編を避けたいときの候補を紹介しています。</p>
              <h3 style="font-size:16px;margin:18px 0 6px">恋愛・青春を楽しめる完結漫画</h3>
              <p style="margin:0;color:#625b6c;line-height:1.8">君に届け、ちはやふる、かぐや様は告らせたい、のだめカンタービレ、フルーツバスケットなどから探せます。</p>
            </section>
            <section style="margin-top:32px;padding-top:24px;border-top:1px solid #e9e4ef">
              <h2 style="font-size:22px;margin:0 0 12px">完結漫画選びのよくある疑問</h2>
              <h3 style="font-size:16px;margin:18px 0 6px">完結漫画でまず読むなら？</h3>
              <p style="margin:0;color:#625b6c;line-height:1.8">王道から選ぶなら、鋼の錬金術師、進撃の巨人、SLAM DUNK、ハイキュー!!などの定番作が候補です。</p>
              <h3 style="font-size:16px;margin:18px 0 6px">一気読みしやすい完結漫画は？</h3>
              <p style="margin:0;color:#625b6c;line-height:1.8">謎や続きが気になる作品なら、DEATH NOTE、約束のネバーランド、僕だけがいない街、サマータイムレンダなどが候補です。</p>
            </section>`
          : ''

        const seriesThemes = page.workTitle && page.type === 'manga'
          ? [...mangaCatalogGroups, ...mangaDiscoveryThemes].filter(group => group.titles.includes(page.workTitle))
          : []
        const seriesThemeLinks = seriesThemes.length ? `
          <section style="margin-top:24px;padding:18px;border:1px solid #e9e4ef;border-radius:16px">
            <h2 style="font-size:20px;margin:0 0 10px">この漫画に関連する特集</h2>
            <p style="line-height:1.9">${seriesThemes.map(group => `<a href="/theme/manga/${group.slug}" style="margin-right:12px">${escapeHtml(group.label)}</a>`).join('')}</p>
          </section>` : ''
        const seriesSupport = page.volumes
          ? `
            <section style="margin-top:30px;padding:22px;border:1px solid #e9e4ef;border-radius:16px">
              <h2 style="font-size:22px;margin:0 0 10px">${escapeHtml(page.workTitle)}はどんな漫画？</h2>
              <p style="margin:0;color:#625b6c;line-height:1.8"><strong>${escapeHtml(page.volumes)}</strong> ・ ${escapeHtml(page.category || '漫画')}。 ${escapeHtml(page.note || '')}</p>
              ${page.volumeNote ? `<p style="margin:8px 0 0;color:#80778a;font-size:13px">※ ${escapeHtml(page.volumeNote)}</p>` : ''}
              <p style="margin:14px 0 0"><a href="/guide/manga/completed">完結漫画100選を見る</a></p>
              ${page.relatedTitles?.length ? `<h3 style="font-size:16px;margin:20px 0 8px">似ている完結漫画</h3><p style="margin:0;line-height:1.9">${page.relatedTitles.map((title) => `<a href="/series/manga/${encodeURIComponent(title)}" style="margin-right:12px">${escapeHtml(title)}</a>`).join('')}</p>` : ''}
            </section>`
          : ''

        const fallback = `
          <main style="max-width:920px;margin:0 auto;padding:56px 24px 80px;font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#211b2a">
            <p style="margin:0 0 10px;color:#7c3aed;font-weight:800;font-size:13px">ヨミピク</p>
            <h1 style="margin:0 0 18px;font-size:clamp(32px,6vw,54px);line-height:1.2">${escapeHtml(fallbackTitle)}</h1>
            <p style="margin:0;max-width:800px;color:#625b6c;line-height:1.9;font-size:15px">${escapeHtml(page.description)}</p>
            <p style="margin:14px 0 0;max-width:800px;color:#625b6c;line-height:1.9;font-size:15px">${escapeHtml(extraCopy)}</p>
            ${itemList}
            ${completedSupport}
            ${seriesSupport}
            ${seriesThemeLinks}
            <nav aria-label="関連ページ" style="margin-top:38px;padding-top:22px;border-top:1px solid #e9e4ef">
              <strong style="display:block;margin-bottom:12px">関連ページ</strong>
              ${related}
              <a href="/" style="display:inline-block;color:#6d28d9;font-weight:700;margin:0 14px 10px 0">ヨミピクトップ</a>
            </nav>
          </main>`
        html = html.replace('<div id="root"></div>', `<div id="root">${fallback}</div>`)

        const outputDir = path.join(dist, page.path)
        fs.mkdirSync(outputDir, { recursive: true })
        fs.writeFileSync(path.join(outputDir, 'index.html'), html)
      }
      // Build-time checks: all generated landing pages must have unique canonical URLs and a usable HTML fallback.
      const auditPaths = ['', ...seoPages.map(page=>page.path)]
      const auditIssues = []
      const canonicalUrls = new Set()
      for(const pathname of new Set(auditPaths)){
        const file = path.join(dist,pathname,'index.html')
        if(!fs.existsSync(file)){auditIssues.push('Missing page: '+pathname);continue}
        const html=fs.readFileSync(file,'utf8')
        if(!/<title>[^<]+<\/title>/.test(html))auditIssues.push('Missing title: '+pathname)
        if(!/<meta\s+name="description"/i.test(html))auditIssues.push('Missing description: '+pathname)
        const canonicalTags = [...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"[^>]*>/gi)]
        const expectedCanonical = 'https://yomipic.vercel.app/' + pathname.split('/').map(encodeURIComponent).join('/')
        if(canonicalTags.length !== 1 || canonicalTags[0]?.[1] !== expectedCanonical) auditIssues.push('Incorrect canonical: '+pathname)
        else if(canonicalUrls.has(canonicalTags[0][1])) auditIssues.push('Duplicate canonical: '+pathname)
        else canonicalUrls.add(canonicalTags[0][1])
        if(!/<h1[\s>]/i.test(html))auditIssues.push('Missing heading: '+pathname)
        if(html.includes('<div id="root"></div>'))auditIssues.push('Empty HTML fallback: '+pathname)
      }
      if(new Set(auditPaths).size!==auditPaths.length)auditIssues.push('Duplicate SEO page paths')
      console.info('[SEO audit] '+auditPaths.length+' pages; '+auditIssues.length+' issues')
      if(auditIssues.length)throw Error(auditIssues.join('; '))

    },
  }
}

export default defineConfig({
  plugins: [react(), staticSeoPages()],
})
