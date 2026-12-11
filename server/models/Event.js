
const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    // Organization that owns this event
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },

    // Basic event information
    name: {
      type: String,
      required: [true, 'Event name is required'],
      trim: true,
      maxlength: 150,
    },

    slug: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
      maxlength: 5000,
    },

    category: {
      type: String,
      required: [true, 'Event category is required'],
      trim: true,
    },

    // Schedule
    startDate: {
      type: Date,
      required: [true, 'Event start date is required'],
    },

    endDate: {
      type: Date,
      required: [true, 'Event end date is required'],
    },

    startTime: {
      type: String,
      required: [true, 'Event start time is required'],
    },

    endTime: {
      type: String,
      required: [true, 'Event end time is required'],
    },

    // Venue information
    eventType: {
      type: String,
      enum: ['online', 'offline'],
      required: true,
    },

    venue: {
      type: String,
      trim: true,
      default: '',
    },

    onlineLink: {
      type: String,
      trim: true,
      default: '',
    },

    // Organizer information
    organizerName: {
      type: String,
      required: true,
      trim: true,
    },

    contactEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    contactPhone: {
      type: String,
      required: true,
      trim: true,
    },

    // Event media
    bannerImage: {
      type: String,
      default: '',
    },

    // Publishing controls
    status: {
      type: String,
      enum: ['draft', 'published', 'closed', 'cancelled'],
      default: 'draft',
    },

    // Landing page builder configuration
    landingPage: {
      heading: { type: String, default: '' },
      subheading: { type: String, default: '' },
      highlights: [{ type: String }],
      sections: [
        {
          sectionType: {
            type: String,
            enum: [
              'about',
              'schedule',
              'speakers',
              'sponsors',
              'venue',
              'faqs',
              'contact',
            ],
          },
          title: String,
          content: String,
          isVisible: { type: Boolean, default: true },
          order: { type: Number, default: 0 },
        },
      ],
      theme: {
        primaryColor: { type: String, default: '#6366f1' },
        secondaryColor: { type: String, default: '#0f172a' },
        fontFamily: { type: String, default: 'Inter' },
      },
    },

    // Dynamic registration form definitions
    registrationForm: {
      fields: [
        {
          label: { type: String, required: true },
          fieldName: { type: String, required: true },
          fieldType: {
            type: String,
            enum: [
              'text',
              'textarea',
              'email',
              'phone',
              'number',
              'dropdown',
              'radio',
              'checkbox',
              'date',
            ],
            required: true,
          },
          isRequired: { type: Boolean, default: false },
          options: [{ type: String }],
          order: { type: Number, default: 0 },
        },
      ],
    },
  },
  {
    timestamps: true,
  }
);

// Validate that end date is not before start date
eventSchema.pre('validate', function () {
  if (this.startDate && this.endDate && this.endDate < this.startDate) {
    this.invalidate('endDate', 'End date cannot be before start date');
  }
});

module.exports = mongoose.model('Event', eventSchema);
