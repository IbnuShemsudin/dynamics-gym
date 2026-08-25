import express from "express";

import {
  createMembershipPlan,
  getMembershipPlans,
} from "../controllers/membershipPlanController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireRole,
} from "../middleware/roleMiddleware.js";

const router = express.Router();


// -----------------------------------------
// Get Plans
// -----------------------------------------

router.get(
  "/",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist",
    "member"
  ),
  getMembershipPlans
);


// -----------------------------------------
// Create Plan
// -----------------------------------------

router.post(
  "/",
  protect,
  requireRole(
    "admin",
    "manager"
  ),
  createMembershipPlan
);


export default router;