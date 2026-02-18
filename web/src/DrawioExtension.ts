import { Node, mergeAttributes } from '@tiptap/core'
import { ReactNodeViewRenderer } from '@tiptap/react'
import DrawioView from './DrawioView'

export default Node.create({
  name: 'drawio',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      data: { default: '' },
      svg: { default: '' }
    }
  },

  parseHTML() {
    return [{ tag: 'div[data-type="drawio"]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'drawio' })]
  },

  addNodeView() {
    return ReactNodeViewRenderer(DrawioView)
  }
})
