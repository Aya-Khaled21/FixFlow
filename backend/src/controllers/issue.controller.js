const issueService = require("../services/issue.service");

// Create Issue
const createIssue = async (req, res, next) => {
  try {
    const issue = await issueService.createIssue({
      projectId: req.validated.params.projectId,
      ownerId: req.user.id,
      data: req.validated.body,
    });

    return res.status(201).json({
      success: true,
      message: "Issue created successfully",
      data: { issue },
    });
  } catch (error) {
    next(error);
  }
};

// Get All Issues
const getIssues = async (req, res, next) => {
  try {
    const result = await issueService.getIssues({
      ...req.validated.query,
      projectId: req.validated.params.projectId,
      ownerId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Issues retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get Single Issue
const getIssue = async (req, res, next) => {
  try {
    const issue = await issueService.getIssueById({
      issueId: req.validated.params.issueId,
      ownerId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Issue retrieved successfully",
      data: { issue },
    });
  } catch (error) {
    next(error);
  }
};

// Update Issue
const updateIssue = async (req, res, next) => {
  try {
    const issue = await issueService.updateIssue({
      issueId: req.validated.params.issueId,
      ownerId: req.user.id,
      updates: req.validated.body,
    });

    return res.status(200).json({
      success: true,
      message: "Issue updated successfully",
      data: { issue },
    });
  } catch (error) {
    next(error);
  }
};

// Update Issue Status
const updateIssueStatus = async (req, res, next) => {
  try {
    const issue = await issueService.updateIssueStatus({
      issueId: req.validated.params.issueId,
      ownerId: req.user.id,
      status: req.validated.body.status,
    });

    return res.status(200).json({
      success: true,
      message: "Issue status updated successfully",
      data: { issue },
    });
  } catch (error) {
    next(error);
  }
};

// Delete Issue
const deleteIssue = async (req, res, next) => {
  try {
    await issueService.deleteIssue({
      issueId: req.validated.params.issueId,
      ownerId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Issue deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createIssue,
  getIssues,
  getIssue,
  updateIssue,
  updateIssueStatus,
  deleteIssue,
};
