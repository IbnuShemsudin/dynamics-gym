import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "./src/models/User.js";

dotenv.config();

const resetPassword = async () => {
  try {
    const email = (
      process.env.ADMIN_EMAIL ||
      "admin@dynamicsgym.local"
    )
      .trim()
      .toLowerCase();

    const newPassword = process.env.ADMIN_PASSWORD;

    if (!newPassword || newPassword.length < 8) {
      console.error(
        "ADMIN_PASSWORD environment variable is required (at least 8 characters)."
      );
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected");

    const user = await User.findOne({ email });

    if (!user) {
      console.log("Admin user not found.");
      process.exit(1);
    }

    const hashedPassword = await bcrypt.hash(
      newPassword,
      12
    );

    user.password = hashedPassword;
    user.passwordChangedAt = new Date();
    user.refreshToken = null;
    user.loginAttempts = 0;
    user.lockedUntil = null;
    user.isActive = true;

    await user.save();

    console.log("");
    console.log("================================");
    console.log("ADMIN PASSWORD RESET SUCCESSFUL");
    console.log("================================");
    console.log(`Email: ${email}`);
    console.log("================================");
    console.log("");

    process.exit(0);

  } catch (error) {
    console.error(
      "Password reset error:",
      error
    );

    process.exit(1);
  }
};

resetPassword();