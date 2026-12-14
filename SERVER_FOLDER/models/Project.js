const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 120,
    },
    description: {
      type: String,
      default: '',
      maxlength: 2000,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    members: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
      ],
      default: [],
      validate: {
        validator(members) {
          const memberIds = members.map((member) => member.toString());
          return (
            new Set(memberIds).size === memberIds.length &&
            !memberIds.includes(this.owner?.toString())
          );
        },
        message: 'Members must be unique and must not include the owner.',
      },
    },
  },
  {
    timestamps: true,
    collection: 'projects',
  }
);

projectSchema.index({ members: 1 });

module.exports = mongoose.models.Project || mongoose.model('Project', projectSchema);
