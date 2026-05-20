import Note from '../models/Note.js';
import { nanoid } from 'nanoid';

export const getAllNotes = async (req, res) => {
  try {
    const query = { user: req.user._id, isArchived: false };

    if (req.query.archived === 'true') {
      query.isArchived = true;
    }

    if (req.query.search) {
      query.$text = { $search: req.query.search };
    }

    if (req.query.tags) {
      const tagsArray = req.query.tags.split(',').map((tag) => tag.trim()).filter(Boolean);
      if (tagsArray.length > 0) {
        query.tags = { $in: tagsArray };
      }
    }

    if (req.query.category) {
      query.category = req.query.category;
    }

    let sort = { updatedAt: -1 };
    if (req.query.sort === 'oldest') {
      sort = { createdAt: 1 };
    } else if (req.query.sort === 'newest') {
      sort = { createdAt: -1 };
    }

    const notes = await Note.find(query).sort(sort);

    return res.status(200).json({ success: true, count: notes.length, data: notes });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createNote = async (req, res) => {
  try {
    const note = await Note.create({
      user: req.user._id,
      ...req.body,
    });

    return res.status(201).json({ success: true, data: note });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getNoteById = async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    return res.status(200).json({ success: true, data: note });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateNote = async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    const allowedFields = ['title', 'content', 'tags', 'category'];
    Object.keys(req.body).forEach((key) => {
      if (allowedFields.includes(key)) {
        note[key] = req.body[key];
      }
    });

    const updatedNote = await note.save();
    return res.status(200).json({ success: true, data: updatedNote });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteNote = async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    await note.deleteOne();
    return res.status(200).json({ success: true, message: 'Note deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleArchive = async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    note.isArchived = !note.isArchived;
    const updatedNote = await note.save();
    return res.status(200).json({ success: true, data: updatedNote });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const shareNote = async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    note.isPublic = true;
    note.shareId = nanoid(12);

    await note.save();

    return res.status(200).json({
      success: true,
      data: {
        shareId: note.shareId,
        shareUrl: `${process.env.CLIENT_URL}/shared/${note.shareId}`,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const revokeShare = async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    note.isPublic = false;
    note.shareId = null;

    await note.save();
    return res.status(200).json({ success: true, message: 'Share link revoked' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getInsights = async (req, res) => {
  try {
    const userId = req.user._id;
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const [totalNotes, archivedNotes, recentlyEdited, topTags, weeklyActivityRaw, aiUsageAgg] = await Promise.all([
      Note.countDocuments({ user: userId, isArchived: false }),
      Note.countDocuments({ user: userId, isArchived: true }),
      Note.find({ user: userId, isArchived: false })
        .sort({ updatedAt: -1 })
        .limit(5)
        .select('title tags category updatedAt wordCount'),
      Note.aggregate([
        { $match: { user: userId, isArchived: false } },
        { $unwind: '$tags' },
        { $group: { _id: '$tags', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
        { $project: { tag: '$_id', count: 1, _id: 0 } },
      ]),
      Note.aggregate([
        { $match: { user: userId, createdAt: { $gte: sevenDaysAgo } } },
        {
          $group: {
            _id: { $dayOfWeek: '$createdAt' },
            count: { $sum: 1 },
          },
        },
      ]),
      Note.aggregate([
        { $match: { user: userId } },
        { $group: { _id: null, total: { $sum: '$aiUsageCount' } } },
      ]),
    ]);

    const weeklyMap = new Map(weeklyActivityRaw.map((item) => [item._id, item.count]));
    const weeklyActivity = days.map((day, index) => ({
      day,
      count: weeklyMap.get(index + 1) || 0,
    }));

    const aiUsageTotal = aiUsageAgg[0]?.total || 0;

    return res.status(200).json({
      success: true,
      data: {
        totalNotes,
        archivedNotes,
        aiUsageTotal,
        recentlyEdited,
        topTags,
        weeklyActivity,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
