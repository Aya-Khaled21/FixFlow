const Activity = require("../models/Activity");

// Record a new activity
const recordActivity = async (activityData, session) => {
  const [activity] = await Activity.create([activityData], { session });

  return activity;
};

module.exports = {
  recordActivity,
};
