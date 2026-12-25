const activityService = require("../services/activity.service");

const getIssueActivities = async (req, res, next) => {
  try {
    const result = await activityService.getIssueActivities({
      issueId: req.validated.params.issueId,
      ownerId: req.user.id,
      ...req.validated.query,
    });

    return res.status(200).json({
      success: true,
      message: "Activity history retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getIssueActivities,
};
