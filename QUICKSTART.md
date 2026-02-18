# memoline - Quick Start

## 🚀 起動方法

```bash
./dev.sh
```

または手動で：

```bash
# Terminal 1
cd api && pnpm dev

# Terminal 2  
cd web && pnpm dev
```

アクセス: http://localhost:5173

## ✨ 実装済み機能

### Must (完了)
- ✅ Markdown編集
- ✅ 画像貼り付け（D&D/ペースト即アップロード）
- ✅ Mermaidダイアグラム（編集＋プレビュー）
- ✅ LaTeXブロック（編集＋プレビュー）
- ✅ あいまい検索
- ✅ 正規表現検索
- ✅ タグ付け

### キーボードショートカット
- `⌘N` - 新規ノート
- `⌘K` - 検索フォーカス
- `⌘D` - ダイアグラム追加
- `⌘/` - ショートカット一覧

## 📁 プロジェクト構造

```
my-app/
├── api/          # Hono backend
│   ├── src/
│   │   ├── index.ts   # API routes
│   │   └── db.ts      # PostgreSQL connection
│   └── schema.sql     # Database schema
├── web/          # React frontend
│   └── src/
│       ├── App.tsx              # Main app
│       ├── Editor.tsx           # TipTap editor
│       ├── MermaidExtension.ts  # Mermaid support
│       ├── LatexExtension.ts    # LaTeX support
│       └── DrawioExtension.ts   # Draw.io support
└── README.md
```

## 🔧 技術スタック

- **Frontend**: React + TipTap + Tailwind CSS
- **Backend**: Hono + Node.js
- **Database**: PostgreSQL
- **Package Manager**: pnpm

## 📝 次のステップ

1. ログイン機能（Keycloak）
2. リアルタイム共同編集（CRDT）
3. バージョン履歴UI
4. 全文検索エンジン（Meilisearch）
