import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    category: {
      type: String,
      enum: [
        "rent",
        "utilities",
        "equipment",
        "maintenance",
        "salary",
        "marketing",
        "supplies",
        "other",
      ],
      default: "other",
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    currency: {
      type: String,
      default: "ETB",
      uppercase: true,
    },

    expenseDate: {
      type: Date,
      default: Date.now,
    },

    paymentMethod: {
      type: String,
      enum: [
        "cash",
        "bank_transfer",
        "card",
        "other",
      ],
      default: "cash",
    },

    description: {
      type: String,
      maxlength: 1000,
      default: "",
    },

    receiptUrl: {
      type: String,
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

expenseSchema.index({
  expenseDate: -1,
});

expenseSchema.index({
  category: 1,
});

const Expense = mongoose.models.Expense ||
   mongoose.model(
  "Expense",
  expenseSchema
);

export default Expense;