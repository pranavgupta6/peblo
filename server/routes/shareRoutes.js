import express from 'express'
import Note from '../models/Note.js'

const router = express.Router()

router.get('/:shareId', async (req, res) => {
  try {
    const note = await Note.findOne({ shareId: req.params.shareId, isPublic: true })
    if (!note) {
      return res.status(404).json({ success: false, message: 'Shared note not found or no longer available' })
    }

    return res.status(200).json({
      success: true,
      data: {
        title: note.title,
        content: note.content,
        tags: note.tags,
        category: note.category,
        aiSummary: note.aiSummary,
        aiActionItems: note.aiActionItems,
        wordCount: note.wordCount,
        updatedAt: note.updatedAt,
        createdAt: note.createdAt,
      },
    })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
})

export default router
