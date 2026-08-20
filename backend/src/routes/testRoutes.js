import express from "express";
import User from "../models/User.js";

const router = express.Router();

router.post("/user", async (req, res) => {
  try {
    const user = await User.create({
      firstName: "Dynamics",
      lastName: "Admin",
      email: `test-${Date.now()}@dynamicsgym.local`,
      password: "temporary-password",
      role: "admin",
    });

    res.status(201).json({
      success: true,
      message: "Test user created",
      data: user,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;