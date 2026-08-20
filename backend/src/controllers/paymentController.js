import mongoose from "mongoose";

import Payment from "../models/Payment.js";
import Member from "../models/Member.js";
import Subscription from "../models/Subscription.js";

/* ============================================================
   HELPERS
============================================================ */

const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

const calculateCompletedPayments = async (subscriptionId) => {
  const payments = await Payment.find({
    subscription: subscriptionId,
    status: "completed",
  });

  return payments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );
};

const updateSubscriptionPaymentStatus = async (subscription) => {
  const totalPaid = await calculateCompletedPayments(
    subscription._id
  );

  if (totalPaid <= 0) {
    subscription.paymentStatus = "pending";
    subscription.status = "pending";
  } else if (totalPaid < subscription.price) {
    subscription.paymentStatus = "partial";
    subscription.status = "pending";
  } else {
    subscription.paymentStatus = "paid";
    subscription.status = "active";
  }

  await subscription.save();

  return {
    totalPaid,
    remainingBalance: Math.max(
      Number(subscription.price || 0) - totalPaid,
      0
    ),
  };
};

/* ============================================================
   CREATE PAYMENT
   Staff/Admin manually records a completed payment
============================================================ */

export const createPayment = async (req, res) => {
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

    /* -----------------------------------------
       Required fields
    ----------------------------------------- */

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

    /* -----------------------------------------
       Validate IDs
    ----------------------------------------- */

    if (
      !isValidObjectId(memberId) ||
      !isValidObjectId(subscriptionId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid member or subscription ID.",
      });
    }

    /* -----------------------------------------
       Validate amount
    ----------------------------------------- */

    const paymentAmount = Number(amount);

    if (
      !Number.isFinite(paymentAmount) ||
      paymentAmount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment amount must be greater than zero.",
      });
    }

    /* -----------------------------------------
       Find member
    ----------------------------------------- */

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

    /* -----------------------------------------
       Find subscription
    ----------------------------------------- */

    const subscription = await Subscription.findById(
      subscriptionId
    ).populate("plan");

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found.",
      });
    }

    /* -----------------------------------------
       Make sure subscription belongs to member
    ----------------------------------------- */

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

    /* -----------------------------------------
       Cancelled subscription
    ----------------------------------------- */

    if (subscription.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message:
          "Cannot record payment for a cancelled subscription.",
      });
    }

    /* -----------------------------------------
       Calculate existing payments
    ----------------------------------------- */

    const totalPaid =
      await calculateCompletedPayments(subscription._id);

    const remaining =
      Number(subscription.price || 0) - totalPaid;

    if (remaining <= 0) {
      return res.status(400).json({
        success: false,
        message:
          "This subscription has already been fully paid.",
      });
    }

    /* -----------------------------------------
       Prevent overpayment
    ----------------------------------------- */

    if (paymentAmount > remaining) {
      return res.status(400).json({
        success: false,
        message:
          `Payment exceeds remaining balance of ${remaining} ETB.`,
      });
    }

    /* -----------------------------------------
       Create completed payment
    ----------------------------------------- */

    const payment = await Payment.create({
      member: member._id,
      subscription: subscription._id,

      amount: paymentAmount,

      currency:
        subscription.currency || "ETB",

      method,

      status: "completed",

      reference:
        reference?.trim() || "",

      paymentDate: paymentDate
        ? new Date(paymentDate)
        : new Date(),

      submittedAt: new Date(),

      receivedBy: req.user._id,

      reviewedAt: new Date(),

      reviewedBy: req.user._id,

      notes:
        notes?.trim() || "",
    });

    /* -----------------------------------------
       Update subscription
    ----------------------------------------- */

    const newTotalPaid =
      totalPaid + paymentAmount;

    if (
      newTotalPaid >=
      Number(subscription.price || 0)
    ) {
      subscription.paymentStatus = "paid";
      subscription.status = "active";
    } else {
      subscription.paymentStatus = "partial";
      subscription.status = "pending";
    }

    await subscription.save();

    /* -----------------------------------------
       Populate payment
    ----------------------------------------- */

    const populatedPayment =
      await Payment.findById(payment._id)
        .populate({
          path: "member",
          populate: {
            path: "user",
            select:
              "firstName lastName email phone profileImage",
          },
        })
        .populate("subscription")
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

    /* -----------------------------------------
       Response
    ----------------------------------------- */

    return res.status(201).json({
      success: true,

      message:
        "Payment recorded successfully.",

      data: {
        payment: populatedPayment,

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
              Number(subscription.price || 0) -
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

/* ============================================================
   SUBMIT CUSTOMER PAYMENT
   Member submits Telebirr / CBE Birr proof
============================================================ */

export const submitCustomerPayment = async (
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
      notes,
      proofImage,
      proofPublicId,
    } = req.body;

    /* -----------------------------------------
       Required fields
    ----------------------------------------- */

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

    /* -----------------------------------------
       Validate IDs
    ----------------------------------------- */

    if (
      !isValidObjectId(memberId) ||
      !isValidObjectId(subscriptionId)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid member or subscription ID.",
      });
    }

    /* -----------------------------------------
       Validate amount
    ----------------------------------------- */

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

    /* -----------------------------------------
       Validate customer payment method
    ----------------------------------------- */

    const allowedMethods = [
      "telebirr",
      "cbe_birr",
    ];

    if (!allowedMethods.includes(method)) {
      return res.status(400).json({
        success: false,
        message:
          "Customer payments are only supported through Telebirr or CBE Birr.",
      });
    }

    /* -----------------------------------------
       Find member
    ----------------------------------------- */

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

    /* -----------------------------------------
       Find subscription
    ----------------------------------------- */

    const subscription =
      await Subscription.findById(
        subscriptionId
      ).populate("plan");

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message:
          "Subscription not found.",
      });
    }

    /* -----------------------------------------
       Validate member ownership
    ----------------------------------------- */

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

    /* -----------------------------------------
       Cancelled subscription
    ----------------------------------------- */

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

    /* -----------------------------------------
       Calculate completed payments
    ----------------------------------------- */

    const totalPaid =
      await calculateCompletedPayments(
        subscription._id
      );

    const remaining =
      Number(subscription.price || 0) -
      totalPaid;

    if (remaining <= 0) {
      return res.status(400).json({
        success: false,
        message:
          "This subscription has already been fully paid.",
      });
    }

    /* -----------------------------------------
       Prevent overpayment
    ----------------------------------------- */

    if (
      paymentAmount >
      remaining
    ) {
      return res.status(400).json({
        success: false,
        message:
          `Payment exceeds remaining balance of ${remaining} ETB.`,
      });
    }

    /* -----------------------------------------
       Prevent duplicate pending payment
    ----------------------------------------- */

    const existingPending =
      await Payment.findOne({
        subscription:
          subscription._id,

        status: "pending",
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

    /* -----------------------------------------
       Create pending payment
    ----------------------------------------- */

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
          reference?.trim() ||
          "",

        proofImage:
          proofImage?.trim() ||
          "",

        proofPublicId:
          proofPublicId?.trim() ||
          "",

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
          notes?.trim() ||
          "",
      });

    /* -----------------------------------------
       Populate payment
    ----------------------------------------- */

    const populatedPayment =
      await Payment.findById(
        payment._id
      )
        .populate({
          path: "member",
          populate: {
            path: "user",
            select:
              "firstName lastName email phone profileImage",
          },
        })
        .populate("subscription");

    /* -----------------------------------------
       Response
    ----------------------------------------- */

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

