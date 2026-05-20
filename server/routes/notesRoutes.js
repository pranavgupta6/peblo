import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getAllNotes,
  createNote,
  getInsights,
  getNoteById,
  updateNote,
  deleteNote,
  toggleArchive,
  shareNote,
  revokeShare,
} from '../controllers/notesController.js';

const router = express.Router();

router.use(protect);

router.get('/', getAllNotes);
router.post('/', createNote);
router.get('/insights', getInsights);
router.get('/:id', getNoteById);
router.patch('/:id', updateNote);
router.delete('/:id', deleteNote);
router.patch('/:id/archive', toggleArchive);
router.post('/:id/share', shareNote);
router.delete('/:id/share', revokeShare);

export default router;
