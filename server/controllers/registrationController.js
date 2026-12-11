
const crypto = require('crypto');

const Event = require('../models/Event');
const TicketCategory = require('../models/TicketCategory');
const Registration = require('../models/Registration');

// Generate a unique participant registration ID
const generateRegistrationId = () => {
  return `REG-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
};

// Register a participant for an event
const registerParticipant = async (req, res, next) => {
  let reservedCategoryId = null;

  try {
    const { eventId } = req.params;
    const {
      ticketCategoryId,
      participantName,
      participantEmail,
      participantPhone,
      formResponses = {},
    } = req.body;

    const event = await Event.findOne({
      _id: eventId,
      status: 'published',
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found or registration is unavailable',
      });
    }

    const category = await TicketCategory.findOne({
      _id: ticketCategoryId,
      eventId: event._id,
      isActive: true,
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Ticket category not found or inactive',
      });
    }

    const now = new Date();

    if (
      now < category.registrationStartDate ||
      now > category.registrationEndDate
    ) {
      return res.status(400).json({
        success: false,
        message: 'Registration is not open for this ticket category',
      });
    }

    // Validate configured dynamic form fields
    const fields = event.registrationForm?.fields || [];

    for (const field of fields) {
      const value = formResponses[field.fieldName];

      if (
        field.isRequired &&
        (value === undefined || value === null || value === '')
      ) {
        return res.status(400).json({
          success: false,
          message: `${field.label} is required`,
        });
      }

      if (
        value !== undefined &&
        value !== null &&
        field.fieldType === 'email' &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))
      ) {
        return res.status(400).json({
          success: false,
          message: `${field.label} must be a valid email`,
        });
      }

      if (
        value !== undefined &&
        value !== null &&
        ['dropdown', 'radio'].includes(field.fieldType) &&
        !(field.options || []).includes(String(value))
      ) {
        return res.status(400).json({
          success: false,
          message: `Invalid option for ${field.label}`,
        });
      }
    }

    // Atomically reserve one seat
    const reservedCategory = await TicketCategory.findOneAndUpdate(
      {
        _id: category._id,
        eventId: event._id,
        isActive: true,
        $expr: {
          $lt: ['$registeredCount', '$capacity'],
        },
      },
      {
        $inc: { registeredCount: 1 },
      },
      {
        returnDocument: 'after',
      }
    );

    if (!reservedCategory) {
      return res.status(400).json({
        success: false,
        message: 'Sorry, this ticket category is sold out',
      });
    }

    reservedCategoryId = reservedCategory._id;

    const registration = await Registration.create({
      registrationId: generateRegistrationId(),
      eventId: event._id,
      ticketCategoryId: category._id,
      participantName,
      participantEmail,
      participantPhone,
      formResponses,
    });

    res.status(201).json({
      success: true,
      message: 'Registration completed successfully',
      registration,
      remainingSeats:
        reservedCategory.capacity - reservedCategory.registeredCount,
    });
  } catch (error) {
    // Release reserved seat if registration creation fails
    if (reservedCategoryId) {
      await TicketCategory.updateOne(
        {
          _id: reservedCategoryId,
          registeredCount: { $gt: 0 },
        },
        {
          $inc: { registeredCount: -1 },
        }
      );
    }

    next(error);
  }
};

// Get published event details by public slug
const getPublicEventDetails = async (req, res, next) => {
  try {
    const event = await Event.findOne({
      slug: req.params.slug,
      status: 'published',
    }).select('-organizationId -__v');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found or not available',
      });
    }

    const ticketCategories = await TicketCategory.find({
      eventId: event._id,
      isActive: true,
    }).select('-__v');

    const now = new Date();

    const categoriesWithAvailability = ticketCategories.map((category) => {
      const remainingSeats = Math.max(
        0,
        category.capacity - category.registeredCount
      );

      const registrationOpen =
        now >= category.registrationStartDate &&
        now <= category.registrationEndDate &&
        remainingSeats > 0;

      return {
        ...category.toJSON(),
        remainingSeats,
        registrationOpen,
      };
    });

    res.status(200).json({
      success: true,
      event,
      ticketCategories: categoriesWithAvailability,
    });
  } catch (error) {
    next(error);
  }
};

// Verify that an event belongs to the logged-in organization
const findOrganizationEvent = async (eventId, organizationId) => {
  return Event.findOne({
    _id: eventId,
    organizationId,
  });
};

// Get registrations for an organization's event
const getEventRegistrations = async (req, res, next) => {
  try {
    const event = await findOrganizationEvent(
      req.params.eventId,
      req.organization._id
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const filter = {
      eventId: event._id,
    };

    if (req.query.status) {
      if (!['confirmed', 'cancelled'].includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid registration status filter',
        });
      }

      filter.status = req.query.status;
    }

    if (req.query.search) {
      const search = req.query.search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&'
      );

      const searchRegex = new RegExp(search, 'i');

      filter.$or = [
        { participantName: searchRegex },
        { participantEmail: searchRegex },
        { participantPhone: searchRegex },
        { registrationId: searchRegex },
      ];
    }

    const total = await Registration.countDocuments(filter);

    const registrations = await Registration.find(filter)
      .populate('ticketCategoryId', 'name capacity registeredCount')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      success: true,
      event: {
        id: event._id,
        name: event.name,
      },
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      registrations,
    });
  } catch (error) {
    next(error);
  }
};

// Get one participant's registration details
const getRegistrationDetails = async (req, res, next) => {
  try {
    const event = await findOrganizationEvent(
      req.params.eventId,
      req.organization._id
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    const registration = await Registration.findOne({
      eventId: event._id,
      registrationId: req.params.registrationId,
    }).populate('ticketCategoryId', 'name capacity registeredCount');

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'Registration not found',
      });
    }

    res.status(200).json({
      success: true,
      registration,
    });
  } catch (error) {
    next(error);
  }
};

// Cancel a participant registration
const cancelRegistration = async (req, res, next) => {
  try {
    const event = await findOrganizationEvent(
      req.params.eventId,
      req.organization._id
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    // Change status only if the registration is currently confirmed
    const registration = await Registration.findOneAndUpdate(
      {
        eventId: event._id,
        registrationId: req.params.registrationId,
        status: 'confirmed',
      },
      {
        $set: { status: 'cancelled' },
      },
      {
        returnDocument: 'after',
      }
    );

    if (!registration) {
      const existingRegistration = await Registration.findOne({
        eventId: event._id,
        registrationId: req.params.registrationId,
      });

      if (!existingRegistration) {
        return res.status(404).json({
          success: false,
          message: 'Registration not found',
        });
      }

      return res.status(400).json({
        success: false,
        message: 'Registration is already cancelled',
      });
    }

    // Release the participant's reserved seat
    const seatUpdate = await TicketCategory.updateOne(
      {
        _id: registration.ticketCategoryId,
        eventId: event._id,
        registeredCount: { $gt: 0 },
      },
      {
        $inc: { registeredCount: -1 },
      }
    );

    // Restore registration status if the seat count could not be updated
    if (seatUpdate.modifiedCount !== 1) {
      await Registration.updateOne(
        {
          _id: registration._id,
          status: 'cancelled',
        },
        {
          $set: { status: 'confirmed' },
        }
      );

      return res.status(500).json({
        success: false,
        message: 'Could not release the ticket seat. Please try again.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Registration cancelled successfully',
      registration,
    });
  } catch (error) {
    next(error);
  }
};

// Escape CSV values safely
const escapeCsvValue = (value) => {
  let text = String(value ?? '');

  // Reduce spreadsheet formula-injection risk
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replace(/"/g, '""')}"`;
};

