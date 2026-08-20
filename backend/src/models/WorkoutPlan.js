import mongoose from "mongoose";

const workoutPlanSchema = new mongoose.Schema(
  {
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: true,
    },

    trainer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trainer",
      default: null,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    goal: {
      type: String,
      enum: [
        "weight_loss",
        "muscle_gain",
        "strength",
        "endurance",
        "general_fitness",
        "rehabilitation",
        "other",
      ],
      default: "general_fitness",
    },

    description: {
      type: String,
      maxlength: 2000,
      default: "",
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: [
        "draft",
        "active",
        "completed",
        "cancelled",
      ],
      default: "draft",
    },
  },
  {
    timestamps: true,
  }
);

workoutPlanSchema.index({
  member: 1,
  status: 1,
});

workoutPlanSchema.index({
  trainer: 1,
});

const WorkoutPlan = 
  mongoose.models.WorkoutPlan ||
  mongoose.model(
  "WorkoutPlan",
  workoutPlanSchema
);

export default WorkoutPlan;