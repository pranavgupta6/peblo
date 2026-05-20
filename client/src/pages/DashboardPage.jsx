import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import Navbar from '../components/shared/Navbar'
import { notesAPI } from '../api/notes'
import './DashboardPage.css'

export default function DashboardPage() {
  const navigate = useNavigate()
  const [insights, setInsights] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [creatingNote, setCreatingNote] = useState(false)

  useEffect(() => {
    document.title = 'Dashboard — Peblo Notes'

    const loadDashboard = async () => {
      try {
        setLoading(true)
        setError('')
        const res = await notesAPI.getInsights()
        setInsights(res.data.data)
      } catch (err) {
        setError('Failed to load dashboard. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  const weeklyTotal = useMemo(
    () => (insights?.weeklyActivity || []).reduce((sum, item) => sum + (item.count || 0), 0),
    [insights]
  )

  const maxCount = useMemo(
    () => Math.max(0, ...(insights?.weeklyActivity || []).map((item) => item.count || 0)),
    [insights]
  )

  const handleCreateNote = async () => {
    try {
      setCreatingNote(true)
      const res = await notesAPI.create({ title: 'Untitled Note' })
      const note = res.data?.data || res.data
      navigate(`/notes/${note._id || note.id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create note')
    } finally {
      setCreatingNote(false)
    }
  }

  const handleNoteClick = (id) => {
    navigate(`/notes/${id}`)
  }

  const handleTagClick = (tag) => {
    navigate(`/notes?tags=${encodeURIComponent(tag)}`)
  }

  if (loading) {
    return (
      <div className="dashboard-page">
        <Navbar />
        <main className="dashboard-main">
          <div className="center-message">Loading dashboard...</div>
        </main>
      </div>
    )
  }

  if (error) {
    return (
      <div className="dashboard-page">
        <Navbar />
        <main className="dashboard-main">
          <div className="error-message">Failed to load dashboard. Please try again.</div>
        </main>
      </div>
    )
  }

  const weeklyActivity = insights?.weeklyActivity || []
  const recentlyEdited = insights?.recentlyEdited || []
  const topTags = insights?.topTags || []

  return (
    <div className="dashboard-page">
      <Navbar />
      <main className="dashboard-main">
        <section className="stats-grid">
          <article className="stats-card">
            <div className="stats-icon">📝</div>
            <div className="stats-value">{insights?.totalNotes ?? 0}</div>
            <div className="stats-label">Total Notes</div>
          </article>
          <article className="stats-card">
            <div className="stats-icon">🗂️</div>
            <div className="stats-value">{insights?.archivedNotes ?? 0}</div>
            <div className="stats-label">Archived Notes</div>
          </article>
          <article className="stats-card">
            <div className="stats-icon">✨</div>
            <div className="stats-value">{insights?.aiUsageTotal ?? 0}</div>
            <div className="stats-label">AI Insights Used</div>
          </article>
          <article className="stats-card">
            <div className="stats-icon">📅</div>
            <div className="stats-value">{weeklyTotal}</div>
            <div className="stats-label">Notes This Week</div>
          </article>
        </section>

        <section className="section-card" style={{ marginTop: '1.5rem' }}>
          <div className="section-title-row">
            <h2 className="section-title">Weekly Activity</h2>
          </div>
          <div className="chart-wrapper">
            {weeklyActivity.map((item) => {
              const hasData = (item.count || 0) > 0
              const height = maxCount > 0 ? Math.max(4, (item.count / maxCount) * 100) : 4
              return (
                <div className="chart-day" key={item.day}>
                  <div className="chart-count">{hasData ? item.count : '\u00A0'}</div>
                  <div className="chart-bar-track">
                    <div className="chart-bar" style={{ height: `${height}px` }} />
                  </div>
                  <div className="chart-label">{item.day}</div>
                </div>
              )
            })}
          </div>
        </section>

        <section className="two-column-grid">
          <article className="section-card">
            <div className="section-title-row">
              <h2 className="section-title">Recently Edited</h2>
              <button
                type="button"
                className="quick-button"
                onClick={handleCreateNote}
                disabled={creatingNote}
              >
                {creatingNote ? 'Creating...' : 'New Note'}
              </button>
            </div>

            <div className="note-list">
              {recentlyEdited.length === 0 ? (
                <div className="center-message">No notes yet. Create your first note!</div>
              ) : (
                recentlyEdited.map((note) => (
                  <div key={note._id} className="note-row" onClick={() => handleNoteClick(note._id)}>
                    <div className="note-row-top">
                      <div className="note-title">{note.title}</div>
                    </div>
                    <div className="note-meta">
                      {(note.tags || []).map((tag) => (
                        <span key={tag} className="note-pill">{tag}</span>
                      ))}
                      <span className="note-muted">
                        {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true })}
                      </span>
                      <span className="note-muted">{note.wordCount} words</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </article>

          <article className="section-card">
            <div className="section-title-row">
              <h2 className="section-title">Most Used Tags</h2>
            </div>

            <div className="tags-row">
              {topTags.length === 0 ? (
                <div className="center-message">No tags yet.</div>
              ) : (
                topTags.slice(0, 8).map((tagItem) => (
                  <div
                    key={tagItem.tag}
                    className="tag-row"
                    onClick={() => handleTagClick(tagItem.tag)}
                  >
                    <span style={{ fontWeight: 500 }}>#{tagItem.tag}</span>
                    <span className="tag-badge">{tagItem.count}</span>
                  </div>
                ))
              )}
            </div>
          </article>
        </section>

        <section className="quick-actions">
          <button type="button" className="quick-action-button" onClick={handleCreateNote} disabled={creatingNote}>
            📝 New Note
          </button>
          <button type="button" className="quick-action-button" onClick={() => navigate('/notes')}>
            🗂️ View All Notes
          </button>
          <button type="button" className="quick-action-button" onClick={() => navigate('/notes?archived=true')}>
            📦 View Archived
          </button>
        </section>
      </main>
    </div>
  )
}
