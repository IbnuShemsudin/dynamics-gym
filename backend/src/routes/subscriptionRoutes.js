import express from "express";

import {
  createSubscription,
  getSubscriptions,
  getSubscriptionById,
  updateSubscription,
  cancelSubscription,
} from "../controllers/subscriptionController.js";

import { protect } from "../middleware/authMiddleware.js";

import { requireRole } from "../middleware/roleMiddleware.js";

const router = express.Router();

/*
|--------------------------------------------------------------------------
| GET ALL SUBSCRIPTIONS
|--------------------------------------------------------------------------
| Admin / Manager / Receptionist
*/

router.get(
  "/",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  getSubscriptions
);

/*
|--------------------------------------------------------------------------
| CREATE SUBSCRIPTION
|--------------------------------------------------------------------------
| Admin / Manager / Receptionist
*/

router.post(
  "/",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist",
    "member"
  ),
  createSubscription
);

/*
|--------------------------------------------------------------------------
| CANCEL SUBSCRIPTION
|--------------------------------------------------------------------------
| Admin / Manager
*/

router.patch(
  "/:id/cancel",
  protect,
  requireRole(
    "admin",
    "manager"
  ),
  cancelSubscription
);

/*
|--------------------------------------------------------------------------
| GET SUBSCRIPTION BY ID
|--------------------------------------------------------------------------
*/

router.get(
  "/:id",
  protect,
  requireRole(
    "admin",
    "manager",
    "receptionist"
  ),
  getSubscriptionById
);

/*
|--------------------------------------------------------------------------
| UPDATE SUBSCRIPTION
|--------------------------------------------------------------------------
*/

router.patch(
  "/:id",
  protect,
  requireRole(
    "admin",
    "manager"
  ),
  updateSubscription
);

export default router;