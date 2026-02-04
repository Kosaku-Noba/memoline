# memoline

## 概要

**“Knowledge + Canvas + Slides” を1つのWebアプリに統合した、ローカルファースト寄りの最強ノートOS**

## 機能
React Honoでつくること

### Must
- [ ] PJ/フォルダ（path）＋タグ
- [ ] Markdown編集 + 画像貼り付け（D&D/ペースト即アップロード）
- [ ] mermaid / LaTeX ブロック（編集＋プレビュー）
- [ ] 検索：タイトル/内容（あいまい含む） **1秒以内**
- [ ] 履歴：自動スナップショット + 復元
- [ ] ノート共有（閲覧/編集）

### Should
- [ ] draw.io（埋め込み編集＋保存）
- [ ] 検索：タイトル/内容（あいまい含む） **1秒以内**
- [ ] 履歴：自動スナップショット + 復元
- [ ] リアルタイム共同編集（CRDT）

### Could 
- [ ] コメント（範囲指定 + スレッド）
- [ ] 正規表現検索（候補絞り方式）
- [ ] プロパティ（NotionっぽいJSON属性）+ フィルタビュー
- [ ] テンプレート（議事録/設計書/ロードマップ等）
- [ ] メモ→Marp一発（export）

### Won't (今回は見送る)
- [ ] Canva/Figma風のビジュアルキャンバス（Excalidraw相当）
- [ ] AI支援（要約/タグ付け/類似ノート提案）
- [ ] 手書き（ペン）入力
- [ ] 音声メモ → テキスト化 → ノート化


## 画面構成



## データ構造

[ Browser (PWA) ]
   ├─ Editor (Markdown + Canvas)
   ├─ Realtime Client (CRDT)
   ├─ Search UI
   └─ Export (Marp)

[ Backend API ]
   ├─ Auth / ACL
   ├─ Note / Block API
   ├─ Version API
   ├─ Asset API
   └─ Realtime Gateway (WebSocket)

[ Data Layer ]
   ├─ PostgreSQL (JSONB)
   ├─ Search Engine (Meilisearch / Typesense)
   ├─ Object Storage (S3-compatible)
   └─ Backup Storage


### Note（最重要）

* `id`
* `project_id`
* `path`（フォルダ構造）
* `title`
* `tags[]`
* `properties (JSON)`（Notion的）
* `doc (JSON)`（エディタ内部表現）
* `text_plain`（検索用抽出）
* `created_by`, `updated_by`, `updated_at`

### Block

* `note_id`
* `type`：`mermaid | latex | drawio | canvas | html | code | image`
* `content`（テキスト/JSON/XML）
* `text_extract`（検索用）
* `render_cache_ref`（SVG/PNGキャッシュ）

### Version

* `note_id`
* `type`：`auto | manual | release`
* `snapshot`（doc+meta）
* `diff`（任意）
* `created_at`, `created_by`


## APIエンドポイント



## 技術選定

- フレームワーク：Hono + React
- スタイリング：（選択）
- データベース：（選択）

## 備考

（その他、気になる点や挑戦したいこと）
