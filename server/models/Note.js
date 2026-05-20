import mongoose from 'mongoose';

const NoteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, default: 'Untitled Note', trim: true },
    content: { type: String, default: '' },
    tags: { type: [String], default: [] },
    category: { type: String, default: 'general', trim: true },
    isArchived: { type: Boolean, default: false },
    isPublic: { type: Boolean, default: false },
    shareId: { type: String, default: null },
    aiSummary: { type: String, default: null },
    aiActionItems: { type: [String], default: [] },
    aiSuggestedTitle: { type: String, default: null },
    aiGeneratedAt: { type: Date, default: null },
    aiUsageCount: { type: Number, default: 0 },
    wordCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

NoteSchema.index({ title: 'text', content: 'text' });
NoteSchema.index({ user: 1 });
NoteSchema.index({ tags: 1 });

// NoteSchema.pre('save', function (next) {
//   this.wordCount = this.content ? this.content.trim().split(/\s+/).filter(Boolean).length : 0;
//   next();
// });

NoteSchema.pre('save', function () {
  this.wordCount = this.content
    ? this.content.trim().split(/\s+/).filter(Boolean).length
    : 0;
});

const Note = mongoose.model('Note', NoteSchema);
export default Note;
