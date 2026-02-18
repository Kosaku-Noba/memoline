import { NodeViewWrapper } from '@tiptap/react'
import { useEffect, useRef, useState } from 'react'

export default function DrawioView({ node, updateAttributes }: any) {
  const [editing, setEditing] = useState(false)
  const [data, setData] = useState(node.attrs.data)
  const [svgDataUri, setSvgDataUri] = useState(node.attrs.svg || '')
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const pendingExport = useRef(false)

  useEffect(() => {
    if (!editing) return

    const handleMessage = (evt: MessageEvent) => {
      if (typeof evt.data !== 'string' || !evt.data.length) return
      if (evt.source !== iframeRef.current?.contentWindow) return
      try {
        const msg = JSON.parse(evt.data)
        if (msg.event === 'init') {
          iframeRef.current?.contentWindow?.postMessage(
            JSON.stringify({ action: 'load', xml: data || '', autosave: 0 }),
            '*'
          )
        } else if (msg.event === 'save') {
          setData(msg.xml)
          updateAttributes({ data: msg.xml })
          // Request SVG export after save
          pendingExport.current = true
          iframeRef.current?.contentWindow?.postMessage(
            JSON.stringify({ action: 'export', format: 'xmlsvg' }),
            '*'
          )
        } else if (msg.event === 'export' && pendingExport.current) {
          pendingExport.current = false
          setSvgDataUri(msg.data)
          updateAttributes({ svg: msg.data })
        } else if (msg.event === 'exit') {
          setEditing(false)
        }
      } catch (e) {}
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [editing, data, updateAttributes])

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
              src="https://embed.diagrams.net/?embed=1&ui=kennedy&dark=0&spin=1&proto=json&saveAndExit=1"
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
              {svgDataUri ? (
                <div 
                  dangerouslySetInnerHTML={{ 
                    __html: atob(svgDataUri.split(',')[1]).replace('color-scheme: light dark;', 'color-scheme: light;')
                  }} 
                  className="max-w-full [&>svg]:max-w-full [&>svg]:h-auto"
                />
              ) : (
                <div className="text-gray-400 text-center py-8">Click Edit to create diagram</div>
              )}
            </div>
          </div>
        )}
      </div>
    </NodeViewWrapper>
  )
}
