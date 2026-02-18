const API_BASE = 'http://localhost:3000/api'

export interface Note {
  id: string
  project_id: string
  path: string
  title: string
  tags: string[]
  properties: Record<string, any>
  doc: any
  text_plain: string
  created_at: string
  updated_at: string
}

export const api = {
  async getNotes(params?: { project_id?: string; tag?: string; search?: string; regex?: string }) {
    const query = new URLSearchParams(params as any).toString()
    const res = await fetch(`${API_BASE}/notes?${query}`)
    return res.json() as Promise<Note[]>
  },

  async getNote(id: string) {
    const res = await fetch(`${API_BASE}/notes/${id}`)
    return res.json() as Promise<Note>
  },

  async createNote(data: Partial<Note> & { user_id: string }) {
    const res = await fetch(`${API_BASE}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    return res.json() as Promise<Note>
  },

  async updateNote(id: string, data: Partial<Note> & { user_id: string }) {
    const res = await fetch(`${API_BASE}/notes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    return res.json() as Promise<Note>
  },

  async deleteNote(id: string) {
    await fetch(`${API_BASE}/notes/${id}`, { method: 'DELETE' })
  }
}
