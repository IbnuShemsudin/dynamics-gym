import mongoose from "mongoose";

import Subscription from "../models/Subscription.js";
import Member from "../models/Member.js";
import MembershipPlan from "../models/MembershipPlan.js";

/*
|--------------------------------------------------------------------------
| Helper: Populate Subscription
|--------------------------------------------------------------------------
*/

const populateSubscription = (query) => {
  return query
    .populate({
      path: "member",
      populate: {
        path: "user",
        select:
          "firstName lastName email phone profileImage role",
      },
    })
    .populate("plan");
};

/*
|--------------------------------------------------------------------------
| CREATE SUBSCRIPTION
|--------------------------------------------------------------------------
*/

export const createSubscription = async (
  req,
  res
) => {
  try {
    let {
      memberId,
      planId,
      startDate,
      autoRenew,
      notes,
    } = req.body;

    if (
      req.user?.role === "member"
    ) {
      const memberProfile =
        await Member.findOne({
          user: req.user._id,
          isArchived: false,
        });

      if (!memberProfile) {
        return res.status(404).json({
          success: false,
          message:
            "Your gym member profile could not be found.",
        });
      }

      memberId =
        memberId || memberProfile._id.toString();

      if (
        memberId &&
        memberId.toString() !==
          memberProfile._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message:
            "You can only create a subscription for your own member profile.",
        });
      }
    }

    /*
    |--------------------------------------------------------------------------
    | Validation
    |--------------------------------------------------------------------------
    */

    if (!memberId || !planId) {
      return res.status(400).json({
        success: false,
        message:
          "Member and membership plan are required.",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(memberId) ||
      !mongoose.Types.ObjectId.isValid(planId)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid member or membership plan ID.",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Find Member
    |--------------------------------------------------------------------------
    */

    const member =
      await Member.findOne({
        _id: memberId,
        isArchived: false,
      });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Find Membership Plan
    |--------------------------------------------------------------------------
    */

    const plan =
      await MembershipPlan.findOne({
        _id: planId,
        isArchived: false,
        isActive: true,
      });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message:
          "Membership plan not found or inactive.",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Determine Start Date
    |--------------------------------------------------------------------------
    */

    const subscriptionStart = startDate
      ? new Date(startDate)
      : new Date();

    if (
      Number.isNaN(
        subscriptionStart.getTime()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid start date.",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Calculate End Date
    |--------------------------------------------------------------------------
    */

    const subscriptionEnd =
      new Date(subscriptionStart);

    switch (plan.durationUnit) {
      case "day":
        subscriptionEnd.setDate(
          subscriptionEnd.getDate() +
            Number(plan.duration)
        );
        break;

      case "week":
        subscriptionEnd.setDate(
          subscriptionEnd.getDate() +
            Number(plan.duration) * 7
        );
        break;

      case "month":
        subscriptionEnd.setMonth(
          subscriptionEnd.getMonth() +
            Number(plan.duration)
        );
        break;

      case "year":
        subscriptionEnd.setFullYear(
          subscriptionEnd.getFullYear() +
            Number(plan.duration)
        );
        break;

      default:
        return res.status(400).json({
          success: false,
          message:
            "Invalid membership plan duration unit.",
        });
    }

    /*
    |--------------------------------------------------------------------------
    | Prevent Duplicate Active/Pending Subscription
    |--------------------------------------------------------------------------
    */

    const existingSubscription =
      await Subscription.findOne({
        member: member._id,
        status: {
          $in: [
            "pending",
            "active",
          ],
        },
        endDate: {
          $gte: new Date(),
        },
      });

    if (existingSubscription) {
      return res.status(409).json({
        success: false,
        message:
          "This member already has an active or pending subscription.",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Create Subscription
    |--------------------------------------------------------------------------
    */

    const subscription =
      await Subscription.create({
        member: member._id,

        plan: plan._id,

        startDate:
          subscriptionStart,

        endDate:
          subscriptionEnd,

        price:
          Number(plan.price),

        currency:
          plan.currency || "ETB",

        status: "pending",

        paymentStatus: "pending",

        autoRenew:
          Boolean(autoRenew),

        notes:
          typeof notes === "string"
            ? notes.trim()
            : "",
      });

    /*
    |--------------------------------------------------------------------------
    | Populate
    |--------------------------------------------------------------------------
    */

    const populatedSubscription =
      await populateSubscription(
        Subscription.findById(
          subscription._id
        )
      );

    /*
    |--------------------------------------------------------------------------
    | Response
    |--------------------------------------------------------------------------
    */

    return res.status(201).json({
      success: true,
      message:
        "Subscription created successfully.",
      data: {
        subscription:
          populatedSubscription,
      },
    });
  } catch (error) {
    console.error(
      "Create subscription error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to create subscription.",
    });
  }
};

/*
|--------------------------------------------------------------------------
| GET ALL SUBSCRIPTIONS
|--------------------------------------------------------------------------
*/

export const getSubscriptions = async (
  req,
  res
) => {
  try {
    const {
      status,
      memberId,
    } = req.query;

    const filter = {};

    /*
    |--------------------------------------------------------------------------
    | Status Filter
    |--------------------------------------------------------------------------
    */

    if (status) {
      const allowedStatuses = [
        "pending",
        "active",
        "expired",
        "cancelled",
        "suspended",
      ];

      if (
        !allowedStatuses.includes(
          status
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid subscription status.",
        });
      }

      filter.status = status;
    }

    /*
    |--------------------------------------------------------------------------
    | Member Filter
    |--------------------------------------------------------------------------
    */

    if (memberId) {
      if (
        !mongoose.Types.ObjectId.isValid(
          memberId
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid member ID.",
        });
      }

      filter.member = memberId;
    }

    /*
    |--------------------------------------------------------------------------
    | Query
    |--------------------------------------------------------------------------
    */

    const subscriptions =
      await populateSubscription(
        Subscription.find(filter)
          .sort({
            createdAt: -1,
          })
      );

    return res.status(200).json({
      success: true,
      data: {
        subscriptions,
      },
    });
  } catch (error) {
    console.error(
      "Get subscriptions error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to fetch subscriptions.",
    });
  }
};

/*
|--------------------------------------------------------------------------
| GET SUBSCRIPTION BY ID
|--------------------------------------------------------------------------
*/

export const getSubscriptionById =
  async (req, res) => {
    try {
      const { id } =
        req.params;

      if (
        !mongoose.Types.ObjectId.isValid(
          id
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid subscription ID.",
        });
      }

      const subscription =
        await populateSubscription(
          Subscription.findById(id)
        );

      if (!subscription) {
        return res.status(404).json({
          success: false,
          message:
            "Subscription not found.",
        });
      }

      return res.status(200).json({
        success: true,
        data: {
          subscription,
        },
      });
    } catch (error) {
      console.error(
        "Get subscription error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to fetch subscription.",
      });
    }
  };

