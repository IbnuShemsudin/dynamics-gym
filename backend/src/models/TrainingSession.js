import mongoose from "mongoose";

const trainingSessionSchema = new mongoose.Schema(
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
    // Trainer Assignment
    // ---------------------------------
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TrainerAssignment",
      required: true,
      index: true,
    },

    // ---------------------------------
    // Session Information
    // ---------------------------------
    sessionType: {
      type: String,
      enum: [
        "personal_training",
        "strength",
        "cardio",
        "weight_loss",
        "bodybuilding",
        "rehabilitation",
        "fitness_assessment",
        "other",
      ],
      default: "personal_training",
    },

    title: {
      type: String,
      trim: true,
      maxlength: 200,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    // ---------------------------------
    // Schedule
    // ---------------------------------
    date: {
      type: Date,
      required: true,
      index: true,
    },

    startTime: {
      type: String,
      required: true,
      trim: true,
    },

    endTime: {
      type: String,
      required: true,
      trim: true,
    },

    durationMinutes: {
      type: Number,
      min: 1,
      default: 60,
    },

    // ---------------------------------
    // Session Status
    // ---------------------------------
    status: {
      type: String,
      enum: [
        "scheduled",
        "confirmed",
        "completed",
        "cancelled",
        "no_show",
      ],
      default: "scheduled",
      index: true,
    },

    // ---------------------------------
    // Notes
    // ---------------------------------
    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
    },

    trainerFeedback: {
      type: String,
      trim: true,
      maxlength: 3000,
    },

    // ---------------------------------
    // Cancellation
    // ---------------------------------
    cancelledAt: {
      type: Date,
      default: null,
    },

    cancellationReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    // ---------------------------------
    // Created By
    // ---------------------------------
    createdBy: {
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
// Indexes
// ---------------------------------

trainingSessionSchema.index({
  trainer: 1,
  date: 1,
  status: 1,
});

trainingSessionSchema.index({
  member: 1,
  date: 1,
  status: 1,
});


// ---------------------------------
// Export
// ---------------------------------

const TrainingSession =
  mongoose.models.TrainingSession ||
  mongoose.model(
    "TrainingSession",
    trainingSessionSchema
  );

export default TrainingSession;