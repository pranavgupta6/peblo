import { useState, useEffect, useRef } from 'react'
import { notesAPI } from '../api/notes'

export function useAutoSave(noteId, data, delay = 1000) {
  const [saveStatus, setSaveStatus] = useState('idle')
  const timerRef = useRef(null)
  const statusResetRef = useRef(null)
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (!noteId) {
      return
    }

    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }

    if (timerRef.current) clearTimeout(timerRef.current)
    if (statusResetRef.current) clearTimeout(statusResetRef.current)

    setSaveStatus('saving')

    timerRef.current = setTimeout(async () => {
      try {
        await notesAPI.update(noteId, data)
        setSaveStatus('saved')
        statusResetRef.current = setTimeout(() => setSaveStatus('idle'), 2000)
      } catch (err) {
        setSaveStatus('error')
      }
    }, delay)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      if (statusResetRef.current) clearTimeout(statusResetRef.current)
    }
  }, [noteId, data, delay])

  return { saveStatus }
}
