# ヨミピク SEO・軽量化の運用ノート

- 週次 Search Console 監査の端末別・URL 検査結果をもとに、モバイルの初期表示、トップ、完結ガイド、登録作品への導線を優先した。表示回数が少ないクエリの順位を根拠にページを大量生成しない。
- 静的 HTML と画面遷移後の title/description は同じ公開ページ定義を参照する。サイトマップもその定義を使用し、登録外の作品や任意の検索結果は対象に含めない。
- GA4 のページビューは検索・通報などの任意入力を含むクエリ文字列を除く。検索イベントの語句は登録済みの名称に限定する。外部 API のエラーと結果ゼロは区別する。GA4 管理画面の実データ・拡張計測の設定は別途確認が必要。
- 本番の公開ページは Search Console の URL 検査で再確認し、公開後の 28 日間の検索表示、クリック、CTR、モバイルの指標を同じ期間の比較で評価する。実データから効果を判断するまで成果を断定しない。
- `npm test` は書誌情報・分類の保持、検索オプション、メタデータ、サイトマップ、計測を検証する。`npm run build` は静的 HTML と JS の初期読み込み上限（800 KB、gzip 235 KB）も検証する。
- 楽天の API 設定がない場合は既存の公式検索リンクを維持し、価格・発売予定・アフィリエイト成果を推定表示しない。

## Search Console・GA4の再確認

- 公開前の最新保存済み URL 検査ではサンプル5件が未登録だったため、公開する正規URLと未登録作品・利用案内のHTMLを分離。スラッシュを含む作品名はタイトル全体を1セグメントとして正規化する。既存URLはアクセス可能なままにする。
- 作品別ページを直接開いた場合は通常の文書として表示し、トップから開く場合の詳細表示は維持する。特集は既存の編集選定作品を外部検索より先に表示する。
- 公開ページのリンク到達性、JSON-LD、正規URL、サイトマップ一致をビルドで検査する。既存の週次SEO監査では登録対象のローテーションと非公開対象の noindex をHTTPで確認する。Googleの実際の登録状況は別リポジトリの既存Search Console監査で再確認する。
- GA4は既存の測定IDを維持する。直接読むにはGoogle Analyticsの該当プロパティへの閲覧権限が必要。公式GA4管理画面（https://analytics.google.com/analytics/web/）で該当サイトのデータストリームとリアルタイム、集客、ページとスクリーンを確認する。有料外部サービスは必須ではない。測定IDと数値のプロパティIDは別物。サービスアカウントで自動監査する場合は既存の非公開監査リポジトリを使い、GA4プロパティへの閲覧権限のみを付与する。認証情報を公開コードに入れない。


## 検索意図に合わせた特集の改善
- 既存の非公開週次Search Consoleレポートと公開URL監査を参照して、すでに表示機会のある18特集を優先。公開リポジトリには検索語句・クリック数などの非公開データを保存しない。
- 既存の作品リストから読み方別に3作品を選び、短い編集コメントと関連特集へのリンクを追加。静的HTML・React表示・title/description・lastmodを同じ定義で更新する。販売・投票による順位とは表現しない。
- 特集では選定作品を先に表示し、追加の書籍検索候補はボタンで閲覧できる。一般検索と既存の検索結果・本棚・比較・感想機能は保持する。
- 週次監査の対象に更新特集と公開GA4タグの存在検査を加える。タグの存在はAnalyticsの実データ受信・管理権限を保証しない。管理画面のデータストリームと既存サービスアカウントのプロパティ閲覧権限が確認できたら、非公開監査側に数値プロパティIDを設定する。
- 次回の確定データで検索順位・クリック・URL検査を同条件で比較する。登録を意図していない作品や利用案内のnoindexは維持する。

### 2026-12-30 — Search recovery
- Audited previously visible canonical routes; expanded editorial selection guidance for 36 theme and reading-guide pages, and added route-specific reading notes for 14 other pages. The historical half-width-exclamation URL for アカメが斬る！ serves the canonical HTML without adding a sitemap entry.
- Added publisher links where confirmed, transparent selection criteria, and contextual internal links; the browser and pre-rendered HTML use the same data. No fabricated ratings, review counts, volume counts, or new indexable pages.
- Build checks cover all existing canonical pages and the recovery content; the main-branch and weekly free HTTP audits verify the recovery pages, old alias, sitemap and intentional noindex routes. HTTP success does not demonstrate Google indexing. Assess actual search and inspection results separately in private monitoring.
