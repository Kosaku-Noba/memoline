import { Node, mergeAttributes } from '@tiptap/core'
import { ReactNodeViewRenderer } from '@tiptap/react'
import LatexView from './LatexView'

export default Node.create({
  name: 'latex',
  group: 'block',
  atom: true,
  addAttributes() {
    return {
      code: { default: 'E = mc^2' }
    }
  },
  parseHTML() {
    return [{ tag: 'div[data-type="latex"]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'latex' })]
  },
  addNodeView() {
    return ReactNodeViewRenderer(LatexView)
  }
})
