const mongoose = require('mongoose');

const galleryPhotoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    subtitle: {
      type: String,
      default: '',
      trim: true,
    },
    date: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: String,
      enum: ['devfest', 'workshops', 'hackathons', 'community'],
      default: 'community',
    },
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
    aspect: {
      type: String,
      enum: ['aspect-[3/4]', 'aspect-[4/3]', 'aspect-[16/9]', 'aspect-square'],
      default: 'aspect-[4/3]',
    },
    accentColor: {
      type: String,
      enum: ['blue', 'red', 'yellow', 'green'],
      default: 'blue',
    },
    eventName: {
      type: String,
      default: '',
      trim: true,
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

galleryPhotoSchema.index({ createdAt: -1 });

const GalleryPhoto =
  mongoose.models.GalleryPhoto || mongoose.model('GalleryPhoto', galleryPhotoSchema);

module.exports = GalleryPhoto;
