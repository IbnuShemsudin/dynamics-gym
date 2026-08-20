import express from "express";

import {
  getMemberAnalytics,
  getRevenueAnalytics,
  getAttendanceAnalytics,
  getSubscriptionAnalytics,
  getTrainerAnalytics,
  getExpiringMemberships,
  getExpiredMemberships,
  getRecentActivity,
} from "../controllers/analyticsController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireRole,
} from "../middleware/roleMiddleware.js";


const router =
  express.Router();


router.get(
  "/members",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  getMemberAnalytics
);

router.get(
  "/revenue",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  getRevenueAnalytics
);

router.get(
  "/attendance",
  protect,

  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),

  getAttendanceAnalytics
);

router.get(
  "/subscriptions",
  protect,

  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),

  getSubscriptionAnalytics
);

router.get(
  "/trainers",
  protect,

  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),

  getTrainerAnalytics
);

router.get(
  "/memberships/expiring",
  protect,

  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),

  getExpiringMemberships
);

router.get(
  "/memberships/expired",
  protect,

  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),

  getExpiredMemberships
);

router.get(
  "/activity",
  protect,

  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),

  getRecentActivity
);
export default router;