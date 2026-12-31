import mongoose from "mongoose";

import Payment from "../models/Payment.js";
import Member from "../models/Member.js";
import Subscription from "../models/Subscription.js";
import User from "../models/User.js";
import {
  buildAdminNotification,
  buildPaymentStatusEmail,
  sendEmailNotification,
} from "../services/notificationService.js";

// -----------------------------------------
// Helper: Populate Payment
// -----------------------------------------

const populatePayment = async (id) => {
  return await Payment.findById(id)
    .populate({
      path: "member",
      populate: {
        path: "user",
        select:
          "firstName lastName email phone profileImage",
      },
    })
    .populate({
      path: "subscription",
      populate: {
        path: "plan",
      },
    })
    .populate({
      path: "receivedBy",
      select:
        "firstName lastName email role",
    })
    .populate({
      path: "reviewedBy",
      select:
        "firstName lastName email role",
    });
};

// -----------------------------------------
// Helper: Calculate Completed Payments
// -----------------------------------------

const calculateCompletedPayments = async (
  subscriptionId,
  excludePaymentId = null
) => {
  const filter = {
    subscription: subscriptionId,
    status: "completed",
  };

  if (excludePaymentId) {
    filter._id = {
      $ne: excludePaymentId,
    };
  }

  const payments =
    await Payment.find(filter);

  return payments.reduce(
    (total, payment) =>
      total + Number(payment.amount || 0),
    0
  );
};

// -----------------------------------------
// Helper: Update Subscription Payment State
// -----------------------------------------

const updateSubscriptionPaymentState =
  async (subscription) => {
    const totalPaid =
      await calculateCompletedPayments(
        subscription._id
      );

    if (totalPaid <= 0) {
      subscription.paymentStatus =
        "pending";

      if (
        subscription.status !==
          "cancelled" &&
        subscription.status !==
          "suspended"
      ) {
        subscription.status =
          "pending";
      }
    } else if (
      totalPaid < subscription.price
    ) {
      subscription.paymentStatus =
        "partial";

      if (
        subscription.status !==
          "cancelled" &&
        subscription.status !==
          "suspended"
      ) {
        subscription.status =
          "pending";
      }
    } else {
      subscription.paymentStatus =
        "paid";

      if (
        subscription.status !==
          "cancelled" &&
        subscription.status !==
          "suspended"
      ) {
        subscription.status =
          "active";
      }
    }

    await subscription.save();

    return totalPaid;
  };

// -----------------------------------------
// Create Staff Payment
// -----------------------------------------

