import Member from "../models/Member.js";
import User from "../models/User.js";
import Trainer from "../models/Trainer.js";
import Subscription from "../models/Subscription.js";
import Payment from "../models/Payment.js";
import Attendance from "../models/Attendance.js";
import TrainingSession from "../models/TrainingSession.js";


// -----------------------------------------
// MAIN DASHBOARD
// -----------------------------------------

export const getDashboard =
  async (req, res) => {
    try {
      // ---------------------------------
      // Current date
      // ---------------------------------

      const now = new Date();

      const startOfToday =
        new Date(now);

      startOfToday.setHours(
        0,
        0,
        0,
        0
      );

      const endOfToday =
        new Date(now);

      endOfToday.setHours(
        23,
        59,
        59,
        999
      );


      // ---------------------------------
      // Month boundaries
      // ---------------------------------

      const startOfMonth =
        new Date(
          now.getFullYear(),
          now.getMonth(),
          1
        );

      const endOfMonth =
        new Date(
          now.getFullYear(),
          now.getMonth() + 1,
          0,
          23,
          59,
          59,
          999
        );


      // ---------------------------------
      // Previous month
      // ---------------------------------

      const startOfPreviousMonth =
        new Date(
          now.getFullYear(),
          now.getMonth() - 1,
          1
        );

      const endOfPreviousMonth =
        new Date(
          now.getFullYear(),
          now.getMonth(),
          0,
          23,
          59,
          59,
          999
        );


      // =================================
      // MEMBERS
      // =================================

      const totalMembers =
        await Member.countDocuments({
          isArchived: false,
        });

      const activeMembers =
        await Member.countDocuments({
          status: "active",
          isArchived: false,
        });

      const inactiveMembers =
        await Member.countDocuments({
          status: "inactive",
          isArchived: false,
        });

      const suspendedMembers =
        await Member.countDocuments({
          status: "suspended",
          isArchived: false,
        });

      const expiredMembers =
        await Member.countDocuments({
          status: "expired",
          isArchived: false,
        });


      // =================================
      // NEW MEMBERS
      // =================================

      const newMembersThisMonth =
        await Member.countDocuments({
          joinedAt: {
            $gte: startOfMonth,
            $lte: endOfMonth,
          },
          isArchived: false,
        });

      const newMembersPreviousMonth =
        await Member.countDocuments({
          joinedAt: {
            $gte:
              startOfPreviousMonth,
            $lte:
              endOfPreviousMonth,
          },
          isArchived: false,
        });


      // =================================
      // ATTENDANCE
      // =================================

      const todayCheckIns =
        await Attendance.countDocuments({
          checkIn: {
            $gte: startOfToday,
            $lte: endOfToday,
          },
        });

      const todayCheckedOut =
        await Attendance.countDocuments({
          checkOut: {
            $gte: startOfToday,
            $lte: endOfToday,
          },
        });

      const currentlyInside =
        await Attendance.countDocuments({
          checkIn: {
            $gte: startOfToday,
            $lte: endOfToday,
          },
          checkOut: null,
          status: "checked_in",
        });


      // =================================
      // TRAINERS
      // =================================

      const totalTrainers =
        await Trainer.countDocuments();

      const activeTrainers =
        await Trainer.countDocuments({
          status: "active",
        });

      const availableTrainers =
        await Trainer.countDocuments({
          status: "active",
          availability: "available",
        });


      // =================================
      // SUBSCRIPTIONS
      // =================================

      const activeSubscriptions =
        await Subscription.countDocuments({
          status: "active",
        });

      // ---------------------------------
      // Expiring within 7 days
      // ---------------------------------

      const sevenDaysFromNow =
        new Date(now);

      sevenDaysFromNow.setDate(
        sevenDaysFromNow.getDate() + 7
      );

      const expiringSoon =
        await Subscription.countDocuments({
          status: "active",

          endDate: {
            $gte: now,
            $lte: sevenDaysFromNow,
          },
        });


      // =================================
      // PAYMENTS
      // =================================

      const paymentsThisMonth =
        await Payment.find({
          status: "completed",

          paymentDate: {
            $gte: startOfMonth,
            $lte: endOfMonth,
          },
        }).select("amount");


      const revenueThisMonth =
        paymentsThisMonth.reduce(
          (total, payment) =>
            total + payment.amount,
          0
        );


      const paymentsPreviousMonth =
        await Payment.find({
          status: "completed",

          paymentDate: {
            $gte:
              startOfPreviousMonth,
            $lte:
              endOfPreviousMonth,
          },
        }).select("amount");


      const revenuePreviousMonth =
        paymentsPreviousMonth.reduce(
          (total, payment) =>
            total + payment.amount,
          0
        );


      // =================================
      // TODAY'S TRAINING SESSIONS
      // =================================

      const todayTrainingSessions =
        await TrainingSession.find({
          date: {
            $gte: startOfToday,
            $lte: endOfToday,
          },
        })
          .populate({
            path: "member",
            populate: {
              path: "user",
              select:
                "firstName lastName profileImage",
            },
          })
          .populate({
            path: "trainer",
            populate: {
              path: "user",
              select:
                "firstName lastName profileImage",
            },
          })
          .sort({
            startTime: 1,
          });


      // =================================
      // RECENT PAYMENTS
      // =================================

      const recentPayments =
        await Payment.find({
          status: "completed",
        })
          .populate({
            path: "member",
            populate: {
              path: "user",
              select:
                "firstName lastName",
            },
          })
          .sort({
            paymentDate: -1,
          })
          .limit(10);


      // =================================
      // RECENT CHECK-INS
      // =================================

      const recentCheckIns =
        await Attendance.find()
          .populate({
            path: "member",
            populate: {
              path: "user",
              select:
                "firstName lastName profileImage",
            },
          })
          .sort({
            checkIn: -1,
          })
          .limit(10);


      // =================================
      // RESPONSE
      // =================================

      return res.status(200).json({
        success: true,

        data: {
          overview: {
            totalMembers,
            activeMembers,
            inactiveMembers,
            suspendedMembers,
            expiredMembers,

            newMembersThisMonth,
            newMembersPreviousMonth,

            todayCheckIns,
            todayCheckedOut,
            currentlyInside,

            totalTrainers,
            activeTrainers,
            availableTrainers,

            activeSubscriptions,
            expiringSoon,

            revenueThisMonth,
            revenuePreviousMonth,
          },

          todayTrainingSessions,

          recentPayments,

          recentCheckIns,
        },
      });

    } catch (error) {

      console.error(
        "Dashboard error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to load dashboard.",
      });
    }
  };