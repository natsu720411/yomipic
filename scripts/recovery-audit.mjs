import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
import { editorialGuides } from '../seo-editorial.js'
import { readingNotes, legacyReadingAliases } from '../seo-reading-notes.js'
import { publicSeoForPath, canonicalPath } from '../seo-pages.js'
const origin='https://yomipic.vercel.app'
// Stable audit scope. Dates can change as pages receive subsequent improvements.
export const recoveryTargets = [
  "",
  "guide/manga/completed",
  "ranking/novel",
  "series/manga/アカメが斬る！",
  "series/manga/ダンジョン飯",
  "series/manga/パーフェクトスキャンダル",
  "series/manga/僕のヒーローアカデミア",
  "series/manga/孤島部長",
  "series/manga/炎炎ノ消防隊",
  "series/manga/薬屋のひとりごと",
  "series/manga/CLAYMORE",
  "series/novel/カフネ",
  "series/novel/変な地図",
  "series/novel/方舟",
  "theme/manga/bakumatsu",
  "theme/manga/comedy",
  "theme/manga/finance",
  "theme/manga/food",
  "theme/manga/historical",
  "theme/manga/isekai",
  "theme/manga/isekai-business",
  "theme/manga/mahjong",
  "theme/manga/music-band",
  "theme/manga/performing-arts",
  "theme/manga/ranked-school",
  "theme/manga/samurai",
  "theme/manga/school-mind",
  "theme/manga/school-romance",
  "theme/manga/swords",
  "theme/manga/university",
  "theme/manga/vampire",
  "theme/manga/zombie",
  "theme/novel/romance",
  "theme/manga/volleyball",
  "theme/manga/music",
  "theme/manga/detective",
  "theme/manga/isekai-more",
  "theme/manga/family",
  "theme/manga/hidden-power",
  "theme/manga/cat",
  "theme/manga/healing",
  "theme/manga/cyberpunk",
  "theme/manga/baseball",
  "theme/manga/yokai",
  "theme/manga/youth",
  "theme/manga/shogi",
  "theme/manga/piano",
  "theme/manga/food-drink",
  "guide/novel/college",
  "theme/manga/martial-arts"
]
export function checkRecoveryHtml(path,html){
 const page=publicSeoForPath('/'+path)
 const canonical=origin+canonicalPath(page)
 const actual=[...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"/gi)]
 if(actual.length!==1||actual[0][1]!==canonical)throw Error('Incorrect canonical '+path)
 if(/name="robots"\s+content="[^"]*noindex/i.test(html)||!/<h1[\s>]/i.test(html))throw Error('Invalid public HTML '+path)
 const target=legacyReadingAliases[path]||path
 const note=readingNotes[target], guide=editorialGuides[target]
 if(note&&!html.includes('data-reading-note="'+target+'"'))throw Error('Missing reading note '+path)
 if(guide&&(!html.includes('data-editorial-guide="'+target+'"')||(guide.selection&&!html.includes(guide.selection))))throw Error('Missing editorial guidance '+path)
 if(!/<meta\s+name="description"\s+content="[^"]+"/i.test(html))throw Error('Missing description '+path)
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(recoveryTargets.length!==50||new Set(recoveryTargets).size!==50)throw Error('Expected 50 distinct recovery pages')
 for(const path of [...recoveryTargets,...Object.keys(legacyReadingAliases)]){
  const html=fs.readFileSync('dist/'+(path?path+'/':'')+'index.html','utf8')
  checkRecoveryHtml(path,html)
 }
 console.log('Recovery: 50 canonical pages + historical alias verified')
}
