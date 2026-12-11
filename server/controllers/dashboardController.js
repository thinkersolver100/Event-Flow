
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const TicketCategory = require('../models/TicketCategory');

// Get dashboard statistics for the logged-in organization
const getDashboardStats = async (req, res, next) => {
  try {
    const organizationId = req.organization._id;
    const now = new Date();

    // Find only this organization's events
    const events = await Event.find({ organizationId })
      .select('name slug startDate endDate status category venue eventType')
      .sort({ startDate: 1 });

    const eventIds = events.map((event) => event._id);

    // Count registrations belonging to this organization's events
    const totalRegistrations = await Registration.countDocuments({
      eventId: { $in: eventIds },
      status: 'confirmed',
    });

    // Calculate event statistics
    const totalEvents = events.length;

    const activeEvents = events.filter(
      (event) => event.status === 'published'
    ).length;

    const upcomingEvents = events.filter(
      (event) =>
        event.status === 'published' &&
        new Date(event.startDate) >= now
    );

    const pastEvents = events.filter(
      (event) => new Date(event.endDate) < now
    );

    // Get ticket category statistics
    const ticketCategories = await TicketCategory.find({
      eventId: { $in: eventIds },
    }).select('eventId name capacity registeredCount');

    const totalCapacity = ticketCategories.reduce(
      (total, category) => total + category.capacity,
      0
    );

    const totalRegisteredSeats = ticketCategories.reduce(
      (total, category) => total + category.registeredCount,
      0
    );

    // Get recent registrations
    const recentRegistrations = await Registration.find({
      eventId: { $in: eventIds },
    })
      .populate('eventId', 'name')
      .populate('ticketCategoryId', 'name capacity registeredCount')
      .sort({ createdAt: -1 })
      .limit(5)
      .select(
        'registrationId participantName participantEmail participantPhone status createdAt eventId ticketCategoryId'
      );

    res.status(200).json({
      success: true,
      stats: {
        totalEvents,
        activeEvents,
        totalRegistrations,
        upcomingEvents: upcomingEvents.length,
        pastEvents: pastEvents.length,
        totalCapacity,
        totalRegisteredSeats,
        remainingSeats: Math.max(0, totalCapacity - totalRegisteredSeats),
      },
      upcomingEvents,
      pastEvents,
      recentRegistrations,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
};
