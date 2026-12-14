const mongoose = require('mongoose');
const Project = require('../models/Project');

const isValidProjectId = (id) => mongoose.isValidObjectId(id);

const validateProjectFields = (body, { requireName = false } = {}) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be an object.';
  }

  if (Object.prototype.hasOwnProperty.call(body, 'owner')) {
    return 'Project owner is assigned from the authenticated user.';
  }

  const allowedFields = new Set(['name', 'description']);
  if (Object.keys(body).some((field) => !allowedFields.has(field))) {
    return 'Only name and description can be set.';
  }

  if (requireName && typeof body.name !== 'string') {
    return 'Project name is required.';
  }

  if (Object.prototype.hasOwnProperty.call(body, 'name')) {
    if (typeof body.name !== 'string' || body.name.trim().length < 1 || body.name.trim().length > 120) {
      return 'Project name must be between 1 and 120 characters.';
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'description')) {
    if (typeof body.description !== 'string' || body.description.length > 2000) {
      return 'Project description must be a string no longer than 2000 characters.';
    }
  }

  if (!requireName && Object.keys(body).length === 0) {
    return 'At least one project field is required.';
  }

  return null;
};

const handleProjectError = (res, error, operation) => {
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: 'Project details are invalid.' });
  }

  console.error(`Project ${operation} failed:`, error);
  return res.status(500).json({ message: 'Unable to process project request.' });
};

const createProject = async (req, res) => {
  const validationError = validateProjectFields(req.body, { requireName: true });
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  try {
    const project = new Project({
      name: req.body.name.trim(),
      description: req.body.description === undefined ? '' : req.body.description,
      owner: req.user.id,
    });
    await project.save();
    return res.status(201).json({ project });
  } catch (error) {
    return handleProjectError(res, error, 'creation');
  }
};

const getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find({ owner: req.user.id }).sort({ updatedAt: -1 });
    return res.status(200).json({ projects });
  } catch (error) {
    return handleProjectError(res, error, 'listing');
  }
};

const getProjectById = async (req, res) => {
  if (!isValidProjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid project ID.' });
  }

  try {
    const project = await Project.findOne({ _id: req.params.id, owner: req.user.id });
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    return res.status(200).json({ project });
  } catch (error) {
    return handleProjectError(res, error, 'retrieval');
  }
};

const updateProject = async (req, res) => {
  if (!isValidProjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid project ID.' });
  }

  const validationError = validateProjectFields(req.body);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  try {
    const project = await Project.findOne({ _id: req.params.id, owner: req.user.id });
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    if (Object.prototype.hasOwnProperty.call(req.body, 'name')) {
      project.name = req.body.name.trim();
    }
    if (Object.prototype.hasOwnProperty.call(req.body, 'description')) {
      project.description = req.body.description;
    }

    await project.save();
    return res.status(200).json({ project });
  } catch (error) {
    return handleProjectError(res, error, 'update');
  }
};

const deleteProject = async (req, res) => {
  if (!isValidProjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid project ID.' });
  }

  try {
    const project = await Project.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id,
    });
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    return res.status(200).json({ message: 'Project deleted.' });
  } catch (error) {
    return handleProjectError(res, error, 'deletion');
  }
};

module.exports = {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
};
