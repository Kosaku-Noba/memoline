# memoline

## 概要

**何でも書ける、俺的最強のメモ帳**

## 機能
React Honoでつくること

### Must
- [x] Markdown編集 + 画像貼り付け（D&D/ペースト即アップロード）
- [x] mermaid / LaTeX ブロック（編集＋プレビュー）
- [x] 検索：タイトル/内容（あいまい含む）
- [x] 正規表現検索（候補絞り方式）
- [x] タグ付け機能

### Should
- [ ] login機能(keycloackとか使う感じで)
- [ ] リアルタイム共同編集（CRDT）
- [x] draw.io（埋め込み編集＋保存）
- [ ] ノート共有（閲覧/編集）
- [ ] 履歴：自動スナップショット + 復元

### Could 
- [ ] コメント（範囲指定 + スレッド）
- [ ] プロパティ（NotionっぽいJSON属性）+ フィルタビュー

### Won't (今回は見送る)
- [ ] Canva/Figma風のビジュアルキャンバス
- [ ] AI支援（要約/タグ付け/類似ノート提案）
- [ ] テンプレート（議事録/設計書/ロードマップ等）
- [ ] メモ→Marp一発（export）


## 画面構成
左カラムにタイトル、メイン画面にeditorがあればとりあえずは良さそう。

![alt text](image-1.png)

## データ構造

[ Browser (PWA) ]
   ├─ Editor (Markdown)
   ├─ Realtime Client (CRDT)
   └─ Search UI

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
* `doc (JSON)`（エディタ内部表現） RDS内にjsonは嫌いだが…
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
- `GET /api/notes/:id` - ノート詳細取得
- `POST /api/notes` - ノート作成
  - Body: `{ project_id, path, title, tags[], properties{}, doc{}, text_plain, user_id }`
- `PUT /api/notes/:id` - ノート更新
  - Body: `{ title, tags[], properties{}, doc{}, text_plain, user_id }`
- `DELETE /api/notes/:id` - ノート削除

### Versions
- `GET /api/notes/:id/versions` - バージョン履歴取得
- `POST /api/notes/:id/versions` - バージョン作成
  - Body: `{ type: 'auto'|'manual'|'release', snapshot{}, diff{}, user_id }`

### Upload
- `POST /api/upload` - 画像アップロード
  - Body: FormData with `file`
  - Response: `{ url: string }`



## 技術選定

- フレームワーク：Hono + React
- スタイリング：（選択）
- データベース：（選択）
