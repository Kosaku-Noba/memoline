import { NodeViewWrapper } from '@tiptap/react'
import { useEffect, useRef, useState } from 'react'
import mermaid from 'mermaid'

mermaid.initialize({ startOnLoad: false, theme: 'default' })

export default function MermaidView({ node, updateAttributes }: any) {
  const [editing, setEditing] = useState(false)
  const [code, setCode] = useState(node.attrs.code)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!editing && ref.current) {
      ref.current.innerHTML = ''
      const id = 'mermaid-' + Math.random().toString(36).substr(2, 9)
      mermaid.render(id, code).then(({ svg }) => {
        if (ref.current) ref.current.innerHTML = svg
      }).catch((err) => {
        if (ref.current) ref.current.innerHTML = '<div class="text-red-500 p-2">Invalid diagram syntax</div>'
        console.error(err)
      })
    }
  }, [code, editing])

  return (
    <NodeViewWrapper className="my-4">
      <div className="border-2 border-dashed border-gray-300 rounded p-4 bg-gray-50">
        {editing ? (
          <div>
            <div className="text-sm text-gray-600 mb-2">Edit Mermaid Diagram:</div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full h-40 p-2 border rounded font-mono text-sm"
              placeholder="graph TD&#10;  A[Start] --> B[End]"
            />
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => {
                  updateAttributes({ code })
                  setEditing(false)
                }}
                className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded text-sm"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setCode(node.attrs.code)
                  setEditing(false)
                }}
                className="px-3 py-1 bg-gray-300 hover:bg-gray-400 rounded text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-gray-500">Mermaid Diagram</span>
              <button
                onClick={() => setEditing(true)}
                className="text-xs px-2 py-1 bg-gray-200 hover:bg-gray-300 rounded"
              >
                Edit
              </button>
            </div>
            <div ref={ref} className="flex justify-center" />
          </div>
        )}
      </div>
    </NodeViewWrapper>
  )
}
