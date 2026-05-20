import { useEffect, useRef, useState } from 'react'
import { formatDistanceToNow } from 'date-fns'
import './NoteCard.css'

export default function NoteCard({ note, onDelete, onArchive, onClick }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }

    document.addEventListener('click', handleOutsideClick)
    return () => document.removeEventListener('click', handleOutsideClick)
  }, [])

  const preview = note.content ? `${note.content.slice(0, 120)}${note.content.length > 120 ? '...' : ''}` : ''
  const title = note.title || 'Untitled Note'

  return (
    <article className="note-card" onClick={() => onClick(note._id)}>
      <div className="note-card-menu" ref={menuRef}>
        <button
          type="button"
          className="note-card-menu-button"
          onClick={(event) => {
            event.stopPropagation()
            setMenuOpen((open) => !open)
          }}
        >
          ⋯
        </button>
        {menuOpen && (
          <div className="note-card-dropdown" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="note-card-dropdown-item"
              onClick={() => {
                setMenuOpen(false)
                onArchive(note._id)
              }}
            >
              {note.isArchived ? '📤 Unarchive' : '📦 Archive'}
            </button>
            <button
              type="button"
              className="note-card-dropdown-item danger"
              onClick={() => {
                setMenuOpen(false)
                onDelete(note._id)
              }}
            >
              🗑️ Delete
            </button>
          </div>
        )}
      </div>

      <h3 className="note-card-title">{title}</h3>
      <p className="note-card-preview">{preview}</p>

      <div className="note-card-tags">
        {(note.tags || []).map((tag) => (
          <span key={tag} className="note-card-tag">
            {tag}
          </span>
        ))}
      </div>

      <div className="note-card-footer">
        <span className="note-card-meta">
          {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: false })} ago
        </span>
        <span className="note-card-meta">{note.wordCount} words</span>
      </div>
    </article>
  )
}
