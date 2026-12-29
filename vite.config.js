import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { staticSeoItems } from './seo-static-data.js'
import { readingNote, legacyReadingAliases, recoveryRelease } from './seo-reading-notes.js'
import { editorialGuide, mangaEditions } from './seo-editorial.js'
import { completedMangaPicks, completedIntentGuides } from './completed-manga-data.js'
import { mangaCatalog, mangaCatalogGroups, mangaDiscoveryThemes } from './manga-catalog-data.js'

import { homeSeo, seoPages, seriesPages, canonicalPath, publicSeoForPath } from './seo-pages.js'
import { compactBibliography } from './src/catalog-index.js'

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function readingSection(pagePath) {
  const note=readingNote(pagePath)
  if(!note)return ''
  return `<section data-reading-note="${escapeHtml(pagePath)}" data-recovery-release="${recoveryRelease}" style="margin:24px 0;padding:18px;border:1px solid #e9e4ef;border-radius:16px"><h2>${escapeHtml(note.heading)}</h2><p>${escapeHtml(note.copy)}</p><ul>${note.links.map(([target,label])=>`<li><a href="${canonicalPath(publicSeoForPath('/'+target))}">${escapeHtml(label)}</a></li>`).join('')}</ul>${note.source?`<p><a href="${escapeHtml(note.source[1])}" rel="noopener noreferrer">${escapeHtml(note.source[0])}</a></p>`:''}</section>`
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

function compactCatalogPlugin() {
  const id='virtual:yomipic-bibliography'
  return {
    name:'yomipic-compact-bibliography',
    resolveId(source){if(source===id)return '\0'+id},
    load(source){
      if(source!=='\0'+id)return
      const filename=path.resolve('manga-catalog-madb-source.json')
      this.addWatchFile(filename)
      const data=JSON.parse(fs.readFileSync(filename,'utf8'))
      return 'export default '+JSON.stringify(compactBibliography(data.records,mangaCatalog))
    }
  }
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
        .replace(/<title>.*?<\/title>/s,`<title>${escapeHtml(homeSeo.title)}</title>`)
        .replace(/<meta\s+name="description"[\s\S]*?\/>/i,`<meta name="description" content="${escapeHtml(homeSeo.description)}" />`)
        .replace(/<meta\s+property="og:title"[^>]*>/i,`<meta property="og:title" content="${escapeHtml(homeSeo.title)}" />`)
        .replace(/<meta\s+property="og:description"[\s\S]*?>/i,`<meta property="og:description" content="${escapeHtml(homeSeo.description)}" />`)
        .replace(/<meta\s+name="twitter:title"[^>]*>/i,`<meta name="twitter:title" content="${escapeHtml(homeSeo.title)}" />`)
        .replace(/<meta\s+name="twitter:description"[\s\S]*?>/i,`<meta name="twitter:description" content="${escapeHtml(homeSeo.description)}" />`)

      const homeLinks = seoPages.filter(page => !page.path.startsWith('series/'))
      const homeFallback = `<main style="max-width:920px;margin:auto;padding:32px 20px;font-family:system-ui,sans-serif"><h1>漫画おすすめ・漫画診断｜好きな作品から探す</h1><p>${escapeHtml(homeSeo.description)}</p><section><h2>まずどんな漫画を読みたい？</h2><ul><li><a href="/guide/manga/completed">完結漫画100選・全巻数</a>：短い作品から長編まで比較。</li><li><a href="/guide/manga/binge">一気読み漫画</a>：読み応えと巻数から選ぶ。</li><li><a href="/theme/manga/hidden-power">実力を隠す主人公</a>：主人公の特徴から選ぶ。</li><li><a href="/theme/manga/basketball">バスケ漫画</a>・<a href="/series/manga/SLAM%20DUNK">SLAM DUNK</a>：スポーツ漫画を探す。</li><li><a href="/series/novel/わたしの幸せな結婚">わたしの幸せな結婚</a>：小説の作品情報。</li><li><a href="/series/manga/SPY%C3%97FAMILY">SPY×FAMILY</a>・<a href="/theme/manga/family">家族の漫画</a>：関連テーマから探す。</li></ul></section>${readingSection('')}<nav aria-label="漫画・小説の特集"><h2>ジャンル・目的から作品を探す</h2><ul style="line-height:1.8">${homeLinks.map(page=>`<li><a href="/${page.path}">${escapeHtml(page.title.replace(/｜ヨミピク$/,''))}</a></li>`).join('')}</ul></nav><p>検索・診断・本棚機能にはJavaScriptを使用します。</p></main>`
      fs.writeFileSync(indexPath,baseHtml.replace('<div id="root"></div>',`<div id="root">${homeFallback}</div>`))
      const appShell=baseHtml.replace(/<meta name="robots"[^>]*>/i,'<meta name="robots" content="noindex,follow" />')
        .replace(/<link rel="canonical"[^>]*>/i,'')
        .replace(/<title>.*?<\/title>/s,'<title>作品検索・ご利用案内｜ヨミピク</title>')
        .replace('<div id="root"></div>','<div id="root"><main><h1>ヨミピク</h1><p>作品情報やご利用案内を表示しています。</p><a href="/">トップへ戻る</a></main></div>')
      fs.writeFileSync(path.join(dist,'app-shell.html'),appShell)
      const indexedSeries = new Set(seriesPages.map(page=>page.path))
      for (const page of seoPages) {
        const url = `https://yomipic.vercel.app${canonicalPath(page)}`
        const items = staticSeoItems[page.path] || []
        const completedByTitle=new Map(completedMangaPicks.map(work=>[work.title,work]))
        const bookByTitle=new Map(seriesPages.filter(work=>work.type===pageType(page)).map(work=>[work.workTitle,work]))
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
            `${jsonLd.map((data) => `    <script type="application/ld+json"${data["@type"]==="BreadcrumbList"?' id="yomipic-breadcrumb-jsonld"':data["@type"]==="ItemList"?' id="yomipic-list-jsonld"':' id="yomipic-page-jsonld"'}>${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`).join('\n')}\n  </head>`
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
          ? `<section style="margin-top:36px"><h2 style="font-size:22px;margin:0 0 16px">${escapeHtml(listTitle)}</h2><ol style="margin:0;padding-left:24px;display:grid;gap:10px;line-height:1.7">${items.map(([title, author, note]) => {const known=bookByTitle.get(title);const completed=pageType(page)==='manga'?completedByTitle.get(title):null;author=author||known?.author||'';note=note||(completed?completed.volumes+'・'+completed.category+'。'+completed.note:'');return `<li><strong>${indexedSeries.has(`series/${pageType(page)}/${title}`) ? `<a href="/series/${pageType(page)}/${encodeURIComponent(title)}">${escapeHtml(title)}</a>` : escapeHtml(title)}</strong>${author ? ` <span style="color:#756d80">— ${escapeHtml(author)}</span>` : ''}${note ? `<div style="margin-top:3px;color:#756d80;font-size:13px">${escapeHtml(note)}</div>` : ''}</li>`}).join('')}</ol></section>`
          : ''
        const editorial=editorialGuide(page.path)
        const editorialSection=editorial ? `<section data-editorial-guide="${escapeHtml(page.path)}" style="margin-top:24px;padding:18px;border:1px solid #e9e4ef;border-radius:16px"><h2 style="font-size:22px;margin:0 0 12px">読みたい内容から選ぶ3作品</h2><ul style="line-height:1.7;padding-left:20px">${editorial.picks.map(([title,reason])=>{const book=bookByTitle.get(title);return `<li><strong>${book?`<a href="${canonicalPath(book)}">${escapeHtml(title)}</a>`:escapeHtml(title)}</strong>：${escapeHtml(reason)}</li>`}).join('')}</ul><p>好みに合わせてヨミピクが選んだ候補です。売上順ではありません。</p>${editorial.selection?`<p>${escapeHtml(editorial.selection)}</p>`:''}<h3>関連するテーマ</h3><ul>${editorial.related.map(([path,label])=>`<li><a href="/${escapeHtml(path)}">${escapeHtml(label)}</a></li>`).join('')}</ul></section>` : ''
        const related = relatedLinks(page).filter(([url])=>!editorial?.related.some(([path])=>url==='/'+path))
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
        const verifiedSeriesSupport = page.workTitle==='SPY×FAMILY' ? `<section style="margin-top:24px"><h2>SPY×FAMILYが好きな人の漫画選び</h2><p>ヨミピクではコメディ、家族、実力を隠す主人公などの編集タグを付けています。<a href="/theme/manga/family">家族漫画</a>、<a href="/theme/manga/hidden-power">実力を隠す主人公の漫画</a>から関連作品を探せます。<a href="https://spy-family.net/tvseries/" rel="noopener noreferrer">公式アニメ情報</a>も確認できます。</p></section>` : ''
        const seriesSupport = page.volumes
          ? `
            <section style="margin-top:30px;padding:22px;border:1px solid #e9e4ef;border-radius:16px">
              <h2 style="font-size:22px;margin:0 0 10px">${escapeHtml(page.workTitle)}はどんな漫画？</h2>
              <p style="margin:0;color:#625b6c;line-height:1.8"><strong>${escapeHtml(page.volumes)}</strong> ・ ${escapeHtml(page.category || '漫画')}。 ${escapeHtml(page.note || '')}</p>
              ${completedByTitle.get(page.workTitle)?.sourceUrl?`<p><a href="${escapeHtml(completedByTitle.get(page.workTitle).sourceUrl)}" rel="noopener noreferrer">出版社の巻数・書籍情報</a></p>`:''}
              ${page.volumeNote ? `<p style="margin:8px 0 0;color:#80778a;font-size:13px">※ ${escapeHtml(page.volumeNote)}</p>` : ''}
              <p style="margin:14px 0 0"><a href="/guide/manga/completed">完結漫画100選を見る</a></p>
              ${page.relatedTitles?.length ? `<h3 style="font-size:16px;margin:20px 0 8px">似ている完結漫画</h3><p style="margin:0;line-height:1.9">${page.relatedTitles.map((title) => `<a href="/series/manga/${encodeURIComponent(title)}" style="margin-right:12px">${escapeHtml(title)}</a>`).join('')}</p>` : ''}
            </section>`
          : ''

        const seriesIndex=page.path.startsWith('ranking/') ? `<section><h2>作品別の情報を探す</h2><p>掲載順位とは別に、作品別ページを用意しています。</p><ul>${seriesPages.filter(work=>work.type===pageType(page)&&!work.volumes).map(work=>`<li><a href="${canonicalPath(work)}">${escapeHtml(work.workTitle)}</a>（${escapeHtml(work.author)}）</li>`).join('')}</ul></section>` : ''
        const relatedThemeItems=page.workTitle?seoPages.filter(other=>other.path.startsWith('theme/'+page.type+'/')&&(staticSeoItems[other.path]||[]).some(row=>row[0]===page.workTitle)).slice(0,6):[]
        const novelSupport=page.workTitle&&page.type==='novel' ? `<section><h2>${escapeHtml(page.workTitle)}の作品情報</h2><p>著者：${escapeHtml(page.author)}。小説の作品単位で感想を記録できます。</p>${relatedThemeItems.length?`<h3>関連する小説特集</h3><ul>${relatedThemeItems.map(other=>`<li><a href="${canonicalPath(other)}">${escapeHtml(other.title.replace(/｜ヨミピク$/,''))}</a></li>`).join('')}</ul>`:''}<p>刊行巻数・価格は書店の情報をご確認ください。</p></section>`:''
        const fallback = `
          <main style="max-width:920px;margin:0 auto;padding:56px 24px 80px;font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#211b2a">
            <p style="margin:0 0 10px;color:#7c3aed;font-weight:800;font-size:13px">ヨミピク</p>
            <h1 style="margin:0 0 18px;font-size:clamp(32px,6vw,54px);line-height:1.2">${escapeHtml(fallbackTitle)}</h1>
            <p style="margin:0;max-width:800px;color:#625b6c;line-height:1.9;font-size:15px">${escapeHtml(page.description)}</p>
            ${editorial?'':`<p style="margin:14px 0 0;max-width:800px;color:#625b6c;line-height:1.9;font-size:15px">${escapeHtml(extraCopy)}</p>`}
            ${editorialSection}
            ${readingSection(page.path)}
            ${itemList}
            ${completedSupport}
            ${seriesSupport}
            ${verifiedSeriesSupport}
            ${mangaEditions[page.workTitle] ? `<section><h2>漫画版は2種類</h2><p>原作：日向夏。キャラクター原案：しのとうこ。単行本を探す際は出版社・作画担当を確認してください。</p><ul>${mangaEditions[page.workTitle].map(([name,credit,url])=>`<li><a href="${url}" rel="noopener noreferrer">${escapeHtml(name)}</a> — ${escapeHtml(credit)}</li>`).join('')}</ul><a href="/theme/manga/mystery">ミステリー漫画を探す</a></section>` : ''}
            ${seriesThemeLinks}
            ${seriesIndex}
            ${novelSupport}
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
      // Preserve a historically surfaced spelling without adding a second canonical URL.
      for(const [alias,target] of Object.entries(legacyReadingAliases)){
        const dir=path.join(dist,alias)
        fs.mkdirSync(dir,{recursive:true})
        fs.copyFileSync(path.join(dist,target,'index.html'),path.join(dir,'index.html'))
      }
      // Build-time checks: all generated landing pages must have unique canonical URLs and a usable HTML fallback.
      const auditPaths = ['', ...seoPages.map(page=>page.path)]
      const auditIssues = []
      const canonicalUrls = new Set()
      const graph=new Map()
      const knownPaths=new Set(auditPaths.map(p=>'/'+p))
      for(const pathname of auditPaths){
        const html=fs.readFileSync(path.join(dist,pathname,'index.html'),'utf8')
        const links=new Set()
        for(const match of html.matchAll(/<a\s[^>]*href="(\/[^"#?]*)"/gi)){
          const target=decodeURIComponent(match[1].replace(/\/+$/,'')||'/')
          if(!knownPaths.has(target))auditIssues.push('Broken public link: '+pathname+' -> '+target)
          else links.add(target)
        }
        graph.set('/'+pathname,links)
        for(const match of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)){
          try{JSON.parse(match[1])}catch{auditIssues.push('Invalid JSON-LD: '+pathname)}
        }
      }
      const visited=new Set(),queue=['/']
      while(queue.length){const next=queue.pop();if(visited.has(next))continue;visited.add(next);for(const link of graph.get(next)||[])queue.push(link)}
      for(const page of knownPaths)if(!visited.has(page))auditIssues.push('Unreachable public page: '+page)
      console.info('[SEO link graph] '+visited.size+' reachable pages')

      for(const pathname of new Set(auditPaths)){
        const file = path.join(dist,pathname,'index.html')
        if(!fs.existsSync(file)){auditIssues.push('Missing page: '+pathname);continue}
        const html=fs.readFileSync(file,'utf8')
        if(!/<title>[^<]+<\/title>/.test(html))auditIssues.push('Missing title: '+pathname)
        if(!/<meta\s+name="description"/i.test(html))auditIssues.push('Missing description: '+pathname)
        const canonicalTags = [...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"[^>]*>/gi)]
        const expectedCanonical = 'https://yomipic.vercel.app' + canonicalPath(seoPages.find(page=>page.path===pathname))
        if(canonicalTags.length !== 1 || canonicalTags[0]?.[1] !== expectedCanonical) auditIssues.push('Incorrect canonical: '+pathname)
        else if(canonicalUrls.has(canonicalTags[0][1])) auditIssues.push('Duplicate canonical: '+pathname)
        else canonicalUrls.add(canonicalTags[0][1])
        if(!/<h1[\s>]/i.test(html))auditIssues.push('Missing heading: '+pathname)
        if(html.includes('<div id="root"></div>'))auditIssues.push('Empty HTML fallback: '+pathname)
      }
      if(new Set(auditPaths).size!==auditPaths.length)auditIssues.push('Duplicate SEO page paths')
      console.info('[SEO audit] '+auditPaths.length+' pages; '+auditIssues.length+' issues')
      if(auditIssues.length)throw Error(auditIssues.join('; '))
      // Cache the exact versioned app chunks, including deferred features, so
      // the first successful installation can also start the app offline.
      const assets=fs.readdirSync(path.join(dist,'assets')).filter(name=>/\.(js|css)$/.test(name)).sort().map(name=>'/assets/'+name)
      const version=createHash('sha256').update(assets.join('|')).digest('hex').slice(0,12)
      const swPath=path.join(dist,'sw.js')
      fs.writeFileSync(swPath,fs.readFileSync(swPath,'utf8').replace('yomipic-v6','yomipic-v6-'+version).replace(' /* BUILD_ASSETS */',','+assets.map(name=>JSON.stringify(name)).join(',')))


    },
  }
}

export default defineConfig({
  plugins: [react(), compactCatalogPlugin(), staticSeoPages()],
  build: { manifest:true, rollupOptions: { output: {
    manualChunks(id) {
      if(id.includes('node_modules/react')||id.includes('node_modules/scheduler'))return 'react-vendor'
      if(id.includes('manga-catalog-data.js')||id.includes('completed-manga-data.js')||id.includes('virtual:yomipic-bibliography'))return 'catalog-data'
    }
  } } },
})
