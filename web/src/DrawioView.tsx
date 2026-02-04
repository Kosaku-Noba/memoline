import { NodeViewWrapper } from '@tiptap/react'
import { useEffect, useRef, useState } from 'react'

export default function DrawioView({ node, updateAttributes }: any) {
  const [editing, setEditing] = useState(false)
  const [data, setData] = useState(node.attrs.data)
  const iframeRef = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    if (editing && iframeRef.current) {
      const handleMessage = (evt: MessageEvent) => {
        if (evt.data === 'ready') {
          iframeRef.current?.contentWindow?.postMessage(
            JSON.stringify({ action: 'load', xml: data || '' }),
            '*'
          )
        } else if (evt.data.length > 0) {
          try {
            const msg = JSON.parse(evt.data)
            if (msg.event === 'save') {
              setData(msg.xml)
              updateAttributes({ data: msg.xml })
              setEditing(false)
            } else if (msg.event === 'exit') {
              setEditing(false)
            }
          } catch (e) {}
        }
      }

      window.addEventListener('message', handleMessage)
      return () => window.removeEventListener('message', handleMessage)
    }
  }, [editing, data, updateAttributes])

  const renderPreview = () => {
    if (!data) return <div className="text-gray-400 text-center py-8">Click Edit to create diagram</div>
    
    // Simple SVG preview extraction from draw.io XML
    try {
      const parser = new DOMParser()
      const doc = parser.parseFromString(data, 'text/xml')
      const svg = doc.querySelector('svg')
      if (svg) {
        return <div dangerouslySetInnerHTML={{ __html: svg.outerHTML }} />
      }
    } catch (e) {}
    
    return <div className="text-gray-500 text-sm">Diagram saved (click Edit to modify)</div>
  }

  return (
    <NodeViewWrapper className="my-4">
      <div className="border-2 border-dashed border-gray-300 rounded p-4 bg-gray-50">
        {editing ? (
          <div className="relative">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-600">Draw.io Editor</span>
              <button
                onClick={() => setEditing(false)}
                className="text-xs px-2 py-1 bg-gray-300 hover:bg-gray-400 rounded"
              >
                Close
              </button>
            </div>
            <iframe
              ref={iframeRef}
              src="https://embed.diagrams.net/?embed=1&ui=min&spin=1&proto=json&saveAndExit=1"
              className="w-full h-[600px] border rounded"
            />
          </div>
        ) : (
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-gray-500">Draw.io Diagram</span>
              <button
                onClick={() => setEditing(true)}
                className="text-xs px-2 py-1 bg-gray-200 hover:bg-gray-300 rounded"
              >
                Edit
              </button>
            </div>
            <div className="flex justify-center min-h-[100px] items-center">
              {renderPreview()}
            </div>
          </div>
        )}
      </div>
    </NodeViewWrapper>
  )
}
