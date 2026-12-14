const mongoose = require('mongoose');
const Issue = require('../models/Issue');
const Project = require('../models/Project');
const User = require('../models/User');

const priorities = ['low', 'medium', 'high', 'urgent'];
const statuses = ['open', 'in_progress', 'blocked', 'resolved', 'closed'];
const createFields = new Set([
  'title',
  'description',
  'project',
  'priority',
  'status',
  'assignee',
  'dueDate',
]);
const updateFields = new Set([
  'title',
  'description',
  'priority',
  'status',
  'assignee',
  'dueDate',
]);

const validateIssueBody = (body, allowedFields, { requireTitle = false } = {}) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be an object.';
  }

  if (Object.keys(body).some((field) => !allowedFields.has(field))) {
    return 'Request contains unsupported issue fields.';
  }

  if (requireTitle && typeof body.title !== 'string') {
    return 'Issue title is required.';
  }

  if (Object.prototype.hasOwnProperty.call(body, 'title')) {
    if (typeof body.title !== 'string' || body.title.trim().length < 1 || body.title.trim().length > 200) {
      return 'Issue title must be between 1 and 200 characters.';
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'description')) {
    if (typeof body.description !== 'string' || body.description.length > 10000) {
      return 'Issue description must be a string no longer than 10000 characters.';
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'priority') && !priorities.includes(body.priority)) {
    return 'Priority is invalid.';
  }

  if (Object.prototype.hasOwnProperty.call(body, 'status') && !statuses.includes(body.status)) {
    return 'Status is invalid.';
  }

  if (
    Object.prototype.hasOwnProperty.call(body, 'assignee') &&
    body.assignee !== null &&
    !mongoose.isValidObjectId(body.assignee)
  ) {
    return 'Assignee must be a valid user ID or null.';
  }

  if (Object.prototype.hasOwnProperty.call(body, 'dueDate')) {
    if (
      body.dueDate !== null &&
      (typeof body.dueDate !== 'string' || body.dueDate.length === 0 || Number.isNaN(Date.parse(body.dueDate)))
    ) {
      return 'Due date must be a valid date string or null.';
    }
  }

  if (!requireTitle && Object.keys(body).length === 0) {
    return 'At least one issue field is required.';
  }

  return null;
};

const handleIssueError = (res, error, operation) => {
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: 'Issue details are invalid.' });
  }

  console.error(`Issue ${operation} failed:`, error);
  return res.status(500).json({ message: 'Unable to process issue request.' });
};

const findOwnedProject = (projectId, userId) =>
  Project.findOne({ _id: projectId, owner: userId });

const validateAssignee = async (assigneeId, project) => {
  if (assigneeId === null || assigneeId === undefined) {
    return true;
  }

  const isProjectOwner = project.owner.toString() === assigneeId.toString();
  const isProjectMember = project.members.some(
    (memberId) => memberId.toString() === assigneeId.toString()
  );
  if (!isProjectOwner && !isProjectMember) {
    return false;
  }

  return Boolean(await User.exists({ _id: assigneeId }));
};

const createIssue = async (req, res) => {
  const validationError = validateIssueBody(req.body, createFields, { requireTitle: true });
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  if (!mongoose.isValidObjectId(req.body.project)) {
    return res.status(400).json({ message: 'Project must be a valid project ID.' });
  }

  try {
    const project = await findOwnedProject(req.body.project, req.user.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    if (!(await validateAssignee(req.body.assignee, project))) {
      return res.status(400).json({ message: 'Assignee must be an existing project owner or member.' });
    }

    const issue = new Issue({
      title: req.body.title.trim(),
      description: req.body.description === undefined ? '' : req.body.description,
      project: project._id,
      reporter: req.user.id,
      priority: req.body.priority,
      status: req.body.status,
      assignee: req.body.assignee,
      dueDate: req.body.dueDate,
    });

    await issue.save();
    return res.status(201).json({ issue });
  } catch (error) {
    return handleIssueError(res, error, 'creation');
  }
};

const getAllIssues = async (req, res) => {
  const page = req.query.page === undefined ? 1 : Number(req.query.page);
  const limit = req.query.limit === undefined ? 50 : Number(req.query.limit);
  const assignedToMe = req.query.assignedToMe;
  const projectId = req.query.project;

  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
    return res.status(400).json({ message: 'Page must be positive and limit must be between 1 and 100.' });
  }

  if (assignedToMe !== undefined && !['true', 'false'].includes(assignedToMe)) {
    return res.status(400).json({ message: 'assignedToMe must be true or false.' });
  }

  if (projectId !== undefined && !mongoose.isValidObjectId(projectId)) {
    return res.status(400).json({ message: 'Project must be a valid project ID.' });
  }

  try {
    const projectFilter = { owner: req.user.id };
    if (projectId !== undefined) {
      projectFilter._id = projectId;
    }

    const ownedProjects = await Project.find(projectFilter).select('_id').lean();
    if (projectId !== undefined && ownedProjects.length === 0) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    const projectIds = ownedProjects.map((project) => project._id);
    const filter = { project: { $in: projectIds } };
    if (assignedToMe === 'true') {
      filter.assignee = req.user.id;
    }

    const [issues, total] = await Promise.all([
      Issue.find(filter)
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Issue.countDocuments(filter),
    ]);

    return res.status(200).json({
      issues,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return handleIssueError(res, error, 'listing');
  }
};

const findIssueInOwnedProject = async (issueId, userId) => {
  const issue = await Issue.findById(issueId);
  if (!issue) {
    return null;
  }

  const project = await findOwnedProject(issue.project, userId);
  return project ? { issue, project } : null;
};

const getIssueById = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid issue ID.' });
  }

  try {
    const result = await findIssueInOwnedProject(req.params.id, req.user.id);
    if (!result) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    return res.status(200).json({ issue: result.issue });
  } catch (error) {
    return handleIssueError(res, error, 'retrieval');
  }
};

const updateIssue = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid issue ID.' });
  }

  const validationError = validateIssueBody(req.body, updateFields);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  try {
    const result = await findIssueInOwnedProject(req.params.id, req.user.id);
    if (!result) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    if (
      Object.prototype.hasOwnProperty.call(req.body, 'assignee') &&
      !(await validateAssignee(req.body.assignee, result.project))
    ) {
      return res.status(400).json({ message: 'Assignee must be an existing project owner or member.' });
    }

    for (const field of updateFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        result.issue[field] =
          field === 'title' ? req.body[field].trim() : req.body[field];
      }
    }

    await result.issue.save();
    return res.status(200).json({ issue: result.issue });
  } catch (error) {
    return handleIssueError(res, error, 'update');
  }
};

const deleteIssue = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid issue ID.' });
  }

  try {
    const result = await findIssueInOwnedProject(req.params.id, req.user.id);
    if (!result) {
      return res.status(404).json({ message: 'Issue not found.' });
    }

    await result.issue.deleteOne();
    return res.status(204).end();
  } catch (error) {
    return handleIssueError(res, error, 'deletion');
  }
};

module.exports = {
  createIssue,
  getAllIssues,
  getIssueById,
  updateIssue,
  deleteIssue,
};
