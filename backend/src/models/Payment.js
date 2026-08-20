import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    // -----------------------------------------
    // MEMBER
    // -----------------------------------------

    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Member",
      required: true,
      index: true,
    },

    // -----------------------------------------
    // SUBSCRIPTION
    // -----------------------------------------

    subscription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subscription",
      required: true,
      index: true,
    },

    // -----------------------------------------
    // AMOUNT
    // -----------------------------------------

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    // -----------------------------------------
    // CURRENCY
    // -----------------------------------------

    currency: {
      type: String,
      default: "ETB",
      uppercase: true,
      trim: true,
    },

    // -----------------------------------------
    // PAYMENT METHOD
    // -----------------------------------------

    method: {
      type: String,
      enum: [
        "cash",
        "bank_transfer",
        "telebirr",
        "cbe_birr",
        "card",
        "other",
      ],
      required: true,
    },

    // -----------------------------------------
    // STATUS
    // -----------------------------------------

    status: {
      type: String,
      enum: [
        "pending",
        "completed",
        "failed",
        "refunded",
        "cancelled",
        "rejected",
      ],
      default: "pending",
      index: true,
    },

    // -----------------------------------------
    // REFERENCE
    // -----------------------------------------

    reference: {
      type: String,
      trim: true,
      default: "",
      index: true,
    },

    // -----------------------------------------
    // PAYMENT PROOF
    // -----------------------------------------

    proofImage: {
      type: String,
      trim: true,
      default: "",
    },

    proofPublicId: {
      type: String,
      trim: true,
      default: "",
    },

    // -----------------------------------------
    // PAYMENT DATE
    // -----------------------------------------

    paymentDate: {
      type: Date,
      default: Date.now,
    },

    // -----------------------------------------
    // SUBMITTED DATE
    // -----------------------------------------

    submittedAt: {
      type: Date,
      default: Date.now,
    },

    // -----------------------------------------
    // REVIEW
    // -----------------------------------------

    reviewedAt: {
      type: Date,
      default: null,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // -----------------------------------------
    // REJECTION
    // -----------------------------------------

    rejectionReason: {
      type: String,
      trim: true,
      default: "",
    },

    // -----------------------------------------
    // RECEIVED BY
    // -----------------------------------------

    receivedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // -----------------------------------------
    // NOTES
    // -----------------------------------------

    notes: {
      type: String,
      trim: true,
      default: "",
    },

    // -----------------------------------------
    // REFUND
    // -----------------------------------------

    refundAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    refundedAt: {
      type: Date,
      default: null,
    },

    refundReason: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Prevent OverwriteModelError
const Payment =
  mongoose.models.Payment ||
  mongoose.model(
    "Payment",
    paymentSchema
  );

export default Payment;