
const express = require('express');

const { protect } = require('../middleware/authMiddleware');
const {
  getDashboardStats,
} = require('../controllers/dashboardController');

const router = express.Router();

// Every dashboard endpoint requires organization authentication
router.use(protect);

// GET /api/dashboard
router.get('/', getDashboardStats);

module.exports = router;
