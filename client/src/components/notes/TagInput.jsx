import { useRef, useState } from 'react'
import './TagInput.css'

export default function TagInput({ tags, onChange }) {
  const [inputValue, setInputValue] = useState('')
  const inputRef = useRef(null)

  const addTagFromInput = () => {
    const newTag = inputValue.trim().toLowerCase()

    if (!newTag || tags.includes(newTag)) {
      setInputValue('')
      return
    }

    onChange([...tags, newTag])
    setInputValue('')
  }

  const removeTag = (tagToRemove) => {
    onChange(tags.filter((tag) => tag !== tagToRemove))
  }

  return (
    <div className="tag-input-container" onClick={() => inputRef.current?.focus()}>
      {tags.map((tag) => (
        <span key={tag} className="tag-input-pill">
          {tag}
          <button
            type="button"
            className="tag-input-remove"
            onClick={(event) => {
              event.stopPropagation()
              removeTag(tag)
            }}
          >
            ×
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        type="text"
        placeholder="Add tag..."
        className="tag-input-field"
        value={inputValue}
        onChange={(event) => setInputValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ',') {
            event.preventDefault()
            addTagFromInput()
          } else if (event.key === 'Backspace' && !inputValue && tags.length > 0) {
            onChange(tags.slice(0, -1))
          }
        }}
      />
    </div>
  )
}
