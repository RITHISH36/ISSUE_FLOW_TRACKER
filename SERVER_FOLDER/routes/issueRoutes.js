const express = require('express');
const issueController = require('../controllers/issueController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware);
router.post('/', issueController.createIssue);
router.get('/', issueController.getAllIssues);
router.get('/:id', issueController.getIssueById);
router.patch('/:id', issueController.updateIssue);
router.delete('/:id', issueController.deleteIssue);

module.exports = router;
