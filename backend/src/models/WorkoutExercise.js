import mongoose from "mongoose";

const workoutExerciseSchema = new mongoose.Schema(
  {
    workoutPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkoutPlan",
      required: true,
    },

    exercise: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exercise",
      required: true,
    },

    day: {
      type: Number,
      required: true,
      min: 1,
    },

    order: {
      type: Number,
      default: 0,
    },

    sets: {
      type: Number,
      min: 1,
      default: 3,
    },

    reps: {
      type: String,
      default: "10",
    },

    weight: {
      type: Number,
      default: 0,
    },

    durationSeconds: {
      type: Number,
      default: 0,
    },

    restSeconds: {
      type: Number,
      default: 60,
    },

    notes: {
      type: String,
      maxlength: 1000,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

workoutExerciseSchema.index({
  workoutPlan: 1,
  day: 1,
});

const WorkoutExercise =
   mongoose.models.WorkoutExercise ||
   mongoose.model(
  "WorkoutExercise",
  workoutExerciseSchema
);


export default WorkoutExercise;