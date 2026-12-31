const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      default: 'Untitled Event',
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    image: {
      type: String,
      default: '',
      trim: true,
    },
    date: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
    },
    addedBy: {
      type: String,
      default: '',
      trim: true,
      lowercase: true,
    },
  },
  { timestamps: true }
);

eventSchema.index({ status: 1, createdAt: -1 });
eventSchema.index({ createdAt: -1 });

const Event = mongoose.models.Event || mongoose.model('Event', eventSchema);

module.exports = Event;
