import mongoose from "mongoose";

const gymClassSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    trainer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trainer",
      required: true,
    },

    category: {
      type: String,
      enum: [
        "strength",
        "cardio",
        "yoga",
        "hiit",
        "crossfit",
        "zumba",
        "boxing",
        "aerobics",
        "other",
      ],
      default: "other",
    },

    capacity: {
      type: Number,
      required: true,
      min: 1,
      default: 20,
    },

    durationMinutes: {
      type: Number,
      required: true,
      min: 10,
      default: 60,
    },

    location: {
      type: String,
      trim: true,
      default: "Main Gym",
    },

    schedule: {
      dayOfWeek: {
        type: Number,
        min: 0,
        max: 6,
        required: true,
      },

      startTime: {
        type: String,
        required: true,
      },

      endTime: {
        type: String,
        required: true,
      },
    },

    price: {
      type: Number,
      min: 0,
      default: 0,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

gymClassSchema.index({
  trainer: 1,
});

gymClassSchema.index({
  "schedule.dayOfWeek": 1,
});

gymClassSchema.index({
  isActive: 1,
});

const GymClass = mongoose.models.GymClass ||
mongoose.model(
  "GymClass",
  gymClassSchema
);

export default GymClass;