// Export all event registrations as CSV
const exportEventRegistrations = async (req, res, next) => {
  try {
    const event = await findOrganizationEvent(
      req.params.eventId,
      req.organization._id
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    const registrations = await Registration.find({
      eventId: event._id,
    })
      .populate('ticketCategoryId', 'name')
      .sort({ createdAt: -1 });

    const headers = [
      'Registration ID',
      'Participant Name',
      'Email',
      'Phone',
      'Ticket Category',
      'Status',
      'Registered At',
      'Form Responses',
    ];

    const rows = registrations.map((registration) => [
      registration.registrationId,
      registration.participantName,
      registration.participantEmail,
      registration.participantPhone,
      registration.ticketCategoryId?.name || '',
      registration.status,
      registration.createdAt?.toISOString() || '',
      JSON.stringify(
        Object.fromEntries(registration.formResponses || new Map())
      ),
    ]);

    const csv = [
      headers.map(escapeCsvValue).join(','),
      ...rows.map((row) => row.map(escapeCsvValue).join(',')),
    ].join('\r\n');

    const filename = `${event.slug}-registrations.csv`;

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${filename}"`
    );

    res.status(200).send('\uFEFF' + csv);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerParticipant,
  getPublicEventDetails,
  getEventRegistrations,
  getRegistrationDetails,
  cancelRegistration,
  exportEventRegistrations,
};