/*
|--------------------------------------------------------------------------
| UPDATE SUBSCRIPTION
|--------------------------------------------------------------------------
*/

export const updateSubscription =
  async (req, res) => {
    try {
      const { id } =
        req.params;

      if (
        !mongoose.Types.ObjectId.isValid(
          id
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid subscription ID.",
        });
      }

      const subscription =
        await Subscription.findById(
          id
        );

      if (!subscription) {
        return res.status(404).json({
          success: false,
          message:
            "Subscription not found.",
        });
      }

      const {
        status,
        autoRenew,
        notes,
      } = req.body;

      /*
      |--------------------------------------------------------------------------
      | Validate Status
      |--------------------------------------------------------------------------
      */

      const allowedStatuses = [
        "pending",
        "active",
        "expired",
        "cancelled",
        "suspended",
      ];

      if (
        status !== undefined &&
        !allowedStatuses.includes(
          status
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid subscription status.",
        });
      }

      /*
      |--------------------------------------------------------------------------
      | Status
      |--------------------------------------------------------------------------
      */

      if (status !== undefined) {
        subscription.status =
          status;

        if (
          status === "cancelled"
        ) {
          subscription.cancelledAt =
            new Date();
        }

        if (
          status !== "cancelled"
        ) {
          subscription.cancelledAt =
            null;

          subscription.cancellationReason =
            "";
        }
      }

      /*
      |--------------------------------------------------------------------------
      | Auto Renew
      |--------------------------------------------------------------------------
      */

      if (
        autoRenew !== undefined
      ) {
        subscription.autoRenew =
          Boolean(autoRenew);
      }

      /*
      |--------------------------------------------------------------------------
      | Notes
      |--------------------------------------------------------------------------
      */

      if (
        notes !== undefined
      ) {
        subscription.notes =
          typeof notes === "string"
            ? notes.trim()
            : "";
      }

      await subscription.save();

      const updatedSubscription =
        await populateSubscription(
          Subscription.findById(id)
        );

      return res.status(200).json({
        success: true,
        message:
          "Subscription updated successfully.",
        data: {
          subscription:
            updatedSubscription,
        },
      });
    } catch (error) {
      console.error(
        "Update subscription error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to update subscription.",
      });
    }
  };

/*
|--------------------------------------------------------------------------
| CANCEL SUBSCRIPTION
|--------------------------------------------------------------------------
*/

export const cancelSubscription =
  async (req, res) => {
    try {
      const { id } =
        req.params;

      if (
        !mongoose.Types.ObjectId.isValid(
          id
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid subscription ID.",
        });
      }

      const subscription =
        await Subscription.findById(
          id
        );

      if (!subscription) {
        return res.status(404).json({
          success: false,
          message:
            "Subscription not found.",
        });
      }

      if (
        subscription.status ===
        "cancelled"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Subscription is already cancelled.",
        });
      }

      subscription.status =
        "cancelled";

      subscription.cancelledAt =
        new Date();

      subscription.cancellationReason =
        typeof req.body?.reason ===
        "string"
          ? req.body.reason.trim() ||
            "Cancelled by gym staff."
          : "Cancelled by gym staff.";

      await subscription.save();

      const populatedSubscription =
        await populateSubscription(
          Subscription.findById(id)
        );

      return res.status(200).json({
        success: true,
        message:
          "Subscription cancelled successfully.",
        data: {
          subscription:
            populatedSubscription,
        },
      });
    } catch (error) {
      console.error(
        "Cancel subscription error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to cancel subscription.",
      });
    }
  };