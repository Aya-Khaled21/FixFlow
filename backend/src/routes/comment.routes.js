const express = require("express");

const authenticate = require("../middleware/authenticate");
const validate = require("../middleware/validate");

const {
  createCommentSchema,
  getCommentsSchema,
  updateCommentSchema,
  deleteCommentSchema,
} = require("../validators/comment.validator");

const commentController = require("../controllers/comment.controller");

const router = express.Router();

router.use(authenticate);

// Create and list comments for an issue
router
  .route("/issues/:issueId/comments")
  .post(validate(createCommentSchema), commentController.createComment)
  .get(validate(getCommentsSchema), commentController.getComments);

// Update and delete a comment
router
  .route("/comments/:commentId")
  .patch(validate(updateCommentSchema), commentController.updateComment)
  .delete(validate(deleteCommentSchema), commentController.deleteComment);

module.exports = router;
