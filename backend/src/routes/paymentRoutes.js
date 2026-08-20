import express from "express";

import {
  createPayment,
  submitCustomerPayment,
  getPayments,
  getPaymentById,
  approvePayment,
  rejectPayment,
  refundPayment,
} from "../controllers/paymentController.js";

import { protect } from "../middleware/authMiddleware.js";

import { requireRole } from "../middleware/roleMiddleware.js";

const router = express.Router();

// -----------------------------------------
// GET ALL PAYMENTS
// -----------------------------------------

router.get(
  "/",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  getPayments
);

// -----------------------------------------
// CUSTOMER SUBMIT PAYMENT
// -----------------------------------------

router.post(
  "/submit",
  protect,
  submitCustomerPayment
);

// -----------------------------------------
// STAFF CREATE PAYMENT
// -----------------------------------------

router.post(
  "/",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  createPayment
);

// -----------------------------------------
// APPROVE PAYMENT
// -----------------------------------------

router.patch(
  "/:id/approve",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  approvePayment
);

// -----------------------------------------
// REJECT PAYMENT
// -----------------------------------------

router.patch(
  "/:id/reject",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  rejectPayment
);

// -----------------------------------------
// REFUND PAYMENT
// -----------------------------------------

router.patch(
  "/:id/refund",
  protect,
  requireRole(
    "admin",
    "manager"
  ),
  refundPayment
);

// -----------------------------------------
// GET PAYMENT BY ID
// -----------------------------------------

router.get(
  "/:id",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  getPaymentById
);

export default router;