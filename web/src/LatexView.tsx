import { NodeViewWrapper } from '@tiptap/react'
import { useState, useEffect, useRef } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'

export default function LatexView({ node, updateAttributes }: any) {
  const [editing, setEditing] = useState(false)
  const [code, setCode] = useState(node.attrs.code)
  const renderRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (editing && textareaRef.current) {
      textareaRef.current.focus()
    }
  }, [editing])

  useEffect(() => {
    if (!editing && renderRef.current) {
      try {
        katex.render(code, renderRef.current, {
          displayMode: true,
          throwOnError: false
        })
      } catch (e) {
        renderRef.current.textContent = 'LaTeX Error'
      }
    }
  }, [code, editing])

  const handleSave = () => {
    updateAttributes({ code })
    setEditing(false)
  }

  return (
    <NodeViewWrapper className="my-4">
      {editing ? (
        <div className="border rounded p-2 bg-gray-50">
          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full p-2 font-mono text-sm border rounded"
            rows={5}
          />
          <div className="flex gap-2 mt-2">
            <button onClick={handleSave} className="px-3 py-1 bg-blue-500 text-white rounded text-sm">
              Save
            </button>
            <button onClick={() => setEditing(false)} className="px-3 py-1 bg-gray-300 rounded text-sm">
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => setEditing(true)}
          className="border rounded p-4 bg-white cursor-pointer hover:bg-gray-50"
        >
          <div ref={renderRef} className="text-center" />
          <div className="text-xs text-gray-400 mt-2">Click to edit LaTeX</div>
        </div>
      )}
    </NodeViewWrapper>
  )
}
