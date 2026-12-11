
const TicketCategory = require('../models/TicketCategory');
const Event = require('../models/Event');

// Create a ticket category
const createTicketCategory = async (req, res, next) => {
  try {
    const {
      name,
      description,
      capacity,
      registrationStartDate,
      registrationEndDate,
    } = req.body;

    // Verify event ownership
    const event = await Event.findOne({
      _id: req.params.eventId,
      organizationId: req.organization._id,
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    const ticketCategory = await TicketCategory.create({
      eventId: event._id,
      name,
      description,
      capacity,
      registrationStartDate,
      registrationEndDate,
    });

    res.status(201).json({
      success: true,
      message: 'Ticket category created successfully',
      ticketCategory,
    });
  } catch (error) {
    next(error);
  }
};

// Get all ticket categories for an event
const getTicketCategories = async (req, res, next) => {
  try {
    const event = await Event.findOne({
      _id: req.params.eventId,
      organizationId: req.organization._id,
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    const ticketCategories = await TicketCategory.find({
      eventId: event._id,
    }).sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      count: ticketCategories.length,
      ticketCategories,
    });
  } catch (error) {
    next(error);
  }
};

//Update Ticket Category
const updateTicketCategory = async (req, res, next) => {
  try {
    const event = await Event.findOne({
      _id: req.params.eventId,
      organizationId: req.organization._id,
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    const ticketCategory = await TicketCategory.findOne({
      _id: req.params.ticketId,
      eventId: event._id,
    });

    if (!ticketCategory) {
      return res.status(404).json({
        success: false,
        message: 'Ticket category not found',
      });
    }

    const allowedFields = [
      'name',
      'description',
      'capacity',
      'registrationStartDate',
      'registrationEndDate',
      'isActive',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        ticketCategory[field] = req.body[field];
      }
    });

    // Save runs document validation hooks.
    await ticketCategory.save();

    res.status(200).json({
      success: true,
      message: 'Ticket category updated successfully',
      ticketCategory,
    });
  } catch (error) {
    next(error);
  }
};


// Delete a ticket category
const deleteTicketCategory = async (req, res, next) => {
  try {
    const event = await Event.findOne({
      _id: req.params.eventId,
      organizationId: req.organization._id,
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    const ticketCategory = await TicketCategory.findOneAndDelete({
      _id: req.params.ticketId,
      eventId: event._id,
    });

    if (!ticketCategory) {
      return res.status(404).json({
        success: false,
        message: 'Ticket category not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Ticket category deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTicketCategory,
  getTicketCategories,
  updateTicketCategory,
  deleteTicketCategory,
};
