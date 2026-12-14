const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 200,
    },
    description: {
      type: String,
      default: '',
      maxlength: 10000,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      required: true,
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'blocked', 'resolved', 'closed'],
      required: true,
      default: 'open',
    },
    dueDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'issues',
  }
);

issueSchema.index({ project: 1, status: 1, updatedAt: -1 });
issueSchema.index({ project: 1, assignee: 1, status: 1 });
issueSchema.index({ project: 1, priority: 1 });
issueSchema.index({ dueDate: 1, status: 1 });

module.exports = mongoose.models.Issue || mongoose.model('Issue', issueSchema);
