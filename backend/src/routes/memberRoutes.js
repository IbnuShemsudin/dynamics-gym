import express from "express";

import {
  createMember,
  getMembers,
  getMemberById,
  updateMember,
  deleteMember,
} from "../controllers/memberController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireRole,
} from "../middleware/roleMiddleware.js";

const router = express.Router();


// Get members
router.get(
  "/",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  getMembers
);


// Get member
router.get(
  "/:id",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  getMemberById
);


// Create member
router.post(
  "/",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  createMember
);


// Update member
router.patch(
  "/:id",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  updateMember
);


// Archive member
router.delete(
  "/:id",
  protect,
  requireRole("admin"),
  deleteMember
);


export default router;