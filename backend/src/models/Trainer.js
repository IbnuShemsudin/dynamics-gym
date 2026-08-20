import mongoose from "mongoose";

const scheduleDaySchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: [
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
        "sunday",
      ],
      required: true,
    },

    enabled: {
      type: Boolean,
      default: true,
    },

    startTime: {
      type: String,
      default: "08:00",
    },

    endTime: {
      type: String,
      default: "17:00",
    },
  },
  {
    _id: false,
  }
);

const trainerSchema = new mongoose.Schema(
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
    // Trainer Number
    // ---------------------------------
    trainerNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    // ---------------------------------
    // Professional Information
    // ---------------------------------
    specialization: {
      type: String,
      trim: true,
      maxlength: 200,
    },

    certifications: [
      {
        type: String,
        trim: true,
        maxlength: 200,
      },
    ],

    experienceYears: {
      type: Number,
      min: 0,
      default: 0,
    },

    bio: {
      type: String,
      trim: true,
      maxlength: 2000,
    },

    // ---------------------------------
    // Contact Information
    // ---------------------------------
    phone: {
      type: String,
      trim: true,
      maxlength: 30,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
    },

// schedule//


    schedule: {
  type: [scheduleDaySchema],
  default: [
    {
      day: "monday",
      enabled: true,
      startTime: "08:00",
      endTime: "17:00",
    },
    {
      day: "tuesday",
      enabled: true,
      startTime: "08:00",
      endTime: "17:00",
    },
    {
      day: "wednesday",
      enabled: true,
      startTime: "08:00",
      endTime: "17:00",
    },
    {
      day: "thursday",
      enabled: true,
      startTime: "08:00",
      endTime: "17:00",
    },
    {
      day: "friday",
      enabled: true,
      startTime: "08:00",
      endTime: "17:00",
    },
    {
      day: "saturday",
      enabled: true,
      startTime: "09:00",
      endTime: "13:00",
    },
    {
      day: "sunday",
      enabled: false,
      startTime: "00:00",
      endTime: "00:00",
    },
  ],
},
    // ---------------------------------
    // Availability
    // ---------------------------------
    availability: {
      type: String,
      enum: [
        "available",
        "busy",
        "off",
        "on_leave",
      ],
      default: "available",
      index: true,
    },

    // ---------------------------------
    // Employment
    // ---------------------------------
    employmentType: {
      type: String,
      enum: [
        "full_time",
        "part_time",
        "contract",
      ],
      default: "full_time",
    },

    hireDate: {
      type: Date,
    },

    // ---------------------------------
    // Salary / Commission
    // ---------------------------------
    compensationType: {
      type: String,
      enum: [
        "salary",
        "commission",
        "hybrid",
      ],
      default: "salary",
    },

    // ---------------------------------
    // Profile
    // ---------------------------------
    profileImage: {
      type: String,
      default: "",
    },

    // ---------------------------------
    // Status
    // ---------------------------------
    status: {
      type: String,
      enum: [
        "active",
        "inactive",
        "suspended",
      ],
      default: "active",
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
  },
  {
    timestamps: true,
  }
);


// ---------------------------------
// Indexes
// ---------------------------------

trainerSchema.index({
  status: 1,
  availability: 1,
});


// ---------------------------------
// Export
// ---------------------------------

const Trainer =
  mongoose.models.Trainer ||
  mongoose.model(
    "Trainer",
    trainerSchema
  );

export default Trainer;