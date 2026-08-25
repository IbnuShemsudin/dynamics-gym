import express from "express";

import { protect } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

import {
  getProfile,
  updateProfile,
} from "../controllers/userController.js";

const router = express.Router();

/*
|--------------------------------------------------------------------------
| MY PROFILE
|--------------------------------------------------------------------------
*/

router.get("/profile", protect, getProfile);

router.patch("/profile", protect, updateProfile);

/*
|--------------------------------------------------------------------------
| ADMIN TEST
|--------------------------------------------------------------------------
*/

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

/*
|--------------------------------------------------------------------------
| MANAGEMENT TEST
|--------------------------------------------------------------------------
*/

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