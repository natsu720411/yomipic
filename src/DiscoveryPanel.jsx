import {useState,useMemo,useRef,useEffect} from 'react'
import {matchingWorks,rankBySeeds,tasteOverlap,swipeDirection} from './discovery.js'

function TitlePicker({works, selected, onChange, label}) {
  const [query,setQuery]=useState('')
  const options=useMemo(()=>query.trim()?matchingWorks(works,query,8):works.filter(w=>w.tags?.length).slice(0,8),[works,query])
  return <div className="yp-title-picker">
    <label>{label}<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="作品名・作者名" /></label>
    <div className="yp-chips">{selected.map(title=><button type="button" key={title} onClick={()=>onChange(selected.filter(t=>t!==title))} aria-label={title+'を外す'}>{title} ×</button>)}</div>
    {selected.length<3&&<div className="yp-chips">{options.filter(w=>!selected.includes(w.title)).map(w=><button type="button" key={w.title} onClick={()=>{onChange([...selected,w.title]);setQuery('')}}>{w.title} ＋</button>)}</div>}
    {query&&!options.length&&<small>登録作品が見つかりません。短い作品名でも検索できます。</small>}
    <small>{selected.length}/3作品（1作品から利用できます）</small>
  </div>
}
export default function DiscoveryPanel({works, blocked, completedOnly, included, excluded, tagNames, onOpen, onSave, isSaved, track, compare, renderCover}) {
  const [seeds,setSeeds]=useState(()=>{try{const values=JSON.parse(localStorage.getItem('yomipic-discovery-seeds')||'[]');return Array.isArray(values)?values.filter(v=>typeof v==='string').slice(0,3):[]}catch{return []}})
  const [friend,setFriend]=useState([])
  const [swipe,setSwipe]=useState(false)
  const [decided,setDecided]=useState([])
  const [liked,setLiked]=useState([])
  const start=useRef(null)
  useEffect(()=>{try{localStorage.setItem('yomipic-discovery-seeds',JSON.stringify(seeds))}catch{}},[seeds])
  const ranked=useMemo(()=>rankBySeeds(works,seeds,{blocked,completedOnly,included,excluded}),[works,seeds,blocked,completedOnly,included,excluded])
  const available=useMemo(()=>ranked.length?ranked:seeds.length?[]:works.filter(w=>w.tags?.length&&!blocked.has(w.title)&&!seeds.includes(w.title)&&(!completedOnly||w.completed)&&included.every(t=>w.tags.includes(t))&&!excluded.some(t=>w.tags.includes(t))).slice(0,30),[ranked,works,blocked,seeds,completedOnly,included,excluded])
  const work=available.find(w=>!decided.includes(w.title))
  const result=tasteOverlap(works,seeds,friend)
  const changeSeeds=values=>{setSeeds(values);setDecided([]);track('yomipic_discovery_seed',{seed_count:values.length})}
  const decide=direction=>{if(!work)return;setDecided(prev=>[...prev,work.title]);if(direction==='like'){setLiked(prev=>[...new Set([...prev,work.title])]);if(!isSaved(work))onSave(work)}track('yomipic_discovery_swipe',{choice:direction})}
  return <div className="yp-discovery-panel" id="favorite-discovery">
    <h3>好きな漫画から次の一冊を探す</h3><p>最大3作品の共通タグから提案します。読了・中断作品を除外します。</p>
    <TitlePicker works={works} selected={seeds} onChange={changeSeeds} label="好きな漫画を選ぶ"/>
    {seeds.length>0&&<><h4>あなたへのおすすめ</h4><div className="yp-recommendations">{ranked.map((w,i)=><article key={w.title}><a href={'/series/manga/'+encodeURIComponent(w.title)} onClick={e=>{e.preventDefault();onOpen(w)}}><strong>{i+1}. {w.title}</strong></a><small>共通条件：{w.shared.map(t=>tagNames.get(t)||t).join('・')}</small><button type="button" className="ghost-button" onClick={()=>compare(w)}>比較に追加・解除</button></article>)}</div>{!ranked.length&&<p>共通タグのある未読作品がありません。選択する作品や絞り込み条件を変えてください。</p>}<small>既存の編集タグに基づく候補です。作品全体の類似度や未確認の内容を保証するものではありません。</small></>}
    <details><summary>スワイプで漫画を発見</summary>
      {!swipe?<button className="ghost-button" type="button" onClick={()=>setSwipe(true)}>作品を選び始める</button>:<div className="yp-swipe">
        {work?<><div className="yp-swipe-card" onTouchStart={e=>{const t=e.touches[0];start.current={x:t.clientX,y:t.clientY}}} onTouchEnd={e=>{const t=e.changedTouches[0],direction=swipeDirection(start.current,{x:t.clientX,y:t.clientY});start.current=null;if(direction)decide(direction)}} onTouchCancel={()=>{start.current=null}}>
          {renderCover(work)}<strong>{work.title}</strong><small>{work.category} {work.completed?'・完結確認済み':''}</small><button type="button" className="ghost-button" onClick={()=>onOpen(work)}>詳細を見る</button>
        </div><div className="yp-chips"><button type="button" onClick={()=>decide('skip')}>← 見送る</button><button type="button" onClick={()=>decide('like')}>読みたい →</button></div><small>左にスワイプで見送り、右で本棚に保存。ボタンでも操作できます。</small></>:<p>候補を見終わりました。条件を変更するか、最初から選び直せます。</p>}
        <p>この回に選んだ作品：{liked.length}件</p><button type="button" className="ghost-button" onClick={()=>{setDecided([]);setLiked([])}}>最初から選ぶ</button></div>}
    </details>
    <details><summary>友達と漫画の好みを比較</summary><p>上で選んだ自分の作品と、友達の好きな漫画を比べます。結果は共通タグの割合です。</p><TitlePicker works={works} selected={friend} onChange={setFriend} label="友達の好きな漫画"/>
    {result.percent!==null?<div role="status"><strong>共通タグ率 {result.percent}%</strong><p>{result.shared.length?result.shared.map(t=>tagNames.get(t)||t).join('・'):'共通タグなし'}</p></div>:<small>両方で分類済み作品を選ぶと結果が表示されます。</small>}</details>
  </div>
}
