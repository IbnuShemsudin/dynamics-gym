import express from "express";

import {
  createTrainingSession,
  getTrainingSessions,
  getTrainingSession,
  updateTrainingSession,
  completeTrainingSession,
} from "../controllers/trainingSessionController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireRole,
} from "../middleware/roleMiddleware.js";

const router = express.Router();


// ---------------------------------
// Create session
// ---------------------------------

router.post(
  "/",
  protect,
  requireRole(
    "admin",
    "manager",
    "trainer"
  ),
  createTrainingSession
);


// ---------------------------------
// Get sessions
// ---------------------------------

router.get(
  "/",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist",
    "trainer",
    "member"
  ),
  getTrainingSessions
);


// ---------------------------------
// Get single session
// ---------------------------------

router.get(
  "/:id",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist",
    "trainer",
    "member"
  ),
  getTrainingSession
);


// ---------------------------------
// Update session
// ---------------------------------

router.put(
  "/:id",
  protect,
  requireRole(
    "admin",
    "manager",
    "trainer"
  ),
  updateTrainingSession
);


// ---------------------------------
// Complete session
// ---------------------------------

router.patch(
  "/:id/complete",
  protect,
  requireRole(
    "admin",
    "manager",
    "trainer"
  ),
  completeTrainingSession
);

export default router;