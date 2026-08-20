import express from "express";

import {
  assignTrainer,
  getAssignments,
  getMemberTrainer,
  completeAssignment,
} from "../controllers/trainerAssignmentController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireRole,
} from "../middleware/roleMiddleware.js";

const router = express.Router();


// ---------------------------------
// Assign trainer
// ---------------------------------

router.post(
  "/",
  protect,
  requireRole(
    "admin",
    "manager"
  ),
  assignTrainer
);


// ---------------------------------
// Get assignments
// ---------------------------------

router.get(
  "/",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist",
    "trainer"
  ),
  getAssignments
);


// ---------------------------------
// Get member's active trainer
// ---------------------------------

router.get(
  "/member/:memberId",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist",
    "trainer",
    "member"
  ),
  getMemberTrainer
);


// ---------------------------------
// Complete assignment
// ---------------------------------

router.patch(
  "/:id/complete",
  protect,
  requireRole(
    "admin",
    "manager"
  ),
  completeAssignment
);


export default router;