export const createPayment = async (
  req,
  res
) => {
  try {
    const {
      memberId,
      subscriptionId,
      amount,
      method,
      reference,
      paymentDate,
      notes,
    } = req.body;

    // -----------------------------------------
    // Required fields
    // -----------------------------------------

    if (
      !memberId ||
      !subscriptionId ||
      amount === undefined ||
      !method
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Member, subscription, amount and payment method are required.",
      });
    }

    // -----------------------------------------
    // Validate IDs
    // -----------------------------------------

    if (
      !mongoose.Types.ObjectId.isValid(
        memberId
      ) ||
      !mongoose.Types.ObjectId.isValid(
        subscriptionId
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid member or subscription ID.",
      });
    }

    // -----------------------------------------
    // Validate amount
    // -----------------------------------------

    const paymentAmount =
      Number(amount);

    if (
      !Number.isFinite(paymentAmount) ||
      paymentAmount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Payment amount must be greater than zero.",
      });
    }

    // -----------------------------------------
    // Find member
    // -----------------------------------------

    const member = await Member.findOne({
      _id: memberId,
      isArchived: false,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    // -----------------------------------------
    // Find subscription
    // -----------------------------------------

    const subscription =
      await Subscription.findById(
        subscriptionId
      );

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message:
          "Subscription not found.",
      });
    }

    // -----------------------------------------
    // Verify member ownership
    // -----------------------------------------

    if (
      subscription.member.toString() !==
      member._id.toString()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Subscription does not belong to this member.",
      });
    }

    // -----------------------------------------
    // Cancelled subscription
    // -----------------------------------------

    if (
      subscription.status ===
      "cancelled"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Cannot record payment for a cancelled subscription.",
      });
    }

    // -----------------------------------------
    // Calculate paid amount
    // -----------------------------------------

    const totalPaid =
      await calculateCompletedPayments(
        subscription._id
      );

    const remaining =
      Math.max(
        subscription.price -
          totalPaid,
        0
      );

    // -----------------------------------------
    // Already paid
    // -----------------------------------------

    if (remaining <= 0) {
      return res.status(400).json({
        success: false,
        message:
          "This subscription has already been fully paid.",
      });
    }

    // -----------------------------------------
    // Prevent overpayment
    // -----------------------------------------

    if (
      paymentAmount > remaining
    ) {
      return res.status(400).json({
        success: false,
        message:
          `Payment exceeds remaining balance of ${remaining} ${subscription.currency || "ETB"}.`,
      });
    }

    // -----------------------------------------
    // Create payment
    // -----------------------------------------

    const payment =
      await Payment.create({
        member:
          member._id,

        subscription:
          subscription._id,

        amount:
          paymentAmount,

        currency:
          subscription.currency ||
          "ETB",

        method,

        status:
          "completed",

        reference:
          typeof reference ===
          "string"
            ? reference.trim()
            : "",

        paymentDate:
          paymentDate
            ? new Date(paymentDate)
            : new Date(),

        submittedAt:
          new Date(),

        receivedBy:
          req.user._id,

        reviewedAt:
          new Date(),

        reviewedBy:
          req.user._id,

        notes:
          typeof notes ===
          "string"
            ? notes.trim()
            : "",
      });

    // -----------------------------------------
    // Update subscription
    // -----------------------------------------

    const newTotalPaid =
      totalPaid +
      paymentAmount;

    if (
      newTotalPaid >=
      subscription.price
    ) {
      subscription.paymentStatus =
        "paid";

      subscription.status =
        "active";
    } else {
      subscription.paymentStatus =
        "partial";

      subscription.status =
        "pending";
    }

    await subscription.save();

    // -----------------------------------------
    // Populate payment
    // -----------------------------------------

    const populatedPayment =
      await populatePayment(
        payment._id
      );

    // -----------------------------------------
    // Response
    // -----------------------------------------

    return res.status(201).json({
      success: true,

      message:
        "Payment recorded successfully.",

      data: {
        payment:
          populatedPayment,

        paymentSummary: {
          subscriptionPrice:
            subscription.price,

          previousPaid:
            totalPaid,

          currentPayment:
            paymentAmount,

          totalPaid:
            newTotalPaid,

          remainingBalance:
            Math.max(
              subscription.price -
                newTotalPaid,
              0
            ),

          paymentStatus:
            subscription.paymentStatus,

          subscriptionStatus:
            subscription.status,
        },
      },
    });
  } catch (error) {
    console.error(
      "Create payment error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to record payment.",
    });
  }
};

// -----------------------------------------
// Customer Submit Payment
// -----------------------------------------

