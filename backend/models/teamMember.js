const mongoose = require('mongoose');

const teamMemberSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: [
        'Faculty Coordinator',
        'Organizer',
        'Tech',
        'Graphics',
        'PR & Outreach',
        'Event Management',
      ],
      required: true,
    },
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
    instagramUrl: {
      type: String,
      default: '',
      trim: true,
    },
    linkedinUrl: {
      type: String,
      default: '',
      trim: true,
    },
    githubUrl: {
      type: String,
      default: '',
      trim: true,
    },
    intro: {
      type: String,
      default: '',
      trim: true,
    },
    accentColor: {
      type: String,
      enum: ['blue', 'red', 'yellow', 'green'],
      default: 'blue',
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

teamMemberSchema.index({ createdAt: -1 });

const TeamMember =
  mongoose.models.TeamMember || mongoose.model('TeamMember', teamMemberSchema);

module.exports = TeamMember;
