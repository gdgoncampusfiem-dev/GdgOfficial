const mongoose = require('mongoose');

const statItemSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    value: { type: Number, required: true, min: 0 },
    suffix: { type: String, default: '', trim: true },
    prefix: { type: String, default: '', trim: true },
    verificationNote: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const domainConfigSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    technologies: { type: [String], default: [] },
  },
  { _id: false }
);

const siteConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'chapter',
      trim: true,
    },
    stats: {
      type: [statItemSchema],
      default: [],
    },
    domains: {
      type: [domainConfigSchema],
      default: [],
    },
    updatedBy: {
      type: String,
      default: '',
      trim: true,
      lowercase: true,
    },
  },
  { timestamps: true }
);

const SiteConfig =
  mongoose.models.SiteConfig || mongoose.model('SiteConfig', siteConfigSchema);

module.exports = SiteConfig;
