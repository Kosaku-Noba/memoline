import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { cors } from "hono/cors";
import sql from './db'

const app = new Hono();

app.use("/api/*", cors());
app.use("*", serveStatic({ root: "../web/dist" }));

// Notes API
app.get('/api/notes', async (c) => {
  const { project_id, tag, search, regex } = c.req.query()
  let notes
  
  if (regex) {
    try {
      notes = await sql`
        SELECT * FROM notes 
        WHERE title ~* ${regex} 
           OR text_plain ~* ${regex}
           OR array_to_string(tags, ' ') ~* ${regex}
        ORDER BY updated_at DESC
      `
    } catch (e) {
      return c.json({ error: 'Invalid regex pattern' }, 400)
    }
  } else if (search) {
    notes = await sql`
      SELECT * FROM notes 
      WHERE title ILIKE ${'%' + search + '%'} 
         OR text_plain ILIKE ${'%' + search + '%'}
         OR array_to_string(tags, ' ') ILIKE ${'%' + search + '%'}
      ORDER BY updated_at DESC
    `
  } else if (tag) {
    notes = await sql`SELECT * FROM notes WHERE ${tag} = ANY(tags) ORDER BY updated_at DESC`
  } else if (project_id) {
    notes = await sql`SELECT * FROM notes WHERE project_id = ${project_id} ORDER BY updated_at DESC`
  } else {
    notes = await sql`SELECT * FROM notes ORDER BY updated_at DESC`
  }
  
  return c.json(notes)
})

app.get('/api/notes/:id', async (c) => {
  const [note] = await sql`SELECT * FROM notes WHERE id = ${c.req.param('id')}`
  if (!note) return c.json({ error: 'Not found' }, 404)
  return c.json(note)
})

app.post('/api/notes', async (c) => {
  const body = await c.req.json()
  const [note] = await sql`
    INSERT INTO notes (project_id, path, title, tags, properties, doc, text_plain, created_by, updated_by)
    VALUES (${body.project_id}, ${body.path}, ${body.title}, ${body.tags || []}, ${body.properties || {}}, ${body.doc}, ${body.text_plain}, ${body.user_id}, ${body.user_id})
    RETURNING *
  `
  return c.json(note, 201)
})

app.put('/api/notes/:id', async (c) => {
  const body = await c.req.json()
  const [note] = await sql`
    UPDATE notes 
    SET title = ${body.title}, tags = ${body.tags}, properties = ${body.properties}, doc = ${body.doc}, text_plain = ${body.text_plain}, updated_by = ${body.user_id}, updated_at = NOW()
    WHERE id = ${c.req.param('id')}
    RETURNING *
  `
  if (!note) return c.json({ error: 'Not found' }, 404)
  return c.json(note)
})

app.delete('/api/notes/:id', async (c) => {
  await sql`DELETE FROM notes WHERE id = ${c.req.param('id')}`
  return c.json({ success: true })
})

// Versions API
app.get('/api/notes/:id/versions', async (c) => {
  const versions = await sql`SELECT * FROM versions WHERE note_id = ${c.req.param('id')} ORDER BY created_at DESC`
  return c.json(versions)
})

app.post('/api/notes/:id/versions', async (c) => {
  const body = await c.req.json()
  const [version] = await sql`
    INSERT INTO versions (note_id, type, snapshot, diff, created_by)
    VALUES (${c.req.param('id')}, ${body.type || 'manual'}, ${body.snapshot}, ${body.diff}, ${body.user_id})
    RETURNING *
  `
  return c.json(version, 201)
})

// Image upload API
app.post('/api/upload', async (c) => {
  const body = await c.req.parseBody()
  const file = body.file as File
  
  if (!file) return c.json({ error: 'No file' }, 400)
  
  const buffer = await file.arrayBuffer()
  const base64 = Buffer.from(buffer).toString('base64')
  const dataUrl = `data:${file.type};base64,${base64}`
  
  return c.json({ url: dataUrl })
})

serve(
  {
    fetch: app.fetch,
    port: 3000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  },
);
