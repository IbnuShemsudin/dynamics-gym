import express from "express";

import {
  createTrainer,
  getTrainers,
  getTrainer,
  updateTrainer,
  deleteTrainer,
  updateTrainerSchedule,
} from "../controllers/trainerController.js";
import {
  getTrainerDashboard,
} from "../controllers/trainerDashboardController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireRole,
} from "../middleware/roleMiddleware.js";

const router = express.Router();


// Create trainer
router.post(
  "/",
  protect,
  requireRole(
    "admin",
    "manager"
  ),
  createTrainer
);

router.get(
  "/:id/dashboard",
  protect,
  requireRole(
    "admin",
    "manager",
    "trainer"
  ),
  getTrainerDashboard
);

// Get trainers
router.get(
  "/",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  getTrainers
);

router.put(
  "/:id/schedule",
  protect,
  requireRole(
    "admin",
    "manager"
  ),
  updateTrainerSchedule
);

// Get trainer
router.get(
  "/:id",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  getTrainer
);


// Update trainer
router.put(
  "/:id",
  protect,
  requireRole(
    "admin",
    "manager"
  ),
  updateTrainer
);


// Delete trainer
router.delete(
  "/:id",
  protect,
  requireRole(
    "admin",
    "manager"
  ),
  deleteTrainer
);


export default router;