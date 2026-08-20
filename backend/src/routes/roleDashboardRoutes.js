import express from "express";

import {
  getRoleDashboard,
} from "../controllers/roleDashboardController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get(
  "/",
  protect,
  getRoleDashboard
);

export default router;