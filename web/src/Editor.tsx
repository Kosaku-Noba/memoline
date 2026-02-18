import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import { common, createLowlight } from 'lowlight'
import { useEffect, useRef } from 'react'
import MermaidExtension from './MermaidExtension'
import DrawioExtension from './DrawioExtension'
import LatexExtension from './LatexExtension'
import ResizableImage from './ResizableImage'

const lowlight = createLowlight(common)

interface EditorProps {
  content: string
  onChange: (content: string) => void
}

export default function Editor({ content, onChange }: EditorProps) {
  const isInitialMount = useRef(true)
  
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3]
        },
        codeBlock: false
      }),
      CodeBlockLowlight.configure({
        lowlight,
        defaultLanguage: 'javascript'
      }),
      ResizableImage.configure({
        inline: true,
        allowBase64: true
      }),
      MermaidExtension,
      DrawioExtension,
      LatexExtension
    ],
    content: content || '<p></p>',
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()
      if (html !== content) {
        onChange(html)
      }
    },
    editorProps: {
      handlePaste: (view, event) => {
        const items = event.clipboardData?.items
        if (!items) return false

        for (const item of items) {
          if (item.type.startsWith('image/')) {
            event.preventDefault()
            const file = item.getAsFile()
            if (file) {
              uploadImage(file)
            }
            return true
          }
        }
        return false
      },
      handleDrop: (view, event, slice, moved) => {
        if (!event.dataTransfer?.files.length) return false
        
        event.preventDefault()
        const file = event.dataTransfer.files[0]
        if (file.type.startsWith('image/')) {
          uploadImage(file)
          return true
        }
        return false
      }
    }
  })

  const uploadImage = async (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    
    const res = await fetch('http://localhost:3000/api/upload', {
      method: 'POST',
      body: formData
    })
    const data = await res.json()
    
    if (editor && data.url) {
      editor.chain().focus().setImage({ src: data.url }).run()
    }
  }

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false
      return
    }
  }, [])

  useEffect(() => {
    if (!editor) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'd') {
        e.preventDefault()
        addMermaid()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [editor])

  const addMermaid = () => {
    editor?.chain().focus().insertContent([
      { type: 'mermaid', attrs: { code: 'graph TD\n  A[Start]-->B[End]' } },
      { type: 'paragraph' }
    ]).run()
  }

  const addDrawio = () => {
    editor?.chain().focus().insertContent([
      { type: 'drawio', attrs: { data: '' } },
      { type: 'paragraph' }
    ]).run()
  }

  const addLatex = () => {
    editor?.chain().focus().insertContent([
      { type: 'latex', attrs: { code: 'E = mc^2' } },
      { type: 'paragraph' }
    ]).run()
  }

  return (
    <div>
      <div className="mb-2 flex gap-2 flex-wrap">
        <button onClick={addMermaid} disabled={!editor} className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded text-sm disabled:opacity-50">
          📊 Diagram (⌘D)
        </button>
        <button onClick={addDrawio} disabled={!editor} className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded text-sm disabled:opacity-50">
          🎨 Draw.io
        </button>
        <button onClick={addLatex} disabled={!editor} className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded text-sm disabled:opacity-50">
          ∑ LaTeX
        </button>
        <button 
          onClick={() => editor?.chain().focus().toggleBold().run()}
          disabled={!editor}
          className={`px-3 py-1 rounded text-sm ${editor?.isActive('bold') ? 'bg-blue-500 text-white' : 'bg-gray-200 hover:bg-gray-300'}`}
        >
          <strong>B</strong>
        </button>
        <button 
          onClick={() => editor?.chain().focus().toggleItalic().run()}
          disabled={!editor}
          className={`px-3 py-1 rounded text-sm ${editor?.isActive('italic') ? 'bg-blue-500 text-white' : 'bg-gray-200 hover:bg-gray-300'}`}
        >
          <em>I</em>
        </button>
        <button 
          onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
          disabled={!editor}
          className={`px-3 py-1 rounded text-sm ${editor?.isActive('heading', { level: 2 }) ? 'bg-blue-500 text-white' : 'bg-gray-200 hover:bg-gray-300'}`}
        >
          H2
        </button>
        <button 
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
          disabled={!editor}
          className={`px-3 py-1 rounded text-sm ${editor?.isActive('bulletList') ? 'bg-blue-500 text-white' : 'bg-gray-200 hover:bg-gray-300'}`}
        >
          • List
        </button>
        <button 
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          disabled={!editor}
          className={`px-3 py-1 rounded text-sm ${editor?.isActive('orderedList') ? 'bg-blue-500 text-white' : 'bg-gray-200 hover:bg-gray-300'}`}
        >
          1. List
        </button>
        <button 
          onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
          disabled={!editor}
          className={`px-3 py-1 rounded text-sm ${editor?.isActive('codeBlock') ? 'bg-blue-500 text-white' : 'bg-gray-200 hover:bg-gray-300'}`}
        >
          &lt;/&gt; Code
        </button>
      </div>
      <div className="border rounded p-4 min-h-[400px] focus-within:border-blue-500">
        <EditorContent editor={editor} className="prose max-w-none" />
      </div>
    </div>
  )
}
