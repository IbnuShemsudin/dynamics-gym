import express from "express";

import {
  checkInMember,
  checkOutMember,
  qrCheckIn,
  getAttendance,

  getMemberAttendance,
  getTodayAttendance,
  getAttendanceStats,
  getCurrentlyInside,
} from "../controllers/attendanceController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireRole,
} from "../middleware/roleMiddleware.js";

const router = express.Router();


// Check in
router.post(
  "/check-in",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  checkInMember
);


// Check out
router.post(
  "/check-out",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  checkOutMember
);

router.post(
  "/qr-check-in",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  qrCheckIn
);

// Today's attendance
router.get(
  "/today",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  getTodayAttendance
);


// Member attendance
router.get(
  "/member/:memberId",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  getMemberAttendance
);

// Attendance statistics
router.get(
  "/stats",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  getAttendanceStats
);

// Currently inside
router.get(
  "/currently-inside",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  getCurrentlyInside
);
// All attendance
router.get(
  "/",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  getAttendance
);


export default router;