export const submitCustomerPayment =
  async (req, res) => {
    try {
      const {
        memberId,
        subscriptionId,
        amount,
        method,
        reference,
        notes,
        proofImage,
        proofPublicId,
      } = req.body;

      // -----------------------------------------
      // Required fields
      // -----------------------------------------

      if (
        !memberId ||
        !subscriptionId ||
        amount === undefined ||
        !method ||
        !proofImage
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Member, subscription, amount, payment method and payment screenshot are required.",
        });
      }

      // -----------------------------------------
      // Validate IDs
      // -----------------------------------------

      if (
        !mongoose.Types.ObjectId.isValid(
          memberId
        ) ||
        !mongoose.Types.ObjectId.isValid(
          subscriptionId
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid member or subscription ID.",
        });
      }

      // -----------------------------------------
      // Amount
      // -----------------------------------------

      const paymentAmount =
        Number(amount);

      if (
        !Number.isFinite(
          paymentAmount
        ) ||
        paymentAmount <= 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Payment amount must be greater than zero.",
        });
      }

      // -----------------------------------------
      // Customer payment methods
      // -----------------------------------------

      const allowedMethods = [
        "telebirr",
        "cbe_birr",
        "other",
      ];

      if (
        !allowedMethods.includes(
          method
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Customer payments are only supported through Telebirr or CBE Birr.",
        });
      }

      // -----------------------------------------
      // Find member
      // -----------------------------------------

      const member =
        await Member.findOne({
          _id: memberId,
          isArchived: false,
        });

      if (!member) {
        return res.status(404).json({
          success: false,
          message:
            "Member not found.",
        });
      }

      // -----------------------------------------
      // Verify member ownership for non-staff users
      // -----------------------------------------

      const isStaff = [
        "admin",
        "manager",
        "receptionist",
      ].includes(req.user?.role);

      if (
        !isStaff &&
        member.user?.toString() !==
          req.user?._id?.toString()
      ) {
        return res.status(403).json({
          success: false,
          message:
            "You can only submit a payment for your own member profile.",
        });
      }

      // -----------------------------------------
      // Find subscription
      // -----------------------------------------

      const subscription =
        await Subscription.findById(
          subscriptionId
        );

      if (!subscription) {
        return res.status(404).json({
          success: false,
          message:
            "Subscription not found.",
        });
      }

      // -----------------------------------------
      // Verify ownership
      // -----------------------------------------

      if (
        subscription.member.toString() !==
        member._id.toString()
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Subscription does not belong to this member.",
        });
      }

      // -----------------------------------------
      // Cancelled subscription
      // -----------------------------------------

      if (
        subscription.status ===
        "cancelled"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Cannot submit payment for a cancelled subscription.",
        });
      }

      // -----------------------------------------
      // Calculate completed payments
      // -----------------------------------------

      const totalPaid =
        await calculateCompletedPayments(
          subscription._id
        );

      const remaining =
        Math.max(
          subscription.price -
            totalPaid,
          0
        );

      if (remaining <= 0) {
        return res.status(400).json({
          success: false,
          message:
            "This subscription has already been fully paid.",
        });
      }

      // -----------------------------------------
      // Prevent overpayment
      // -----------------------------------------

      if (
        paymentAmount > remaining
      ) {
        return res.status(400).json({
          success: false,
          message:
            `Payment exceeds remaining balance of ${remaining} ${subscription.currency || "ETB"}.`,
        });
      }

      // -----------------------------------------
      // Existing pending payment
      // -----------------------------------------

      const existingPending =
        await Payment.findOne({
          subscription:
            subscription._id,

          status:
            "pending",
        });

      if (existingPending) {
        return res.status(400).json({
          success: false,

          message:
            "You already have a payment waiting for approval for this subscription.",

          data: {
            paymentId:
              existingPending._id,
          },
        });
      }

      // -----------------------------------------
      // Create pending payment
      // -----------------------------------------

      const payment =
        await Payment.create({
          member:
            member._id,

          subscription:
            subscription._id,

          amount:
            paymentAmount,

          currency:
            subscription.currency ||
            "ETB",

          method,

          status:
            "pending",

          reference:
            typeof reference ===
            "string"
              ? reference.trim()
              : "",

          proofImage:
            typeof proofImage ===
            "string"
              ? proofImage.trim()
              : "",

          proofPublicId:
            typeof proofPublicId ===
            "string"
              ? proofPublicId.trim()
              : "",

          paymentDate:
            new Date(),

          submittedAt:
            new Date(),

          receivedBy:
            null,

          reviewedAt:
            null,

          reviewedBy:
            null,

          rejectionReason:
            "",

          notes:
            typeof notes ===
            "string"
              ? notes.trim()
              : "",
        });

      // -----------------------------------------
      // Populate
      // -----------------------------------------

      const populatedPayment =
        await populatePayment(
          payment._id
        );

      return res.status(201).json({
        success: true,

        message:
          "Payment submitted successfully. Your payment is waiting for approval.",

        data: {
          payment:
            populatedPayment,

          paymentSummary: {
            subscriptionPrice:
              subscription.price,

            previousPaid:
              totalPaid,

            submittedAmount:
              paymentAmount,

            remainingBalance:
              Math.max(
                remaining -
                  paymentAmount,
                0
              ),

            paymentStatus:
              "pending",

            subscriptionStatus:
              subscription.status,
          },
        },
      });
    } catch (error) {
      console.error(
        "Submit customer payment error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to submit payment.",
      });
    }
  };

// -----------------------------------------
// Get Payments
// -----------------------------------------

