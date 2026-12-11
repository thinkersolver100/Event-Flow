
const express = require('express');
const { param, body } = require('express-validator');

const validateRequest = require('../middleware/validateMiddleware');
const { protect } = require('../middleware/authMiddleware');

const {
  registerParticipant,
  getPublicEventDetails,
  getEventRegistrations,
  getRegistrationDetails,
  cancelRegistration,
  exportEventRegistrations,
} = require('../controllers/registrationController');

const router = express.Router();

// PUBLIC ROUTES

// Get published event details by slug
router.get(
  '/public/:slug',
  getPublicEventDetails
);

// Register a participant without organization login
router.post(
  '/:eventId',
  [
    param('eventId')
      .isMongoId()
      .withMessage('Invalid event ID'),

    body('ticketCategoryId')
      .isMongoId()
      .withMessage('Valid ticket category ID is required'),

    body('participantName')
      .trim()
      .notEmpty()
      .withMessage('Participant name is required'),

    body('participantEmail')
      .isEmail()
      .withMessage('Valid participant email is required'),

    body('participantPhone')
      .trim()
      .notEmpty()
      .withMessage('Participant phone is required'),

    body('formResponses')
      .optional()
      .custom((value) => {
        return (
          typeof value === 'object' &&
          value !== null &&
          !Array.isArray(value)
        );
      })
      .withMessage('Form responses must be an object'),
  ],
  validateRequest,
  registerParticipant
);

// ORGANIZATION-PROTECTED ROUTES

// All routes below require organization authentication
router.use(protect);

// List event participants
router.get(
  '/events/:eventId',
  [
    param('eventId')
      .isMongoId()
      .withMessage('Invalid event ID'),
  ],
  validateRequest,
  getEventRegistrations
);

// Export registrations as CSV
// Keep this before the registrationId detail route
router.get(
  '/events/:eventId/export',
  [
    param('eventId')
      .isMongoId()
      .withMessage('Invalid event ID'),
  ],
  validateRequest,
  exportEventRegistrations
);

// View one participant's details
router.get(
  '/events/:eventId/:registrationId',
  [
    param('eventId')
      .isMongoId()
      .withMessage('Invalid event ID'),

    param('registrationId')
      .notEmpty()
      .withMessage('Registration ID is required'),
  ],
  validateRequest,
  getRegistrationDetails
);

// Cancel a participant registration
router.patch(
  '/events/:eventId/:registrationId/cancel',
  [
    param('eventId')
      .isMongoId()
      .withMessage('Invalid event ID'),

    param('registrationId')
      .notEmpty()
      .withMessage('Registration ID is required'),
  ],
  validateRequest,
  cancelRegistration
);

module.exports = router;
