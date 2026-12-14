const mongoose = require('mongoose');
const Comment = require('../models/Comment');
const Issue = require('../models/Issue');
const Project = require('../models/Project');

const pageOptions = (query) => {
  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? 50 : Number(query.limit);

  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
    return null;
  }

  return { page, limit };
};

const validateContentBody = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be an object.';
  }

  if (Object.keys(body).some((field) => field !== 'content')) {
    return 'Only comment content can be set.';
  }

  if (typeof body.content !== 'string' || body.content.trim().length < 1 || body.content.trim().length > 5000) {
    return 'Comment content must be between 1 and 5000 characters.';
  }

  return null;
};

const findOwnedIssue = async (issueId, userId) => {
  const issue = await Issue.findById(issueId);
  if (!issue) {
    return null;
  }

  const project = await Project.findOne({ _id: issue.project, owner: userId }).select('_id');
  return project ? issue : null;
};

const handleCommentError = (res, error, operation) => {
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: 'Comment details are invalid.' });
  }

  console.error(`Comment ${operation} failed:`, error);
  return res.status(500).json({ message: 'Unable to process comment request.' });
};

const createComment = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.issueId)) {
    return res.status(400).json({ message: 'Invalid issue ID.' });
  }

  const validationError = validateContentBody(req.body);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  try {
    const issue = await findOwnedIssue(req.params.issueId, req.user.id);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    const comment = new Comment({
      issue: issue._id,
      author: req.user.id,
      content: req.body.content.trim(),
    });
    await comment.save();
    return res.status(201).json({ comment });
  } catch (error) {
    return handleCommentError(res, error, 'creation');
  }
};

const getCommentsForIssue = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.issueId)) {
    return res.status(400).json({ message: 'Invalid issue ID.' });
  }

  const pagination = pageOptions(req.query);
  if (!pagination) {
    return res.status(400).json({ message: 'Page must be positive and limit must be between 1 and 100.' });
  }

  try {
    const issue = await findOwnedIssue(req.params.issueId, req.user.id);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    const filter = { issue: issue._id };
    const [comments, total] = await Promise.all([
      Comment.find(filter)
        .sort({ createdAt: 1 })
        .skip((pagination.page - 1) * pagination.limit)
        .limit(pagination.limit),
      Comment.countDocuments(filter),
    ]);

    return res.status(200).json({
      comments,
      pagination: {
        ...pagination,
        total,
        pages: Math.ceil(total / pagination.limit),
      },
    });
  } catch (error) {
    return handleCommentError(res, error, 'listing');
  }
};

const getCommentById = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid comment ID.' });
  }

  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    const issue = await findOwnedIssue(comment.issue, req.user.id);
    if (!issue) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    return res.status(200).json({ comment });
  } catch (error) {
    return handleCommentError(res, error, 'retrieval');
  }
};

const updateComment = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid comment ID.' });
  }

  const validationError = validateContentBody(req.body);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  try {
    const comment = await Comment.findOne({
      _id: req.params.id,
      author: req.user.id,
    });
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    const issue = await findOwnedIssue(comment.issue, req.user.id);
    if (!issue) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    comment.content = req.body.content.trim();
    await comment.save();
    return res.status(200).json({ comment });
  } catch (error) {
    return handleCommentError(res, error, 'update');
  }
};

const deleteComment = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid comment ID.' });
  }

  try {
    const comment = await Comment.findOne({
      _id: req.params.id,
      author: req.user.id,
    });
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    const issue = await findOwnedIssue(comment.issue, req.user.id);
    if (!issue) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    await comment.deleteOne();
    return res.status(204).end();
  } catch (error) {
    return handleCommentError(res, error, 'deletion');
  }
};

module.exports = {
  createComment,
  getCommentsForIssue,
  getCommentById,
  updateComment,
  deleteComment,
};
