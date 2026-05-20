import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import Navbar from '../components/shared/Navbar'
import NoteCard from '../components/notes/NoteCard'
import { useDebounce } from '../hooks/useDebounce'
import { notesAPI } from '../api/notes'
import './NotesPage.css'

const CATEGORIES = ['general', 'work', 'personal', 'learning', 'ideas']

export default function NotesPage() {
  const navigate = useNavigate()
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchInput, setSearchInput] = useState('')
  const debouncedSearch = useDebounce(searchInput, 300)
  const [selectedTags, setSelectedTags] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [sortBy, setSortBy] = useState('updatedAt')
  const [showArchived, setShowArchived] = useState(false)
  const [allTags, setAllTags] = useState([])
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    document.title = 'My Notes — Peblo Notes'
  }, [])

  const fetchNotes = async () => {
    setLoading(true)
    try {
      const params = {}
      if (debouncedSearch) params.search = debouncedSearch
      if (selectedTags.length > 0) params.tags = selectedTags.join(',')
      if (selectedCategory) params.category = selectedCategory
      if (showArchived) params.archived = 'true'
      if (sortBy) params.sort = sortBy

      const res = await notesAPI.getAll(params)
      const fetchedNotes = res.data?.data || []
      setNotes(fetchedNotes)

      const [activeNotesResponse, archivedNotesResponse] = await Promise.all([
        notesAPI.getAll({ sort: 'updatedAt' }),
        notesAPI.getAll({ archived: 'true', sort: 'updatedAt' }),
      ])

      const allNotesForTags = [
        ...(activeNotesResponse.data?.data || []),
        ...(archivedNotesResponse.data?.data || []),
      ]

      const uniqueTags = [...new Set(allNotesForTags.flatMap((note) => note.tags || []))].sort((a, b) =>
        a.localeCompare(b)
      )
      setAllTags(uniqueTags)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load notes')
      setNotes([])
      setAllTags([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotes()
  }, [debouncedSearch, selectedTags, selectedCategory, sortBy, showArchived])

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this note?')) return

    try {
      await notesAPI.delete(id)
      toast.success('Note deleted')
      fetchNotes()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete note')
    }
  }

  const handleArchive = async (id) => {
    const targetNote = notes.find((note) => note._id === id)
    try {
      await notesAPI.toggleArchive(id)
      toast.success(targetNote?.isArchived ? 'Note unarchived' : 'Note archived')
      fetchNotes()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update note')
    }
  }

  const handleCreateNote = async () => {
    try {
      const res = await notesAPI.create({ title: 'Untitled Note' })
      const created = res.data?.data || res.data
      navigate(`/notes/${created._id || created.id}`)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create note')
    }
  }

  const toggleTag = (tag) => {
    setSelectedTags((current) =>
      current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag]
    )
  }

  const clearFilters = () => {
    setSelectedTags([])
    setSelectedCategory('')
  }

  const emptyMessage = useMemo(() => {
    if (showArchived) return 'No archived notes found.'
    if (debouncedSearch || selectedTags.length > 0) return 'No notes match your search.'
    return 'No notes yet. Create your first note!'
  }, [showArchived, debouncedSearch, selectedTags])

  return (
    <div className="notes-page">
      <Navbar />
      <div className="notes-layout">
        <aside className={`notes-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="search-wrap">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search notes..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              className="search-input"
            />
          </div>

          <div className="sidebar-section-label">Sort By</div>
          <div
            className={`filter-option ${sortBy === 'updatedAt' ? 'active' : ''}`}
            onClick={() => setSortBy('updatedAt')}
          >
            🕐 Latest
          </div>
          <div
            className={`filter-option ${sortBy === 'newest' ? 'active' : ''}`}
            onClick={() => setSortBy('newest')}
          >
            🆕 Newest
          </div>
          <div
            className={`filter-option ${sortBy === 'oldest' ? 'active' : ''}`}
            onClick={() => setSortBy('oldest')}
          >
            📅 Oldest
          </div>

          <div className="toggle-row">
            <span>Show Archived</span>
            <input
              className="notes-sidebar-checkbox"
              type="checkbox"
              checked={showArchived}
              onChange={() => setShowArchived((current) => !current)}
            />
          </div>

          <div className="sidebar-section-label">Tags</div>
          <div className="tags-filter">
            {allTags.map((tag) => (
              <span
                key={tag}
                className={`tag-filter-pill ${selectedTags.includes(tag) ? 'selected' : ''}`}
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </span>
            ))}
          </div>
          {(selectedTags.length > 0 || selectedCategory) && (
            <span className="clear-filters" onClick={clearFilters}>
              Clear filters
            </span>
          )}

          <div className="sidebar-section-label">Category</div>
          {CATEGORIES.map((category) => (
            <div
              key={category}
              className={`filter-option ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => setSelectedCategory((current) => (current === category ? '' : category))}
            >
              {category}
            </div>
          ))}
        </aside>

        <main className="notes-main">
          <button type="button" className="notes-filter-button" onClick={() => setSidebarOpen((current) => !current)}>
            Filters
          </button>

          <div className="notes-header">
            <h1>
              My Notes <span className="notes-count">({notes.length} notes)</span>
            </h1>
            <button type="button" className="notes-new-button" onClick={handleCreateNote}>
              + New Note
            </button>
          </div>

          {loading ? (
            <div className="notes-loading-grid">
              {Array.from({ length: 6 }).map((_, index) => (
                <div className="skeleton-card" key={index}>
                  <div className="skeleton-bar title" />
                  <div className="skeleton-bar content" />
                  <div className="skeleton-bar content short" />
                  <div className="skeleton-bar tag" />
                  <div className="skeleton-footer">
                    <div className="skeleton-bar footer" />
                    <div className="skeleton-bar footer short" />
                  </div>
                </div>
              ))}
            </div>
          ) : notes.length === 0 ? (
            <div className="notes-empty-state">
              <div className="notes-empty-content">
                <p>{emptyMessage}</p>
                {!showArchived && !debouncedSearch && selectedTags.length === 0 && !selectedCategory && (
                  <button type="button" className="notes-new-button" onClick={handleCreateNote}>
                    + New Note
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="notes-grid">
              {notes.map((note) => (
                <NoteCard
                  key={note._id}
                  note={note}
                  onClick={(id) => navigate(`/notes/${id}`)}
                  onDelete={handleDelete}
                  onArchive={handleArchive}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
