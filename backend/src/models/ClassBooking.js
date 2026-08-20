import mongoose from "mongoose";

const classBookingSchema = new mongoose.Schema(
  {
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: true,
    },

    gymClass: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GymClass",
      required: true,
    },

    bookingDate: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "booked",
        "attended",
        "cancelled",
        "no_show",
      ],
      default: "booked",
    },

    bookedAt: {
      type: Date,
      default: Date.now,
    },

    cancelledAt: {
      type: Date,
      default: null,
    },

    notes: {
      type: String,
      maxlength: 500,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

classBookingSchema.index({
  member: 1,
  bookingDate: -1,
});

classBookingSchema.index({
  gymClass: 1,
  bookingDate: 1,
});

classBookingSchema.index(
  {
    member: 1,
    gymClass: 1,
    bookingDate: 1,
  },
  {
    unique: true,
  }
);

const ClassBooking = mongoose.models.ClassBooking ||
mongoose.model(
  "ClassBooking",
  classBookingSchema
);

export default ClassBooking;