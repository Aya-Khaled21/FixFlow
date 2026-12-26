const commentService = require("../services/comment.service");

const createComment = async (req, res, next) => {
  try {
    const comment = await commentService.createComment({
      issueId: req.validated.params.issueId,
      ownerId: req.user.id,
      content: req.validated.body.content,
    });

    res.status(201).json({
      success: true,
      message: "Comment created successfully",
      data: { comment },
    });
  } catch (error) {
    next(error);
  }
};

const getComments = async (req, res, next) => {
  try {
    const result = await commentService.getComments({
      issueId: req.validated.params.issueId,
      ownerId: req.user.id,
      page: req.validated.query.page,
      limit: req.validated.query.limit,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const updateComment = async (req, res, next) => {
  try {
    const comment = await commentService.updateComment({
      commentId: req.validated.params.commentId,
      ownerId: req.user.id,
      content: req.validated.body.content,
    });

    res.status(200).json({
      success: true,
      message: "Comment updated successfully",
      data: { comment },
    });
  } catch (error) {
    next(error);
  }
};

const deleteComment = async (req, res, next) => {
  try {
    await commentService.deleteComment({
      commentId: req.validated.params.commentId,
      ownerId: req.user.id,
    });

    res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createComment,
  getComments,
  updateComment,
  deleteComment,
};
