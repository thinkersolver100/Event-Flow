
const express = require('express');
const { param, body } = require('express-validator');

const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const {
  createTicketCategory,
  getTicketCategories,
  updateTicketCategory,
  deleteTicketCategory,
} = require('../controllers/ticketController');

const router = express.Router();

// All ticket routes require authentication.
router.use(protect);

// Validate event ID
const eventIdValidation = [
  param('eventId')
    .isMongoId()
    .withMessage('Invalid event ID'),
];

// Validate ticket ID
const ticketIdValidation = [
  param('ticketId')
    .isMongoId()
    .withMessage('Invalid ticket category ID'),
];

// Validate ticket creation
const createTicketValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Ticket category name is required'),

  body('description')
    .optional()
    .isString(),

  body('capacity')
    .isInt({ min: 1 })
    .withMessage('Capacity must be at least 1'),

  body('registrationStartDate')
    .isISO8601()
    .withMessage('Valid registration start date is required'),

  body('registrationEndDate')
    .isISO8601()
    .withMessage('Valid registration end date is required'),
];

// Validate ticket updates
const updateTicketValidation = [
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Ticket category name cannot be empty'),

  body('capacity')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Capacity must be at least 1'),

  body('description')
    .optional()
    .isString(),

  body('registrationStartDate')
    .optional()
    .isISO8601(),

  body('registrationEndDate')
    .optional()
    .isISO8601(),

  body('isActive')
    .optional()
    .isBoolean(),
];

// Create a ticket category
router.post(
  '/events/:eventId/categories',
  [...eventIdValidation, ...createTicketValidation],
  validateRequest,
  createTicketCategory
);

// Get all ticket categories
router.get(
  '/events/:eventId/categories',
  eventIdValidation,
  validateRequest,
  getTicketCategories
);

// Update a ticket category
router.put(
  '/events/:eventId/categories/:ticketId',
  [...eventIdValidation, ...ticketIdValidation, ...updateTicketValidation],
  validateRequest,
  updateTicketCategory
);

// Delete a ticket category
router.delete(
  '/events/:eventId/categories/:ticketId',
  [...eventIdValidation, ...ticketIdValidation],
  validateRequest,
  deleteTicketCategory
);

module.exports = router;
