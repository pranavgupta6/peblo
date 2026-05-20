import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { notesAPI } from '../api/notes'
import './PublicNotePage.css'

export default function PublicNotePage() {
  const { shareId } = useParams()
  const navigate = useNavigate()

  const [note, setNote] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    const loadSharedNote = async () => {
      try {
        setLoading(true)
        setError(false)
        const res = await notesAPI.getShared(shareId)
        const sharedNote = res.data?.data || null
        setNote(sharedNote)
        if (sharedNote?.title) {
          document.title = `${sharedNote.title} — Peblo Notes`
        }
      } catch (err) {
        setError(true)
      } finally {
        setLoading(false)
      }
    }

    loadSharedNote()
  }, [shareId])

  if (loading) {
    return (
      <div className="public-loading-wrap">
        <div className="public-spinner" />
        <p className="public-loading-text">Loading note...</p>
      </div>
    )
  }

  if (error || !note) {
    return (
      <div className="public-loading-wrap">
        <div className="public-error-emoji">🔒</div>
        <h1 className="public-error-title">Note not available</h1>
        <p className="public-error-subtext">
          This note may have been deleted or its share link was revoked.
        </p>
        <button type="button" className="public-cta" onClick={() => navigate('/login')}>
          Go to Peblo Notes
        </button>
      </div>
    )
  }

  return (
    <div className="public-page">
      <header className="public-header">
        <span className="public-brand">📝 Peblo Notes</span>
        <button type="button" className="public-top-link" onClick={() => navigate('/signup')}>
          Create your own notes →
        </button>
      </header>

      <main className="public-content-wrap">
        <h1 className="public-title">{note.title || 'Untitled Note'}</h1>

        <div className="public-meta-row">
          <span className="public-category">{note.category || 'general'}</span>
          <span className="public-muted">{note.wordCount || 0} words</span>
          <span className="public-muted">
            Last updated {formatDistanceToNow(new Date(note.updatedAt))} ago
          </span>
        </div>

        {(note.tags || []).length > 0 && (
          <div className="public-tags-row">
            {note.tags.map((tag) => (
              <span key={tag} className="public-tag-pill">
                {tag}
              </span>
            ))}
          </div>
        )}

        <hr className="public-divider" />

        {note.content ? (
          <pre className="public-note-content">{note.content}</pre>
        ) : (
          <p className="public-empty-content">This note has no content.</p>
        )}

        {note.aiSummary && (
          <section className="public-ai-section">
            <hr className="public-divider" />
            <h2 className="public-ai-heading">✨ AI Insights</h2>

            <div className="public-summary-card">
              <p className="public-ai-label">📋 Summary</p>
              <p className="public-ai-text">{note.aiSummary}</p>
            </div>

            {(note.aiActionItems || []).length > 0 && (
              <div>
                <p className="public-ai-label">✅ Action Items</p>
                <ul className="public-ai-actions">
                  {note.aiActionItems.map((item, index) => (
                    <li key={`${item}-${index}`} className="public-ai-action-item">
                      <span className="public-ai-check">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="public-footer">
        <p>Made with 📝 Peblo Notes</p>
        <button type="button" className="public-footer-link" onClick={() => navigate('/signup')}>
          Start taking notes for free →
        </button>
      </footer>
    </div>
  )
}
