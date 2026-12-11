
const Event = require('../models/Event');

// Generate a URL-friendly slug
const generateSlug = (name) => {
  const uniquePart = `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;

  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  return `${slug}-${uniquePart}`;
};

// Create event
const createEvent = async (req, res, next) => {
  try {
    const {
      name,
      description,
      category,
      startDate,
      endDate,
      startTime,
      endTime,
      eventType,
      venue,
      onlineLink,
      organizerName,
      contactEmail,
      contactPhone,
      bannerImage,
    } = req.body;

    const event = await Event.create({
      organizationId: req.organization._id,
      name,
      slug: generateSlug(name),
      description,
      category,
      startDate,
      endDate,
      startTime,
      endTime,
      eventType,
      venue,
      onlineLink,
      organizerName,
      contactEmail,
      contactPhone,
      bannerImage,
    });

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      event,
    });
  } catch (error) {
    next(error);
  }
};

// Get all events belonging to logged-in organization
const getOrganizationEvents = async (req, res, next) => {
  try {
    const events = await Event.find({
      organizationId: req.organization._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    next(error);
  }
};

// Get one event belonging to logged-in organization
const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findOne({
      _id: req.params.id,
      organizationId: req.organization._id,
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    res.status(200).json({
      success: true,
      event,
    });
  } catch (error) {
    next(error);
  }
};

// Update event
const updateEvent = async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'description',
      'category',
      'startDate',
      'endDate',
      'startTime',
      'endTime',
      'eventType',
      'venue',
      'onlineLink',
      'organizerName',
      'contactEmail',
      'contactPhone',
      'bannerImage',
      'landingPage',
      'registrationForm',
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const event = await Event.findOneAndUpdate(
      {
        _id: req.params.id,
        organizationId: req.organization._id,
      },
      { $set: updates },
      {
        returnDocument: 'after',
        runValidators: true,
      }
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      event,
    });
  } catch (error) {
    next(error);
  }
};

// Delete event
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findOneAndDelete({
      _id: req.params.id,
      organizationId: req.organization._id,
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Publish event
const publishEvent = async (req, res, next) => {
  try {
    const event = await Event.findOneAndUpdate(
      {
        _id: req.params.id,
        organizationId: req.organization._id,
      },
      { status: 'published' },
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Event published successfully',
      event,
    });
  } catch (error) {
    next(error);
  }
};

// Close event
const closeEvent = async (req, res, next) => {
  try {
    const event = await Event.findOneAndUpdate(
      {
        _id: req.params.id,
        organizationId: req.organization._id,
      },
      { status: 'closed' },
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Event closed successfully',
      event,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createEvent,
  getOrganizationEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  publishEvent,
  closeEvent,
};
