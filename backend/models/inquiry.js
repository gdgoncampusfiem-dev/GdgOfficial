const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema(
  {
    organization: {
      type: String,
      required: true,
      trim: true,
    },
    organizationType: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    website: {
      type: String,
      default: '',
      trim: true,
    },
    referenceId: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['NEW', 'UNDER_REVIEW', 'CONTACTED', 'CONFIRMED', 'DECLINED'],
      default: 'NEW',
    },
    internalNote: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { timestamps: true }
);

inquirySchema.index({ status: 1, createdAt: -1 });
inquirySchema.index({ createdAt: -1 });

const Inquiry = mongoose.models.Inquiry || mongoose.model('Inquiry', inquirySchema);

module.exports = Inquiry;
