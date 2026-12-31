import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import User from "../models/User.js";

dotenv.config();

const createAdmin = async () => {
  try {
    const email = (
      process.env.ADMIN_EMAIL ||
      "admin@dynamicsgym.local"
    )
      .trim()
      .toLowerCase();

    const password = process.env.ADMIN_PASSWORD;

    if (!password || password.length < 8) {
      console.error(
        "ADMIN_PASSWORD environment variable is required (at least 8 characters)."
      );
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("Connected to MongoDB.");

    const existingAdmin = await User.findOne({
      email,
    });

    if (existingAdmin) {
      console.log("Admin account already exists.");
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash(
      password,
      12
    );

    const admin = await User.create({
      firstName: "Dynamics",
      lastName: "Administrator",
      email,
      password: hashedPassword,
      role: "admin",
      isActive: true,
      isEmailVerified: true,
    });

    console.log(`
========================================
DYNAMICS GYM ADMIN CREATED
========================================

Email:
${admin.email}

Role:
${admin.role}

========================================
CHANGE THIS PASSWORD AFTER FIRST LOGIN
========================================
    `);

    process.exit(0);
  } catch (error) {
    console.error("Failed to create admin:", error);
    process.exit(1);
  }
};

createAdmin();