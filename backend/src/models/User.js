import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    lastName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
      maxlength: 20,
      default: "",
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },

    role: {
      type: String,
      enum: [
        "admin",
        "manager",
        "receptionist",
        "trainer",
        "member",
      ],
      default: "member",
    },

    profileImage: {
      type: String,
      default: "",
    },

    notificationPreferences: {
      type: Object,
      default: {
        push: true,
        membershipExpiry: true,
        payment: true,
        attendance: false,
        training: true,
        announcements: true,
      },
    },

    appearance: {
      type: String,
      enum: ["dark", "light", "system"],
      default: "dark",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    lastLogin: {
      type: Date,
      default: null,
    },

    refreshToken: {
      type: String,
      select: false,
      default: null,
    },

    passwordChangedAt: {
      type: Date,
      default: null,
    },

    loginAttempts: {
      type: Number,
      default: 0,
    },

    lockedUntil: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({
  role: 1,
});

userSchema.index({
  isActive: 1,
});

const User =
  mongoose.models.User ||
  mongoose.model("User", userSchema);

export default User;