/* ============================================================
   GET PAYMENTS
============================================================ */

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

    /* -----------------------------------------
       Member filter
    ----------------------------------------- */

    if (memberId) {
      if (
        !isValidObjectId(memberId)
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid member ID.",
        });
      }

      filter.member =
        memberId;
    }

    /* -----------------------------------------
       Subscription filter
    ----------------------------------------- */

    if (subscriptionId) {
      if (
        !isValidObjectId(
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

    /* -----------------------------------------
       Method
    ----------------------------------------- */

    if (method) {
      filter.method =
        method;
    }

    /* -----------------------------------------
       Status
    ----------------------------------------- */

    if (status) {
      filter.status =
        status;
    }

    /* -----------------------------------------
       Query
    ----------------------------------------- */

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
        .populate("subscription")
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
          paymentDate:
            -1,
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

/* ============================================================
   GET PAYMENT BY ID
============================================================ */

export const getPaymentById = async (
  req,
  res
) => {
  try {
    const { id } =
      req.params;

    if (
      !isValidObjectId(id)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid payment ID.",
      });
    }

    const payment =
      await Payment.findById(id)
        .populate({
          path: "member",
          populate: {
            path: "user",
            select:
              "firstName lastName email phone profileImage",
          },
        })
        .populate("subscription")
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

/* ============================================================
   REFUND PAYMENT
============================================================ */

export const refundPayment = async (
  req,
  res
) => {
  try {
    const { id } =
      req.params;

    const { reason } =
      req.body;

    /* -----------------------------------------
       Validate ID
    ----------------------------------------- */

    if (
      !isValidObjectId(id)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid payment ID.",
      });
    }

    /* -----------------------------------------
       Find payment
    ----------------------------------------- */

    const payment =
      await Payment.findById(id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message:
          "Payment not found.",
      });
    }

    /* -----------------------------------------
       Only completed payments
    ----------------------------------------- */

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

    /* -----------------------------------------
       Prevent duplicate refund
    ----------------------------------------- */

    if (
      Number(payment.refundAmount || 0) >
      0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "This payment has already been refunded.",
      });
    }

    /* -----------------------------------------
       Find subscription
    ----------------------------------------- */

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

    /* -----------------------------------------
       Mark payment refunded
    ----------------------------------------- */

    payment.status =
      "refunded";

    payment.refundAmount =
      payment.amount;

    payment.refundedAt =
      new Date();

    payment.refundReason =
      reason?.trim() ||
      "Refunded by gym staff.";

    await payment.save();

    /* -----------------------------------------
       Recalculate subscription
    ----------------------------------------- */

    const result =
      await updateSubscriptionPaymentStatus(
        subscription
      );

    return res.status(200).json({
      success: true,

      message:
        "Payment refunded successfully.",

      data: {
        payment,

        subscription: {
          id:
            subscription._id,

          paymentStatus:
            subscription.paymentStatus,

          status:
            subscription.status,

          totalPaid:
            result.totalPaid,

          remainingBalance:
            result.remainingBalance,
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

/* ============================================================
   APPROVE CUSTOMER PAYMENT
============================================================ */

export const approvePayment = async (
  req,
  res
) => {
  try {
    const { id } =
      req.params;

    /* -----------------------------------------
       Validate ID
    ----------------------------------------- */

    if (
      !isValidObjectId(id)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid payment ID.",
      });
    }

    /* -----------------------------------------
       Find payment
    ----------------------------------------- */

    const payment =
      await Payment.findById(id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message:
          "Payment not found.",
      });
    }

    /* -----------------------------------------
       Must be pending
    ----------------------------------------- */

    if (
      payment.status !==
      "pending"
    ) {
      return res.status(400).json({
        success: false,
        message:
          `This payment cannot be approved because its current status is "${payment.status}".`,
      });
    }

    /* -----------------------------------------
       Find subscription
    ----------------------------------------- */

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

    /* -----------------------------------------
       Calculate previous completed payments
    ----------------------------------------- */

    const previousPaid =
      await calculateCompletedPayments(
        subscription._id
      );

    const newTotalPaid =
      previousPaid +
      Number(payment.amount || 0);

    /* -----------------------------------------
       Prevent overpayment
    ----------------------------------------- */

    if (
      newTotalPaid >
      Number(subscription.price || 0)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Approving this payment would exceed the subscription price.",
      });
    }

    /* -----------------------------------------
       Approve payment
    ----------------------------------------- */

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

    /* -----------------------------------------
       Update subscription
    ----------------------------------------- */

    if (
      newTotalPaid >=
      Number(subscription.price || 0)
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

    /* -----------------------------------------
       Populate
    ----------------------------------------- */

    const populatedPayment =
      await Payment.findById(
        payment._id
      )
        .populate({
          path: "member",
          populate: {
            path: "user",
            select:
              "firstName lastName email phone profileImage",
          },
        })
        .populate("subscription")
        .populate({
          path: "reviewedBy",
          select:
            "firstName lastName email role",
        })
        .populate({
          path: "receivedBy",
          select:
            "firstName lastName email role",
        });

    /* -----------------------------------------
       Response
    ----------------------------------------- */

    return res.status(200).json({
      success: true,

      message:
        "Payment approved successfully.",

      data: {
        payment:
          populatedPayment,

        paymentSummary: {
          subscriptionPrice:
            subscription.price,

          previousPaid:
            previousPaid,

          approvedAmount:
            payment.amount,

          totalPaid:
            newTotalPaid,

          remainingBalance:
            Math.max(
              Number(subscription.price || 0) -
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

/* ============================================================
   REJECT CUSTOMER PAYMENT
============================================================ */

export const rejectPayment = async (
  req,
  res
) => {
  try {
    const { id } =
      req.params;

    const { reason } =
      req.body;

    /* -----------------------------------------
       Validate ID
    ----------------------------------------- */

    if (
      !isValidObjectId(id)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid payment ID.",
      });
    }

    /* -----------------------------------------
       Find payment
    ----------------------------------------- */

    const payment =
      await Payment.findById(id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message:
          "Payment not found.",
      });
    }

    /* -----------------------------------------
       Must be pending
    ----------------------------------------- */

    if (
      payment.status !==
      "pending"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Only pending payments can be rejected.",
      });
    }

    /* -----------------------------------------
       Validate rejection reason
    ----------------------------------------- */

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

    /* -----------------------------------------
       Reject payment
    ----------------------------------------- */

    payment.status =
      "rejected";

    payment.reviewedAt =
      new Date();

    payment.reviewedBy =
      req.user._id;

    payment.rejectionReason =
      reason.trim();

    await payment.save();

    /* -----------------------------------------
       Keep subscription pending
    ----------------------------------------- */

    const subscription =
      await Subscription.findById(
        payment.subscription
      );

    if (
      subscription &&
      subscription.paymentStatus !==
        "paid"
    ) {
      subscription.paymentStatus =
        "pending";

      subscription.status =
        "pending";

      await subscription.save();
    }

    /* -----------------------------------------
       Populate
    ----------------------------------------- */

    const populatedPayment =
      await Payment.findById(
        payment._id
      )
        .populate({
          path: "member",
          populate: {
            path: "user",
            select:
              "firstName lastName email phone profileImage",
          },
        })
        .populate("subscription")
        .populate({
          path: "reviewedBy",
          select:
            "firstName lastName email role",
        });

    /* -----------------------------------------
       Response
    ----------------------------------------- */

    return res.status(200).json({
      success: true,

      message:
        "Payment rejected successfully.",

      data: {
        payment:
          populatedPayment,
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