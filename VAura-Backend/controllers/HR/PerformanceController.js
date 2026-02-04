// Placeholder Performance Controller
const getPerformanceReviews = async (req, res) => {
  res.json({
    success: true,
    data: [],
    message: 'Performance reviews endpoint - Coming Soon'
  });
};

const getPerformanceByEmployee = async (req, res) => {
  res.json({
    success: true,
    data: [],
    message: 'Employee performance endpoint - Coming Soon'
  });
};

const createPerformanceReview = async (req, res) => {
  res.json({
    success: true,
    message: 'Create performance review endpoint - Coming Soon'
  });
};

const updatePerformanceReview = async (req, res) => {
  res.json({
    success: true,
    message: 'Update performance review endpoint - Coming Soon'
  });
};

const deletePerformanceReview = async (req, res) => {
  res.json({
    success: true,
    message: 'Delete performance review endpoint - Coming Soon'
  });
};

const getPerformanceStatistics = async (req, res) => {
  res.json({
    success: true,
    data: {},
    message: 'Performance statistics endpoint - Coming Soon'
  });
};

module.exports = {
  getPerformanceReviews,
  getPerformanceByEmployee,
  createPerformanceReview,
  updatePerformanceReview,
  deletePerformanceReview,
  getPerformanceStatistics
}; 