export const getPayments = async (
  req,
  res
) => {
  try {
    const {
      memberId,
      subscriptionId,
      method,
      status,
    } = req.query;

    const filter = {};

    // -----------------------------------------
    // Member
    // -----------------------------------------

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

    // -----------------------------------------
    // Subscription
    // -----------------------------------------

    if (subscriptionId) {
      if (
        !mongoose.Types.ObjectId.isValid(
          subscriptionId
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid subscription ID.",
        });
      }

      filter.subscription =
        subscriptionId;
    }

    // -----------------------------------------
    // Method
    // -----------------------------------------

    if (method) {
      filter.method = method;
    }

    // -----------------------------------------
    // Status
    // -----------------------------------------

    if (status) {
      filter.status = status;
    }

    // -----------------------------------------
    // Query
    // -----------------------------------------

    const payments =
      await Payment.find(filter)
        .populate({
          path: "member",
          populate: {
            path: "user",
            select:
              "firstName lastName email phone profileImage",
          },
        })
        .populate({
          path: "subscription",
          populate: {
            path: "plan",
          },
        })
        .populate({
          path: "receivedBy",
          select:
            "firstName lastName email role",
        })
        .populate({
          path: "reviewedBy",
          select:
            "firstName lastName email role",
        })
        .sort({
          paymentDate: -1,
        });

    return res.status(200).json({
      success: true,

      data: {
        payments,
      },
    });
  } catch (error) {
    console.error(
      "Get payments error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to fetch payments.",
    });
  }
};

// -----------------------------------------
// Get Payment By ID
// -----------------------------------------

export const getPaymentById = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid payment ID.",
      });
    }

    const payment =
      await populatePayment(id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message:
          "Payment not found.",
      });
    }

    return res.status(200).json({
      success: true,

      data: {
        payment,
      },
    });
  } catch (error) {
    console.error(
      "Get payment error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to fetch payment.",
    });
  }
};

// -----------------------------------------
// Approve Customer Payment
// -----------------------------------------

export const approvePayment = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid payment ID.",
      });
    }

    const payment =
      await Payment.findById(id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message:
          "Payment not found.",
      });
    }

    // -----------------------------------------
    // Only pending
    // -----------------------------------------

    if (
      payment.status !== "pending"
    ) {
      return res.status(400).json({
        success: false,
        message:
          `This payment cannot be approved because its current status is "${payment.status}".`,
      });
    }

    // -----------------------------------------
    // Subscription
    // -----------------------------------------

    const subscription =
      await Subscription.findById(
        payment.subscription
      );

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message:
          "Associated subscription not found.",
      });
    }

    // -----------------------------------------
    // Cancelled subscription
    // -----------------------------------------

    if (
      subscription.status ===
      "cancelled"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Cannot approve a payment for a cancelled subscription.",
      });
    }

    // -----------------------------------------
    // Calculate previous paid
    // -----------------------------------------

    const previousPaid =
      await calculateCompletedPayments(
        subscription._id,
        payment._id
      );

    const newTotalPaid =
      previousPaid +
      payment.amount;

    // -----------------------------------------
    // Prevent overpayment
    // -----------------------------------------

    if (
      newTotalPaid >
      subscription.price
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Approving this payment would exceed the subscription price.",
      });
    }

    // -----------------------------------------
    // Approve
    // -----------------------------------------

    payment.status =
      "completed";

    payment.reviewedAt =
      new Date();

    payment.reviewedBy =
      req.user._id;

    payment.receivedBy =
      req.user._id;

    payment.rejectionReason =
      "";

    await payment.save();

    // -----------------------------------------
    // Update subscription
    // -----------------------------------------

    if (
      newTotalPaid >=
      subscription.price
    ) {
      subscription.paymentStatus =
        "paid";

      subscription.status =
        "active";
    } else {
      subscription.paymentStatus =
        "partial";

      subscription.status =
        "pending";
    }

    await subscription.save();

    // -----------------------------------------
    // Populate
    // -----------------------------------------

    const populatedPayment =
      await populatePayment(
        payment._id
      );

    const memberUser = await User.findById(
      payment.member
    ).populate("member");

    const memberName =
      memberUser?.firstName &&
      memberUser?.lastName
        ? `${memberUser.firstName} ${memberUser.lastName}`
        : "Member";

    const emailContent = buildPaymentStatusEmail({
      memberName,
      status: "approved",
      amount: payment.amount,
      method: payment.method,
      reference: payment.reference,
    });

    const adminNotification = buildAdminNotification({
      title: "Payment approved",
      message: `${memberName}'s payment for ${subscription.price} ETB was approved and the subscription is now active.`,
    });

    await sendEmailNotification({
      to: memberUser?.email,
      subject: emailContent.subject,
      message: emailContent.message,
    });

    return res.status(200).json({
      success: true,

      message:
        "Payment approved successfully.",

      data: {
        payment:
          populatedPayment,
        adminNotification,
        paymentSummary: {
          subscriptionPrice:
            subscription.price,

          previousPaid,

          approvedAmount:
            payment.amount,

          totalPaid:
            newTotalPaid,

          remainingBalance:
            Math.max(
              subscription.price -
                newTotalPaid,
              0
            ),

          paymentStatus:
            subscription.paymentStatus,

          subscriptionStatus:
            subscription.status,
        },
      },
    });
  } catch (error) {
    console.error(
      "Approve payment error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to approve payment.",
    });
  }
};

