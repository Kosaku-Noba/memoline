# memoline

## 概要

**俺的最強のメモ帳**

## 機能
React Honoでつくること

### Must
- [x] PJ/フォルダ（path）＋タグ
- [x] Markdown編集 + 画像貼り付け（D&D/ペースト即アップロード）
- [x] mermaid / LaTeX ブロック（編集＋プレビュー）
- [ ] ノート共有（閲覧/編集）

### Should
- [x] draw.io（埋め込み編集＋保存）
- [x] 検索：タイトル/内容（あいまい含む）
- [ ] 履歴：自動スナップショット + 復元
- [ ] リアルタイム共同編集（CRDT）

### 実装済み機能
- ✅ リッチテキストエディタ（TipTap）
- ✅ 画像アップロード（ドラッグ&ドロップ / ペースト）
- ✅ Mermaid図表サポート
- ✅ Draw.io統合
- ✅ シンタックスハイライト（コードブロック）
- ✅ タグ管理
- ✅ 検索機能
- ✅ キーボードショートカット
  - `⌘N` - 新規ノート
  - `⌘K` - 検索
  - `⌘D` - 図表追加
  - `⌘B` - 太字
  - `⌘I` - 斜体
  - `⌘/` - ショートカット一覧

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
左カラムにタイトル、メイン画面にeditorがあればとりあえずは良さそう。


## データ構造

[ Browser (PWA) ]
   ├─ Editor (Markdown)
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
* `doc (JSON)`（エディタ内部表現） RDSないにjsonは嫌いだが…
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

### Notes
- `GET /api/notes` - ノート一覧取得
  - Query: `project_id`, `tag`, `search`
  - Response: `Note[]`
- `GET /api/notes/:id` - ノート詳細取得
  - Response: `Note`
- `POST /api/notes` - ノート作成
  - Body: `{ project_id, path, title, tags[], properties{}, doc{}, text_plain, user_id }`
  - Response: `Note`
- `PUT /api/notes/:id` - ノート更新
  - Body: `{ title, tags[], properties{}, doc{}, text_plain, user_id }`
  - Response: `Note`
- `DELETE /api/notes/:id` - ノート削除
  - Response: `{ success: true }`

### Versions
- `GET /api/notes/:id/versions` - バージョン履歴取得
  - Response: `Version[]`
- `POST /api/notes/:id/versions` - バージョン作成
  - Body: `{ type: 'auto'|'manual'|'release', snapshot{}, diff{}, user_id }`
  - Response: `Version`

### Upload
- `POST /api/upload` - 画像アップロード
  - Body: FormData with `file`
  - Response: `{ url: string }` (Base64 data URL)


## 技術選定

- フレームワーク：Hono + React
- エディタ：TipTap
- データベース：PostgreSQL
- スタイリング：Tailwind CSS
- 図表：Mermaid, Draw.io
- シンタックスハイライト：Lowlight

## 備考

（その他、気になる点や挑戦したいこと）
