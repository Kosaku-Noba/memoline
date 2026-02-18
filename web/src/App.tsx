import { useState, useEffect } from 'react'
import { api, type Note } from './api'
import Editor from './Editor'

export default function App() {
  const [notes, setNotes] = useState<Note[]>([])
  const [currentNote, setCurrentNote] = useState<Note | null>(null)
  const [search, setSearch] = useState('')
  const [useRegex, setUseRegex] = useState(false)

  useEffect(() => {
    loadNotes()
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + N: New note
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault()
        handleCreate()
      }
      // Cmd/Ctrl + S: Save (already auto-saves, but show feedback)
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault()
        console.log('Auto-saved')
      }
      // Cmd/Ctrl + K: Focus search
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        document.querySelector<HTMLInputElement>('input[placeholder="Search..."]')?.focus()
      }
      // Cmd/Ctrl + /: Show shortcuts
      if ((e.metaKey || e.ctrlKey) && e.key === '/') {
        e.preventDefault()
        alert('Shortcuts:\n⌘N - New note\n⌘K - Search\n⌘S - Save\n⌘B - Bold\n⌘I - Italic\n⌘D - Add diagram')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [notes])

  const loadNotes = async () => {
    const data = await api.getNotes()
    setNotes(data)
  }

  const handleSearch = async (q: string) => {
    setSearch(q)
    if (useRegex) {
      const data = await api.getNotes({ regex: q })
      setNotes(data)
    } else {
      const data = await api.getNotes({ search: q })
      setNotes(data)
    }
  }

  const handleCreate = async () => {
    const note = await api.createNote({
      project_id: '00000000-0000-0000-0000-000000000000',
      path: '/',
      title: 'New Note',
      tags: [],
      properties: {},
      doc: {},
      text_plain: '',
      user_id: '00000000-0000-0000-0000-000000000000'
    })
    setNotes([note, ...notes])
    setCurrentNote(note)
  }

  const handleSave = async (content: string) => {
    if (!currentNote) return
    const tempDiv = document.createElement('div')
    tempDiv.innerHTML = content
    const textPlain = tempDiv.textContent || tempDiv.innerText || ''
    const updated = await api.updateNote(currentNote.id, {
      ...currentNote,
      doc: { html: content },
      text_plain: textPlain,
      user_id: '00000000-0000-0000-0000-000000000000'
    })
    setNotes(notes.map(n => n.id === updated.id ? updated : n))
  }

  const handleTitleChange = async (title: string) => {
    if (!currentNote) return
    const updated = { ...currentNote, title }
    setCurrentNote(updated)
    const saved = await api.updateNote(currentNote.id, {
      ...updated,
      user_id: '00000000-0000-0000-0000-000000000000'
    })
    setNotes(notes.map(n => n.id === saved.id ? saved : n))
  }

  const handleDelete = async () => {
    if (!currentNote) return
    if (!confirm(`Delete "${currentNote.title}"?`)) return
    await api.deleteNote(currentNote.id)
    setNotes(notes.filter(n => n.id !== currentNote.id))
    setCurrentNote(null)
  }


  return (
    <div className="flex h-screen">
      <div className="w-64 border-r p-4 flex flex-col">
        <div className="mb-2 text-xs text-gray-500 flex justify-between items-center">
          <span>Press ⌘/ for shortcuts</span>
        </div>
        <div className="mb-2">
          <input
            type="text"
            placeholder={useRegex ? "Regex search..." : "Search... (⌘K)"}
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full px-3 py-2 border rounded"
          />
          <label className="flex items-center gap-2 mt-1 text-xs">
            <input
              type="checkbox"
              checked={useRegex}
              onChange={(e) => setUseRegex(e.target.checked)}
            />
            Regex mode
          </label>
        </div>
        <button
          onClick={handleCreate}
          className="w-full mb-4 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded"
        >
          ➕ New Note (⌘N)
        </button>
        <div className="space-y-2 overflow-y-auto flex-1">
          {notes.map(note => (
            <div
              key={note.id}
              className={`p-2 rounded flex justify-between items-start gap-2 group ${currentNote?.id === note.id ? 'bg-blue-100' : 'hover:bg-gray-100'}`}
            >
              <div 
                onClick={() => setCurrentNote(note)}
                className="flex-1 cursor-pointer"
              >
                <div className="font-medium">{note.title}</div>
                <div className="text-xs text-gray-500">{note.path}</div>
                {note.tags.length > 0 && (
                  <div className="flex gap-1 mt-1 flex-wrap">
                    {note.tags.map(tag => (
                      <span key={tag} className="text-xs px-1 bg-blue-50 text-blue-600 rounded">{tag}</span>
                    ))}
                  </div>
                )}
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  if (confirm(`Delete "${note.title}"?`)) {
                    api.deleteNote(note.id)
                    setNotes(notes.filter(n => n.id !== note.id))
                    if (currentNote?.id === note.id) setCurrentNote(null)
                  }
                }}
                className="text-red-500 hover:text-red-700 text-sm opacity-0 group-hover:opacity-100"
                title="Delete"
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      </div>
      <div className="flex-1 p-4">
        {currentNote ? (
          <div>
            <div className="flex justify-between items-center mb-2">
              <input
                type="text"
                value={currentNote.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="text-2xl font-bold w-full border-b pb-2"
              />
              <button
                onClick={handleDelete}
                className="ml-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded text-xl"
                title="Delete note"
              >
                🗑️
              </button>
            </div>
            <div className="mb-4 flex gap-2 items-center">
              <input
                type="text"
                placeholder="Add tag..."
                className="px-2 py-1 border rounded text-sm"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.currentTarget.value) {
                    const newTag = e.currentTarget.value.trim()
                    if (!currentNote.tags.includes(newTag)) {
                      setCurrentNote({ ...currentNote, tags: [...currentNote.tags, newTag] })
                    }
                    e.currentTarget.value = ''
                  }
                }}
              />
              <div className="flex gap-1 flex-wrap">
                {currentNote.tags.map(tag => (
                  <span key={tag} className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-sm flex items-center gap-1">
                    {tag}
                    <button
                      onClick={() => setCurrentNote({ ...currentNote, tags: currentNote.tags.filter(t => t !== tag) })}
                      className="text-blue-500 hover:text-blue-700"
                    >×</button>
                  </span>
                ))}
              </div>
            </div>
            <Editor
              content={currentNote.doc?.html || ''}
              onChange={handleSave}
            />
          </div>
        ) : (
          <div className="text-gray-400 text-center mt-20">Select or create a note</div>
        )}
      </div>
    </div>
  )
}
