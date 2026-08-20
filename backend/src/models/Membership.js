import mongoose from "mongoose";

const membershipSchema = new mongoose.Schema(
  {
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: true,
    },

    plan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MembershipPlan",
      required: true,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "active",
        "expired",
        "cancelled",
        "suspended",
      ],
      default: "pending",
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
    },

    finalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    autoRenew: {
      type: Boolean,
      default: false,
    },

    notes: {
      type: String,
      maxlength: 1000,
      default: "",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

membershipSchema.index({
  member: 1,
  status: 1,
});

membershipSchema.index({
  endDate: 1,
});

membershipSchema.index({
  status: 1,
});

const Membership = 
   mongoose.models.Membership ||
   mongoose.model(
  "Membership",
  membershipSchema
);

export default Membership;