import mongoose from "mongoose";

const membershipPlanSchema =
  new mongoose.Schema(
    {
      name: {
        type: String,
        required: true,
        trim: true,
        unique: true,
      },

      description: {
        type: String,
        trim: true,
        default: "",
      },

      duration: {
        type: Number,
        required: true,
        min: 1,
      },

      durationUnit: {
        type: String,
        enum: [
          "day",
          "week",
          "month",
          "year",
        ],
        default: "month",
      },

      price: {
        type: Number,
        required: true,
        min: 0,
      },

      currency: {
        type: String,
        default: "ETB",
        uppercase: true,
        trim: true,
      },

      features: [
        {
          type: String,
          trim: true,
        },
      ],

      isActive: {
        type: Boolean,
        default: true,
      },

      isArchived: {
        type: Boolean,
        default: false,
      },
    },
    {
      timestamps: true,
    }
  );

const MembershipPlan =
  mongoose.models.MembershipPlan ||
  mongoose.model(
    "MembershipPlan",
    membershipPlanSchema
  );

export default MembershipPlan;