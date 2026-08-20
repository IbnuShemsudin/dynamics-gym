import mongoose from "mongoose";

const exerciseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 150,
    },

    category: {
      type: String,
      enum: [
        "chest",
        "back",
        "shoulders",
        "arms",
        "legs",
        "core",
        "cardio",
        "full_body",
        "mobility",
        "other",
      ],
      default: "other",
    },

    muscleGroups: [
      {
        type: String,
        trim: true,
      },
    ],

    equipment: [
      {
        type: String,
        trim: true,
      },
    ],

    instructions: {
      type: String,
      maxlength: 3000,
      default: "",
    },

    videoUrl: {
      type: String,
      default: "",
    },

    imageUrl: {
      type: String,
      default: "",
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

exerciseSchema.index({
  category: 1,
});

exerciseSchema.index({
  isActive: 1,
});

const Exercise = mongoose.models.Exercise ||
  mongoose.model(
  "Exercise",
  exerciseSchema
);

export default Exercise;