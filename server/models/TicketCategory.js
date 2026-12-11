
const mongoose = require('mongoose');

const ticketCategorySchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: [true, 'Ticket category name is required'],
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },

    capacity: {
      type: Number,
      required: [true, 'Ticket capacity is required'],
      min: [1, 'Capacity must be at least 1'],
    },

    registeredCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    registrationStartDate: {
      type: Date,
      required: true,
    },

    registrationEndDate: {
      type: Date,
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Calculate remaining seats whenever needed.
ticketCategorySchema.virtual('remainingSeats').get(function () {
  return Math.max(0, this.capacity - this.registeredCount);
});

ticketCategorySchema.set('toJSON', { virtuals: true });
ticketCategorySchema.set('toObject', { virtuals: true });

ticketCategorySchema.pre('validate', function () {
  if (
    this.registrationStartDate &&
    this.registrationEndDate &&
    this.registrationEndDate < this.registrationStartDate
  ) {
    this.invalidate(
      'registrationEndDate',
      'Registration end date cannot be before start date'
    );
  }

  if (this.registeredCount > this.capacity) {
    this.invalidate(
      'capacity',
      'Capacity cannot be less than already registered participants'
    );
  }
});

module.exports = mongoose.model('TicketCategory', ticketCategorySchema);
