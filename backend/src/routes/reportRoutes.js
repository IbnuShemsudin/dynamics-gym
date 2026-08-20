import express from "express";

import {
  getReportOverview,
} from "../controllers/reportController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireRole,
} from "../middleware/roleMiddleware.js";

const router = express.Router();


// ============================================================
// REPORT OVERVIEW
// ============================================================

router.get(
  "/overview",
  protect,
  requireRole(
    "admin",
    "manager"
  ),
  getReportOverview
);


export default router;