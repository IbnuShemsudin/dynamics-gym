import mongoose from "mongoose";

const emergencyContactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    relationship: {
      type: String,
      trim: true,
      maxlength: 50,
    },

    phone: {
      type: String,
      trim: true,
      maxlength: 30,
    },
  },
  {
    _id: false,
  }
);


const fitnessProfileSchema = new mongoose.Schema(
  {
    goal: {
      type: String,
      enum: [
        "weight_loss",
        "muscle_gain",
        "strength",
        "fitness",
        "bodybuilding",
        "general_health",
        "other",
      ],
      default: "fitness",
    },

    height: {
      type: Number,
      min: 0,
    },

    weight: {
      type: Number,
      min: 0,
    },

    medicalNotes: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    trainerNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
  },
  {
    _id: false,
  }
);


const memberSchema = new mongoose.Schema(
  {
    // ---------------------------------
    // Connected User Account
    // ---------------------------------
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },

    // ---------------------------------
    // Member Number
    // ---------------------------------
    memberNumber: {
      type: String,
      unique: true,
      index: true,
      required: true,
    },

    // ---------------------------------
    // Personal Information
    // ---------------------------------
    dateOfBirth: {
      type: Date,
    },

    gender: {
      type: String,
      enum: [
        "male",
        "female",
        "other",
        "prefer_not_to_say",
      ],
    },

    address: {
      type: String,
      trim: true,
      maxlength: 300,
    },

    city: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    // ---------------------------------
    // Emergency Contact
    // ---------------------------------
    emergencyContact: {
      type: emergencyContactSchema,
      default: undefined,
    },

    // ---------------------------------
    // Fitness Information
    // ---------------------------------
    fitnessProfile: {
      type: fitnessProfileSchema,
      default: undefined,
    },

    // ---------------------------------
    // Member Status
    // ---------------------------------
    status: {
      type: String,
      enum: [
        "active",
        "inactive",
        "suspended",
        "expired",
      ],
      default: "active",
      index: true,
    },

    // ---------------------------------
    // Join Date
    // ---------------------------------
    joinedAt: {
      type: Date,
      default: Date.now,
    },

    // ---------------------------------
    // Last Gym Visit
    // ---------------------------------
    lastVisit: {
      type: Date,
      default: null,
    },

    // ---------------------------------
    // Profile Image
    // ---------------------------------
    profileImage: {
      type: String,
      default: "",
    },

    // ---------------------------------
    // Internal Notes
    // ---------------------------------
    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
    },

    // ---------------------------------
    // Soft Delete
    // ---------------------------------
    isArchived: {
      type: Boolean,
      default: false,
      index: true,
    },

    archivedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);


// ---------------------------------
// Useful indexes
// ---------------------------------

memberSchema.index({
  status: 1,
  isArchived: 1,
});

memberSchema.index({
  joinedAt: -1,
});


// ---------------------------------
// Export
// ---------------------------------

const Member =
  mongoose.models.Member ||
  mongoose.model("Member", memberSchema);

export default Member;