
const express = require('express');
const { body, param } = require('express-validator');

const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const {
  createEvent,
  getOrganizationEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  publishEvent,
  closeEvent,
} = require('../controllers/eventController');

const router = express.Router();

// All event routes require authentication
router.use(protect);

// Validate MongoDB event ID
const eventIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid event ID'),
];

// Create event validation
const createEventValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Event name is required')
    .isLength({ max: 150 })
    .withMessage('Event name cannot exceed 150 characters'),

  body('description')
    .trim()
    .notEmpty()
    .withMessage('Event description is required'),

  body('category')
    .trim()
    .notEmpty()
    .withMessage('Event category is required'),

  body('startDate')
    .isISO8601()
    .withMessage('Enter a valid start date'),

  body('endDate')
    .isISO8601()
    .withMessage('Enter a valid end date'),

  body('startTime')
    .notEmpty()
    .withMessage('Start time is required'),

  body('endTime')
    .notEmpty()
    .withMessage('End time is required'),

  body('eventType')
    .isIn(['online', 'offline'])
    .withMessage('Event type must be online or offline'),

  body('organizerName')
    .trim()
    .notEmpty()
    .withMessage('Organizer name is required'),

  body('contactEmail')
    .isEmail()
    .withMessage('Enter a valid contact email'),

  body('contactPhone')
    .trim()
    .notEmpty()
    .withMessage('Contact phone is required'),
];

// GET /api/events
router.get('/', getOrganizationEvents);

// POST /api/events
router.post(
  '/',
  createEventValidation,
  validateRequest,
  createEvent
);

// GET /api/events/:id
router.get(
  '/:id',
  eventIdValidation,
  validateRequest,
  getEventById
);

// PUT /api/events/:id
router.put(
  '/:id',
  eventIdValidation,
  validateRequest,
  updateEvent
);

// DELETE /api/events/:id
router.delete(
  '/:id',
  eventIdValidation,
  validateRequest,
  deleteEvent
);

// PATCH /api/events/:id/publish
router.patch(
  '/:id/publish',
  eventIdValidation,
  validateRequest,
  publishEvent
);

// PATCH /api/events/:id/close
router.patch(
  '/:id/close',
  eventIdValidation,
  validateRequest,
  closeEvent
);

module.exports = router;
