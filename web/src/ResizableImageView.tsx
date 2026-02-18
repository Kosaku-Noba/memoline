import { NodeViewWrapper } from '@tiptap/react'
import { useState, useRef } from 'react'

export default function ResizableImageView({ node, updateAttributes, selected }: any) {
  const [resizing, setResizing] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)
  const startX = useRef(0)
  const startWidth = useRef(0)

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    setResizing(true)
    startX.current = e.clientX
    startWidth.current = imgRef.current?.width || 0

    const handleMouseMove = (e: MouseEvent) => {
      const diff = e.clientX - startX.current
      const newWidth = Math.max(100, startWidth.current + diff)
      updateAttributes({ width: newWidth })
    }

    const handleMouseUp = () => {
      setResizing(false)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  return (
    <NodeViewWrapper className="inline-block relative group">
      <img
        ref={imgRef}
        src={node.attrs.src}
        alt={node.attrs.alt}
        width={node.attrs.width || undefined}
        className="max-w-full h-auto rounded"
      />
      {selected && (
        <div
          onMouseDown={handleMouseDown}
          className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-8 bg-blue-500 rounded cursor-ew-resize opacity-0 group-hover:opacity-100"
          style={{ cursor: resizing ? 'ew-resize' : 'ew-resize' }}
        />
      )}
    </NodeViewWrapper>
  )
}
