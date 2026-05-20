import Note from '../models/Note.js'
import { generateNoteInsights } from '../services/aiService.js'

export const generateInsights = async (req, res) => {
  try {
    const { noteId } = req.body

    if (!noteId) {
      return res.status(400).json({
        success: false,
        message: 'noteId is required'
      })
    }

    const note = await Note.findOne({
      _id: noteId,
      user: req.user._id
    })

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      })
    }

    if (!note.content || note.content.trim().length < 20) {
      return res.status(400).json({
        success: false,
        message: 'Note content is too short to generate insights'
      })
    }

    const result = await generateNoteInsights(note.title, note.content)

    note.aiSummary = result.summary
    note.aiActionItems = result.action_items
    note.aiSuggestedTitle = result.suggested_title
    note.aiGeneratedAt = new Date()
    note.aiUsageCount = note.aiUsageCount + 1

    await note.save()

    return res.status(200).json({
      success: true,
      data: {
        summary: result.summary,
        action_items: result.action_items,
        suggested_title: result.suggested_title,
        generatedAt: note.aiGeneratedAt,
      },
    })
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    })
  }
}