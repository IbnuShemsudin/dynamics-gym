import express from "express";

import { protect } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get(
  "/profile",
  protect,
  (req, res) => {
    res.json({
      success: true,
      message: "Authenticated user profile.",
      data: {
        id: req.user._id,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        email: req.user.email,
        role: req.user.role,
      },
    });
  }
);

router.get(
  "/admin-only",
  protect,
  requireRole("admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome to the admin area.",
      user: req.user.email,
    });
  }
);

router.get(
  "/management",
  protect,
  requireRole("admin", "manager"),
  (req, res) => {
    res.json({
      success: true,
      message: "Management access granted.",
      user: req.user.email,
      role: req.user.role,
    });
  }
);

export default router;