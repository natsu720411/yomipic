#!/usr/bin/env python3
"""Import selected Japanese manga series from MADB open bibliographic data."""
import io,json,re,unicodedata,urllib.request,zipfile
from pathlib import Path

URL='https://raw.githubusercontent.com/mediaarts-db/dataset/59f8731e2e4ad03fc3fbb7bbf4e19e560342cc95/data/json-ld/metadata_cm-col_cm104_json.zip'
SOURCE='メディア芸術データベースデータセット（独立行政法人国立美術館 国立アートリサーチセンター）（2024-11-26 スナップショット）'
TARGET=2000
p=Path('manga-catalog-data.js')
text=p.read_text(encoding='utf-8')
marker='\n\n// Cross-genre'
groups=json.loads(text[text.index('['):text.index(marker)])
def clean_title(s):
    s=unicodedata.normalize('NFKC',s).strip()
    # Remove library's Latin parallel title and phonetic parentheticals.
    s=re.split(r'\s*[=＝]\s*',s,maxsplit=1)[0].strip()
    s=re.sub(r'\s*:\s*[A-Za-z][A-Za-z0-9 .,!?\u0027&_\-:/]+
def vals(v):
    return v if isinstance(v,list) else ([] if v is None else [v])
def strings(v):
    result=[]
    for a in vals(v):
        if isinstance(a,str): result.append(a)
        elif isinstance(a,dict) and a.get('@language','ja') in ('ja','') and isinstance(a.get('@value'),str): result.append(a['@value'])
    return result
def first(v):
    return next(iter(strings(v)), '')
def num(v):
    for a in vals(v):
        if isinstance(a,dict): a=a.get('@value')
        if isinstance(a,(int,float)): return int(a)
        if isinstance(a,str) and re.fullmatch(r'\s*\d+\s*',a): return int(a)
    return 0
known={t for g in groups for t in g['titles']}
keys={k for t in known for k in extra_keys(t)}
need=TARGET-len(known)
if need<=0: raise SystemExit('Catalog already at target')
print('Existing:',len(known),'Need:',need)
request=urllib.request.Request(URL,headers={'User-Agent':'Yomipic-Catalog-Import/1.0'})
with urllib.request.urlopen(request,timeout=90) as response:
    payload=response.read(30_000_001)
if len(payload)>30_000_000: raise RuntimeError('Unexpected archive size')
rows=[]
from collections import Counter
stats=Counter()
# Skip editions, anthologies, magazines, reference books and collected reprints.
bad=re.compile(r'(?:新装版|完全版|愛蔵版|復刻版|文庫版|廉価版|ワイド版|豪華版|特装版|限定版|電子版|カラー版|合本版|傑作選|作品集|短編集|アンソロジー|大全|セレクション|リミックス|再録|コミックス版|全巻セット|公式ガイド|ファンブック|イラスト集|画集|総集編|コレクション|コミックセット|コンビニ版|全作品|全集|名作集|[０-９\d]+巻$)',re.I)
pub=re.compile(r'集英社|講談社|小学館|秋田書店|白泉社|双葉社|角川|KADOKAWA|芳文社|竹書房|新潮社|少年画報社|スクウェア|一迅社|徳間書店|リイド社|日本文芸社|幻冬舎|フレックスコミックス|マッグガーデン|コアミックス|オーバーラップ',re.I)
with zipfile.ZipFile(io.BytesIO(payload)) as archive:
    for member in sorted(archive.namelist()):
        if member.endswith('/') or not member.lower().endswith(('.json','.jsonld')): continue
        stats['files']+=1
        with archive.open(member) as f:
            doc=json.load(f)
        for node in doc.get('@graph',[]) if isinstance(doc,dict) else doc:
            stats['nodes']+=1
            if not any(str(t).endswith('MangaBookSeries') for t in vals(node.get('@type'))): continue
            stats['series']+=1
            if stats['series']<=2: print('Sample fields:',json.dumps({k:node.get(k) for k in ['@type','identifier','name','label','publisher','schema:publisher','schema:creator','creator','datePublished','numberOfItems','version','inLanguage']},ensure_ascii=False)[:1800])
            title=first(node.get('name')) or first(node.get('label'))
            raw_title=title.strip()
            title=clean_title(raw_title)
            if not title or len(title)>120 or len(title)<2 or '\n' in title or bad.search(raw_title): continue
            if re.search(r'(?:\bvol\.?\s*\d+|第\s*\d+\s*巻|[（(]\s*\d+\s*[)）])$',title,re.I): continue
            if not re.search(r'[ぁ-んァ-ヶ一-龯]',title): continue
            versions=' '.join(strings(node.get('version')))
            if bad.search(versions): continue
            ident=first(node.get('identifier')) or str(node.get('@id','')).rsplit('/',1)[-1]
            if not re.fullmatch(r'C\d+',ident): continue
            language=' '.join(strings(node.get('inLanguage')))
            if language and language.lower() not in ('ja','jpn','日本語') and not ('jpn' in language.lower() or '日本語' in language): continue
            publisher=' '.join(strings(node.get('publisher'))+strings(node.get('schema:publisher')))
            if not pub.search(publisher): continue
            stats['publisher']+=1
            author=first(node.get('schema:creator'))
            if not author: author=next((v for v in strings(node.get('creator')) if not v.startswith('http')), '')
            if not author: continue
            stats['author']+=1
            date=first(node.get('datePublished'))
            match=re.search(r'(19[5-9]\d|20[0-2]\d)',date)
            year=int(match.group(0)) if match else 0
            count=num(node.get('numberOfItems'))
            if year and (year<1980 or year>2026): continue
            if not year: continue
            if count<2: continue
            stats['dates_and_count']+=1
            aliases=[t for t in strings(node.get('alternateName')) if not t.startswith('http')]
            if any(extra_keys(t) & keys for t in [raw_title,title,*aliases]): continue
            rows.append((year,count,title,ident,author,publisher,aliases,raw_title))
print('Filters:',dict(stats)); print('Eligible source series:',len(rows))
# Choose recent records first, then longer series. Do not infer genre or completion.
selected=[]
for year,count,title,ident,author,publisher,aliases,raw_title in sorted(rows,key=lambda x:(-x[0],-x[1],x[2],x[3])):
    if len(selected)>=need: break
    candidate_keys={k for t in [raw_title,title,*aliases] for k in extra_keys(t)}
    if candidate_keys & keys: continue
    keys.update(candidate_keys)
    selected.append(dict(title=title,sourceTitle=raw_title,sourceId=ident,sourceUrl='https://mediaarts-db.artmuseums.go.jp/id/'+ident,author=author,publisher=publisher,firstPublicationYear=year or None))
if len(selected)!=need: raise RuntimeError(f'Insufficient eligible series: {len(selected)}/{need}')
group={'slug':'archive-unclassified','label':'書誌登録・ジャンル未分類','query':'書誌登録漫画','emoji':'📚','titles':[r['title'] for r in selected]}
if any(g['slug']==group['slug'] for g in groups): raise RuntimeError('Group exists; refusing to overwrite')
groups.append(group)
out='export const mangaCatalogGroups = '+json.dumps(groups,ensure_ascii=False,indent=2)+text[text.index(marker):]
# Keep source data separate and preserve title structure, as required by MADB attribution.
p.write_text(out,encoding='utf-8')
Path('manga-catalog-madb-source.json').write_text(json.dumps({'source':SOURCE,'sourceUrl':URL,'license':'自由な二次利用可。ヨミピクがタイトル選定・重複除外・整形を実施。','records':selected},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
assert len({t for g in groups for t in g['titles']})==TARGET
print('Imported:',len(selected),'Total:',TARGET)
,'',s).strip()
    s=re.sub(r'\s*\([ァ-ヶー・ ]{1,12}\)\s*','',s).strip()
    return s
def key(s):
    return ''.join(c for c in clean_title(s).casefold() if c.isalnum())
def extra_keys(s):
    out={key(s)}
    if re.search(r'\s+[:：]\s+',s):
        out.add(key(re.split(r'\s+[:：]\s+',s,maxsplit=1)[0]))
    return {k for k in out if k}
def vals(v):
    return v if isinstance(v,list) else ([] if v is None else [v])
def strings(v):
    result=[]
    for a in vals(v):
        if isinstance(a,str): result.append(a)
        elif isinstance(a,dict) and a.get('@language','ja') in ('ja','') and isinstance(a.get('@value'),str): result.append(a['@value'])
    return result
def first(v):
    return next(iter(strings(v)), '')
def num(v):
    for a in vals(v):
        if isinstance(a,dict): a=a.get('@value')
        if isinstance(a,(int,float)): return int(a)
        if isinstance(a,str) and re.fullmatch(r'\s*\d+\s*',a): return int(a)
    return 0
known={t for g in groups for t in g['titles']}
keys={key(t) for t in known}
need=TARGET-len(known)
if need<=0: raise SystemExit('Catalog already at target')
print('Existing:',len(known),'Need:',need)
request=urllib.request.Request(URL,headers={'User-Agent':'Yomipic-Catalog-Import/1.0'})
with urllib.request.urlopen(request,timeout=90) as response:
    payload=response.read(30_000_001)
if len(payload)>30_000_000: raise RuntimeError('Unexpected archive size')
rows=[]
from collections import Counter
stats=Counter()
# Skip editions, anthologies, magazines, reference books and collected reprints.
bad=re.compile(r'(?:新装版|完全版|愛蔵版|復刻版|文庫版|廉価版|ワイド版|豪華版|特装版|限定版|電子版|カラー版|合本版|傑作選|作品集|短編集|アンソロジー|大全集|全巻セット|公式ガイド|ファンブック|イラスト集|画集|総集編|コレクション|コミックセット|コンビニ版|全作品|全集|名作集|[０-９\d]+巻$)',re.I)
pub=re.compile(r'集英社|講談社|小学館|秋田書店|白泉社|双葉社|角川|KADOKAWA|芳文社|竹書房|新潮社|少年画報社|スクウェア|一迅社|徳間書店|リイド社|日本文芸社|幻冬舎|フレックスコミックス|マッグガーデン|コアミックス|オーバーラップ',re.I)
with zipfile.ZipFile(io.BytesIO(payload)) as archive:
    for member in sorted(archive.namelist()):
        if member.endswith('/') or not member.lower().endswith(('.json','.jsonld')): continue
        stats['files']+=1
        with archive.open(member) as f:
            doc=json.load(f)
        for node in doc.get('@graph',[]) if isinstance(doc,dict) else doc:
            stats['nodes']+=1
            if not any(str(t).endswith('MangaBookSeries') for t in vals(node.get('@type'))): continue
            stats['series']+=1
            if stats['series']<=2: print('Sample fields:',json.dumps({k:node.get(k) for k in ['@type','identifier','name','label','publisher','schema:publisher','schema:creator','creator','datePublished','numberOfItems','version','inLanguage']},ensure_ascii=False)[:1800])
            title=first(node.get('name')) or first(node.get('label'))
            title=title.strip()
            if not title or len(title)>120 or len(title)<2 or '\n' in title or bad.search(title): continue
            if re.search(r'(?:\bvol\.?\s*\d+|第\s*\d+\s*巻|[（(]\s*\d+\s*[)）])$',title,re.I): continue
            if not re.search(r'[ぁ-んァ-ヶ一-龯]',title): continue
            versions=' '.join(strings(node.get('version')))
            if bad.search(versions): continue
            ident=first(node.get('identifier')) or str(node.get('@id','')).rsplit('/',1)[-1]
            if not re.fullmatch(r'C\d+',ident): continue
            language=' '.join(strings(node.get('inLanguage')))
            if language and language.lower() not in ('ja','jpn','日本語') and not ('jpn' in language.lower() or '日本語' in language): continue
            publisher=' '.join(strings(node.get('publisher'))+strings(node.get('schema:publisher')))
            if not pub.search(publisher): continue
            stats['publisher']+=1
            author=first(node.get('schema:creator'))
            if not author: author=next((v for v in strings(node.get('creator')) if not v.startswith('http')), '')
            if not author: continue
            stats['author']+=1
            date=first(node.get('datePublished'))
            match=re.search(r'(19[5-9]\d|20[0-2]\d)',date)
            year=int(match.group(0)) if match else 0
            count=num(node.get('numberOfItems'))
            if year and (year<1980 or year>2026): continue
            if count==1: continue
            stats['dates_and_count']+=1
            aliases=[t for t in strings(node.get('alternateName')) if not t.startswith('http')]
            if any(key(t) in keys for t in [title,*aliases]): continue
            rows.append((year,count,title,ident,author,publisher,aliases))
print('Filters:',dict(stats)); print('Eligible source series:',len(rows))
# Choose recent records first, then longer series. Do not infer genre or completion.
selected=[]
for year,count,title,ident,author,publisher,aliases in sorted(rows,key=lambda x:(-x[0],-x[1],x[2],x[3])):
    if len(selected)>=need: break
    candidate_keys={key(t) for t in [title,*aliases] if key(t)}
    if candidate_keys & keys: continue
    keys.update(candidate_keys)
    selected.append(dict(title=title,sourceId=ident,sourceUrl='https://mediaarts-db.artmuseums.go.jp/id/'+ident,author=author,publisher=publisher,firstPublicationYear=year))
if len(selected)!=need: raise RuntimeError(f'Insufficient eligible series: {len(selected)}/{need}')
group={'slug':'archive-unclassified','label':'書誌登録・ジャンル未分類','query':'書誌登録漫画','emoji':'📚','titles':[r['title'] for r in selected]}
if any(g['slug']==group['slug'] for g in groups): raise RuntimeError('Group exists; refusing to overwrite')
groups.append(group)
out='export const mangaCatalogGroups = '+json.dumps(groups,ensure_ascii=False,indent=2)+text[text.index(marker):]
# Keep source data separate and preserve title structure, as required by MADB attribution.
p.write_text(out,encoding='utf-8')
Path('manga-catalog-madb-source.json').write_text(json.dumps({'source':SOURCE,'sourceUrl':URL,'license':'自由な二次利用可。ヨミピクがタイトル選定・重複除外・整形を実施。','records':selected},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
assert len({t for g in groups for t in g['titles']})==TARGET
print('Imported:',len(selected),'Total:',TARGET)
