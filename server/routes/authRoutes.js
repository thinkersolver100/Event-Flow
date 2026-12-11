
const express = require('express');
const { body } = require('express-validator');

const {
  registerOrganization,
  loginOrganization,
  logoutOrganization,
  getCurrentOrganization,
} = require('../controllers/authController');

const validateRequest = require('../middleware/validateMiddleware');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Registration validation
const registerValidation = [
  body('organizationName')
    .trim()
    .notEmpty()
    .withMessage('Organization name is required')
    .isLength({ max: 100 })
    .withMessage('Organization name cannot exceed 100 characters'),

  body('email')
    .trim()
    .isEmail()
    .withMessage('Please enter a valid email')
    .normalizeEmail(),

  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required'),

  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must contain at least 8 characters'),

  body('logo')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Logo must be a URL string'),

  body('description')
    .optional({ values: 'null' })
    .isString()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
];

// Login validation
const loginValidation = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please enter a valid email')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

// POST /api/auth/register
router.post(
  '/register',
  registerValidation,
  validateRequest,
  registerOrganization
);

// POST /api/auth/login
router.post(
  '/login',
  loginValidation,
  validateRequest,
  loginOrganization
);

// POST /api/auth/logout
router.post('/logout', protect, logoutOrganization);

// GET /api/auth/me
router.get('/me', protect, getCurrentOrganization);

module.exports = router;
