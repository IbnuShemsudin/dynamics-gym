import mongoose from "mongoose";

const trainerAssignmentSchema =
  new mongoose.Schema(
    {
      // ---------------------------------
      // Member
      // ---------------------------------
      member: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Member",
        required: true,
        index: true,
      },

      // ---------------------------------
      // Trainer
      // ---------------------------------
      trainer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Trainer",
        required: true,
        index: true,
      },

      // ---------------------------------
      // Assignment Details
      // ---------------------------------
      goal: {
        type: String,
        enum: [
          "weight_loss",
          "muscle_gain",
          "strength",
          "fitness",
          "bodybuilding",
          "general_health",
          "rehabilitation",
          "other",
        ],
        default: "fitness",
      },

      startDate: {
        type: Date,
        default: Date.now,
      },

      endDate: {
        type: Date,
        default: null,
      },

      status: {
        type: String,
        enum: [
          "active",
          "completed",
          "cancelled",
        ],
        default: "active",
        index: true,
      },

      notes: {
        type: String,
        trim: true,
        maxlength: 2000,
      },

      assignedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    },
    {
      timestamps: true,
    }
  );


// ---------------------------------
// Useful indexes
// ---------------------------------

trainerAssignmentSchema.index({
  member: 1,
  status: 1,
});

trainerAssignmentSchema.index({
  trainer: 1,
  status: 1,
});


// ---------------------------------
// Export
// ---------------------------------

const TrainerAssignment =
  mongoose.models.TrainerAssignment ||
  mongoose.model(
    "TrainerAssignment",
    trainerAssignmentSchema
  );

export default TrainerAssignment;