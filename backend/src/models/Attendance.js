import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
  {
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: true,
      index: true,
    },

    subscription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subscription",
      required: true,
    },

    checkIn: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },

    checkOut: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: [
        "checked_in",
        "checked_out",
      ],
      default: "checked_in",
      index: true,
    },

    checkInMethod: {
      type: String,
      enum: [
        "reception",
        "qr_code",
        "manual",
      ],
      default: "reception",
    },

    checkInBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    checkOutBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);


// Prevent duplicate active check-ins
attendanceSchema.index(
  {
    member: 1,
    status: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      status: "checked_in",
    },
  }
);


const Attendance =
  mongoose.models.Attendance ||
  mongoose.model(
    "Attendance",
    attendanceSchema
  );

export default Attendance;