// -----------------------------------------
// Reject Customer Payment
// -----------------------------------------

export const rejectPayment = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    const { reason } =
      req.body;

    if (
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid payment ID.",
      });
    }

    const payment =
      await Payment.findById(id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message:
          "Payment not found.",
      });
    }

    if (
      payment.status !== "pending"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Only pending payments can be rejected.",
      });
    }

    if (
      !reason ||
      !reason.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide a reason for rejecting the payment.",
      });
    }

    // -----------------------------------------
    // Reject
    // -----------------------------------------

    payment.status =
      "rejected";

    payment.reviewedAt =
      new Date();

    payment.reviewedBy =
      req.user._id;

    payment.rejectionReason =
      reason.trim();

    await payment.save();

    // -----------------------------------------
    // Update subscription based on
    // remaining completed payments
    // -----------------------------------------

    const subscription =
      await Subscription.findById(
        payment.subscription
      );

    if (subscription) {
      await updateSubscriptionPaymentState(
        subscription
      );
    }

    // -----------------------------------------
    // Populate
    // -----------------------------------------

    const populatedPayment =
      await populatePayment(
        payment._id
      );

    const memberUser = await User.findById(
      payment.member
    );

    const memberName =
      memberUser?.firstName &&
      memberUser?.lastName
        ? `${memberUser.firstName} ${memberUser.lastName}`
        : "Member";

    const emailContent = buildPaymentStatusEmail({
      memberName,
      status: "rejected",
      amount: payment.amount,
      method: payment.method,
      reference: payment.reference,
    });

    const adminNotification = buildAdminNotification({
      title: "Payment rejected",
      message: `${memberName}'s payment was rejected. Reason: ${reason.trim()}`,
    });

    await sendEmailNotification({
      to: memberUser?.email,
      subject: emailContent.subject,
      message: emailContent.message,
    });

    return res.status(200).json({
      success: true,

      message:
        "Payment rejected successfully.",

      data: {
        payment:
          populatedPayment,
        adminNotification,
      },
    });
  } catch (error) {
    console.error(
      "Reject payment error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to reject payment.",
    });
  }
};

// -----------------------------------------
// Refund Payment
// -----------------------------------------

export const refundPayment = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    const { reason } =
      req.body;

    if (
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid payment ID.",
      });
    }

    const payment =
      await Payment.findById(id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message:
          "Payment not found.",
      });
    }

    // -----------------------------------------
    // Only completed payments
    // -----------------------------------------

    if (
      payment.status !==
      "completed"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Only completed payments can be refunded.",
      });
    }

    // -----------------------------------------
    // Already refunded
    // -----------------------------------------

    if (
      payment.refundAmount > 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "This payment has already been refunded.",
      });
    }

    // -----------------------------------------
    // Subscription
    // -----------------------------------------

    const subscription =
      await Subscription.findById(
        payment.subscription
      );

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message:
          "Associated subscription not found.",
      });
    }

    // -----------------------------------------
    // Refund
    // -----------------------------------------

    payment.status =
      "refunded";

    payment.refundAmount =
      payment.amount;

    payment.refundedAt =
      new Date();

    payment.refundReason =
      typeof reason === "string" &&
      reason.trim()
        ? reason.trim()
        : "Refunded by gym staff.";

    await payment.save();

    // -----------------------------------------
    // Recalculate subscription
    // -----------------------------------------

    const totalPaid =
      await updateSubscriptionPaymentState(
        subscription
      );

    // -----------------------------------------
    // Populate
    // -----------------------------------------

    const populatedPayment =
      await populatePayment(
        payment._id
      );

    return res.status(200).json({
      success: true,

      message:
        "Payment refunded successfully.",

      data: {
        payment:
          populatedPayment,

        subscription: {
          id:
            subscription._id,

          paymentStatus:
            subscription.paymentStatus,

          status:
            subscription.status,

          totalPaid,

          remainingBalance:
            Math.max(
              subscription.price -
                totalPaid,
              0
            ),
        },
      },
    });
  } catch (error) {
    console.error(
      "Refund payment error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to refund payment.",
    });
  }
};