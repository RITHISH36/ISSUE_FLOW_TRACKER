const express = require('express');
const commentController = require('../controllers/commentController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware);
router.post('/issues/:issueId/comments', commentController.createComment);
router.get('/issues/:issueId/comments', commentController.getCommentsForIssue);
router.get('/comments/:id', commentController.getCommentById);
router.patch('/comments/:id', commentController.updateComment);
router.delete('/comments/:id', commentController.deleteComment);

module.exports = router;
