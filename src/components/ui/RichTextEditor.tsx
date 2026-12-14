import { useEffect } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import { Bold, Italic, Link as LinkIcon, List, ListOrdered } from 'lucide-react'

export function RichTextEditor({ value, onChange, label = 'Content' }: { value: string; onChange: (html: string) => void; label?: string }) {
  const editor = useEditor({
    extensions: [StarterKit, Link.configure({ openOnClick: false })],
    content: value,
    onUpdate: ({ editor: next }) => onChange(next.getHTML()),
    editorProps: { attributes: { class: 'tiptap-editor' } },
  })

  useEffect(() => {
    return () => editor?.destroy()
  }, [editor])

  if (!editor) return null
  return (
    <div>
      <label className="form-label">{label}</label>
      <div className="btn-group mb-2" role="group" aria-label="Formatting">
        <button type="button" className={`btn btn-sm btn-outline-secondary ${editor.isActive('bold') ? 'active' : ''}`} aria-label="Bold" onClick={() => editor.chain().focus().toggleBold().run()}>
          <Bold size={18} />
        </button>
        <button type="button" className={`btn btn-sm btn-outline-secondary ${editor.isActive('italic') ? 'active' : ''}`} aria-label="Italic" onClick={() => editor.chain().focus().toggleItalic().run()}>
          <Italic size={18} />
        </button>
        <button type="button" className={`btn btn-sm btn-outline-secondary ${editor.isActive('bulletList') ? 'active' : ''}`} aria-label="Bullet list" onClick={() => editor.chain().focus().toggleBulletList().run()}>
          <List size={18} />
        </button>
        <button type="button" className={`btn btn-sm btn-outline-secondary ${editor.isActive('orderedList') ? 'active' : ''}`} aria-label="Numbered list" onClick={() => editor.chain().focus().toggleOrderedList().run()}>
          <ListOrdered size={18} />
        </button>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          aria-label="Add link"
          onClick={() => {
            const url = window.prompt('Link URL', 'https://example.com')
            if (url) editor.chain().focus().setLink({ href: url }).run()
          }}
        >
          <LinkIcon size={18} />
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}
