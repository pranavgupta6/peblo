import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import Navbar from '../components/shared/Navbar'
import TagInput from '../components/notes/TagInput'
import AIInsightsPanel from '../components/notes/AIInsightsPanel'
import { notesAPI } from '../api/notes'
import { useAutoSave } from '../hooks/useAutoSave'
import './NoteEditorPage.css'

const CATEGORIES = ['general', 'work', 'personal', 'learning', 'ideas']

export default function NoteEditorPage() {
  const navigate = useNavigate()
  const { id } = useParams()

  const [note, setNote] = useState(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tags, setTags] = useState([])
  const [category, setCategory] = useState('general')
  const [loading, setLoading] = useState(true)
  const [noteLoaded, setNoteLoaded] = useState(false)
  const [aiInsights, setAiInsights] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [shareData, setShareData] = useState(null)
  const [shareLoading, setShareLoading] = useState(false)

  useEffect(() => {
    document.title = `${title || 'Untitled'} — Peblo Notes`
  }, [title])

  const autoSaveData = useMemo(() => ({ title, content, tags, category }), [title, content, tags, category])
  const { saveStatus } = useAutoSave(noteLoaded && note?._id ? note._id : null, autoSaveData, 1000)

  useEffect(() => {
    const loadNote = async () => {
      try {
        setLoading(true)
        const res = await notesAPI.getById(id)
        const fetched = res.data?.data || res.data

        setNote(fetched)
        setTitle(fetched.title || '')
        setContent(fetched.content || '')
        setTags(fetched.tags || [])
        setCategory(fetched.category || 'general')

        if (fetched.aiSummary) {
          setAiInsights({
            summary: fetched.aiSummary,
            action_items: fetched.aiActionItems,
            suggested_title: fetched.aiSuggestedTitle,
            generatedAt: fetched.aiGeneratedAt,
          })
        }

        if (fetched.isPublic && fetched.shareId) {
          setShareData({
            shareId: fetched.shareId,
            shareUrl: `${window.location.origin}/shared/${fetched.shareId}`,
          })
        }

        setNoteLoaded(true)
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load note')
        navigate('/notes')
      } finally {
        setLoading(false)
      }
    }

    loadNote()
  }, [id, navigate])

  const wordCount = useMemo(
    () => content.trim().split(/\s+/).filter(Boolean).length,
    [content]
  )

  const handleGenerateAI = async () => {
    if (!note?._id) return

    try {
      setAiLoading(true)
      const res = await notesAPI.generateInsights(note._id)
      setAiInsights(res.data?.data || null)
      toast.success('AI insights generated!')
    } catch (error) {
      toast.error(error.response?.data?.message || 'AI generation failed')
    } finally {
      setAiLoading(false)
    }
  }

  const handleShare = async () => {
    if (!note?._id) return

    try {
      setShareLoading(true)
      const res = await notesAPI.share(note._id)
      const data = res.data?.data || null
      setShareData(data)
      setNote((prev) => (prev ? { ...prev, isPublic: true, shareId: data?.shareId || prev.shareId } : prev))
    } catch (error) {
      toast.error('Failed to generate share link')
    } finally {
      setShareLoading(false)
    }
  }

  const handleRevokeShare = async () => {
    if (!note?._id) return

    try {
      await notesAPI.revokeShare(note._id)
      setShareData(null)
      setNote((prev) => (prev ? { ...prev, isPublic: false, shareId: null } : prev))
      toast.success('Share link revoked')
    } catch (error) {
      toast.error('Failed to revoke share link')
    }
  }

  const handleArchiveToggle = async () => {
    if (!note?._id) return

    try {
      const res = await notesAPI.toggleArchive(note._id)
      const updated = res.data?.data || null
      setNote((prev) => ({ ...prev, isArchived: updated?.isArchived ?? !prev.isArchived }))
      toast.success(updated?.isArchived ? 'Note archived' : 'Note unarchived')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update note')
    }
  }

  const handleDelete = async () => {
    if (!note?._id) return
    if (!window.confirm('Delete this note?')) return

    try {
      await notesAPI.delete(note._id)
      toast.success('Note deleted')
      navigate('/notes')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete note')
    }
  }

  const shareUrl = `${window.location.origin}/shared/${shareData?.shareId || note?.shareId || ''}`

  if (loading) {
    return (
      <div className="editor-page">
        <Navbar />
        <div className="editor-loading">Loading note...</div>
      </div>
    )
  }

  if (!note) {
    return (
      <div className="editor-page">
        <Navbar />
        <div className="editor-error">Unable to load note.</div>
      </div>
    )
  }

  return (
    <div className="editor-page">
      <Navbar />
      <div className="editor-layout">
        <section className="editor-left">
          <div className="editor-header">
            <div className="editor-save-status" style={{
              color:
                saveStatus === 'saved'
                  ? 'var(--success)'
                  : saveStatus === 'error'
                    ? 'var(--danger)'
                    : 'var(--text-muted)',
            }}>
              {saveStatus === 'saving' ? '💾 Saving...' : ''}
              {saveStatus === 'saved' ? '✓ Saved' : ''}
              {saveStatus === 'error' ? '⚠ Save failed' : ''}
            </div>

            <div className="editor-actions">
              <button type="button" className="editor-action-button" onClick={handleArchiveToggle}>
                {note.isArchived ? '📤 Unarchive' : '📦 Archive'}
              </button>
              <button type="button" className="editor-action-button danger" onClick={handleDelete}>
                🗑️ Delete
              </button>
              <button type="button" className="editor-action-button" onClick={() => navigate('/notes')}>
                ← Notes
              </button>
            </div>
          </div>

          <input
            type="text"
            className="editor-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Note title..."
          />

          <div className="editor-meta">
            <select
              className="editor-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <span className="editor-muted">{wordCount} words</span>
            <span className="editor-muted">
              Updated {formatDistanceToNow(new Date(note.updatedAt))} ago
            </span>
          </div>

          <div className="editor-tags-wrap">
            <div className="editor-tags-label">Tags:</div>
            <TagInput tags={tags} onChange={setTags} />
          </div>

          <textarea
            className="editor-content"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Start writing your note..."
          />
        </section>

        <aside className="editor-right editor-right-panel">
          <AIInsightsPanel
            insights={aiInsights}
            loading={aiLoading}
            hasContent={content.trim().length >= 20}
            onGenerate={handleGenerateAI}
            onUseTitle={(newTitle) => setTitle(newTitle)}
          />

          <section className="share-panel">
            <h3 className="share-title">🔗 Share Note</h3>

            {!note.isPublic && !shareData ? (
              <>
                <p className="share-muted">Generate a public link to share this note.</p>
                <button
                  type="button"
                  className="share-button"
                  onClick={handleShare}
                  disabled={shareLoading}
                >
                  {shareLoading ? 'Generating...' : 'Generate Share Link'}
                </button>
              </>
            ) : (
              <>
                <div className="share-url-box">{shareUrl}</div>
                <button
                  type="button"
                  className="share-copy"
                  onClick={async () => {
                    await navigator.clipboard.writeText(shareUrl)
                    toast.success('Link copied!')
                  }}
                >
                  Copy Link
                </button>
                <button type="button" className="share-revoke" onClick={handleRevokeShare}>
                  Revoke Link
                </button>
              </>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}
