# Setup Instructions

## 1. Install dependencies
```bash
pnpm install
```

## 2. Setup PostgreSQL
```bash
# Create database
createdb memoline

# Run schema
psql memoline < api/schema.sql
```

## 3. Configure environment
```bash
cd api
cp .env.example .env
# Edit .env with your database URL
```

## 4. Run development servers
```bash
# Terminal 1: API server
cd api
pnpm dev

# Terminal 2: Web dev server
cd web
pnpm dev
```

## 5. Access
- Web: http://localhost:5173
- API: http://localhost:3000

## Current Features (MVP)
- ✅ Create/Read/Update/Delete notes
- ✅ Search notes by content (fuzzy + regex)
- ✅ Rich text editor (Markdown)
- ✅ Tags and properties
- ✅ Image upload (drag & drop / paste)
- ✅ Mermaid diagrams
- ✅ LaTeX blocks
- ✅ Draw.io integration
- ✅ Version history API

## Next Steps
- [ ] Real-time collaboration (CRDT)
- [ ] Login (Keycloak)
- [ ] Better search (Meilisearch)
- [ ] Auto-save versions
