import Member from "../models/Member.js";
import Payment from "../models/Payment.js";
import Attendance from "../models/Attendance.js"
import Subscription from "../models/Subscription.js";
import Trainer from "../models/Trainer.js";
import TrainingSession from "../models/TrainingSession.js";
// -----------------------------------------
// Member Analytics
// -----------------------------------------

export const getMemberAnalytics =
  async (req, res) => {
    try {

      const now = new Date();

      // ---------------------------------
      // Current year
      // ---------------------------------

      const year =
        Number(req.query.year) ||
        now.getFullYear();


      // ---------------------------------
      // Member status distribution
      // ---------------------------------

      const statusDistribution =
        await Member.aggregate([
          {
            $match: {
              isArchived: false,
            },
          },

          {
            $group: {
              _id: "$status",
              count: {
                $sum: 1,
              },
            },
          },

          {
            $sort: {
              count: -1,
            },
          },
        ]);


      // ---------------------------------
      // Monthly member growth
      // ---------------------------------

      const monthlyGrowth =
        await Member.aggregate([
          {
            $match: {
              isArchived: false,

              joinedAt: {
                $gte: new Date(
                  `${year}-01-01T00:00:00.000Z`
                ),

                $lt: new Date(
                  `${year + 1}-01-01T00:00:00.000Z`
                ),
              },
            },
          },

          {
            $group: {
              _id: {
                month: {
                  $month: "$joinedAt",
                },
              },

              members: {
                $sum: 1,
              },
            },
          },

          {
            $sort: {
              "_id.month": 1,
            },
          },
        ]);


      // ---------------------------------
      // Format all 12 months
      // ---------------------------------

      const months = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ];


      const growth =
        months.map(
          (monthName, index) => {

            const monthData =
              monthlyGrowth.find(
                (item) =>
                  item._id.month ===
                  index + 1
              );

            return {
              month:
                index + 1,

              name:
                monthName,

              members:
                monthData
                  ? monthData.members
                  : 0,
            };
          }
        );


      // ---------------------------------
      // Current month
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


      const newThisMonth =
        await Member.countDocuments({
          joinedAt: {
            $gte: startOfMonth,
            $lte: endOfMonth,
          },

          isArchived: false,
        });


      // ---------------------------------
      // Today
      // ---------------------------------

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


      const newToday =
        await Member.countDocuments({
          joinedAt: {
            $gte: startOfToday,
            $lte: endOfToday,
          },

          isArchived: false,
        });


      // ---------------------------------
      // Response
      // ---------------------------------

      return res.status(200).json({
        success: true,

        data: {
          year,

          statusDistribution,

          monthlyGrowth: growth,

          summary: {
            newToday,

            newThisMonth,
          },
        },
      });

    } catch (error) {

      console.error(
        "Member analytics error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to load member analytics.",
      });
    }
  };

  // -----------------------------------------
// Revenue Analytics
// -----------------------------------------

export const getRevenueAnalytics =
  async (req, res) => {
    try {
      const now = new Date();

      const year =
        Number(req.query.year) ||
        now.getFullYear();

      // ---------------------------------
      // Year boundaries
      // ---------------------------------

      const startOfYear = new Date(
        `${year}-01-01T00:00:00.000Z`
      );

      const endOfYear = new Date(
        `${year + 1}-01-01T00:00:00.000Z`
      );

      // =================================
      // COMPLETED PAYMENTS
      // =================================

      const completedPayments =
        await Payment.find({
          status: "completed",

          paymentDate: {
            $gte: startOfYear,
            $lt: endOfYear,
          },
        }).select(
          "amount currency method paymentDate"
        );

      // =================================
      // REFUNDS
      // =================================

      const refundedPayments =
        await Payment.find({
          status: "refunded",

          paymentDate: {
            $gte: startOfYear,
            $lt: endOfYear,
          },
        }).select(
          "amount refundAmount currency method paymentDate"
        );

      // =================================
      // GROSS REVENUE
      // =================================

      const grossRevenue =
        completedPayments.reduce(
          (total, payment) =>
            total + payment.amount,
          0
        );

      // =================================
      // TOTAL REFUNDS
      // =================================

      const totalRefunds =
        refundedPayments.reduce(
          (total, payment) =>
            total +
            (payment.refundAmount || 0),
          0
        );

      // =================================
      // NET REVENUE
      // =================================

      const netRevenue =
        grossRevenue -
        totalRefunds;

      // =================================
      // TRANSACTIONS
      // =================================

      const transactionCount =
        completedPayments.length;

      const averagePayment =
        transactionCount > 0
          ? grossRevenue /
            transactionCount
          : 0;

      // =================================
      // MONTHLY REVENUE
      // =================================

      const monthlyRevenue =
        await Payment.aggregate([
          {
            $match: {
              status: "completed",

              paymentDate: {
                $gte: startOfYear,
                $lt: endOfYear,
              },
            },
          },

          {
            $group: {
              _id: {
                month: {
                  $month: "$paymentDate",
                },
              },

              revenue: {
                $sum: "$amount",
              },

              transactions: {
                $sum: 1,
              },
            },
          },

          {
            $sort: {
              "_id.month": 1,
            },
          },
        ]);

      // =================================
      // FORMAT 12 MONTHS
      // =================================

      const months = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ];

      const monthly =
        months.map(
          (name, index) => {
            const monthData =
              monthlyRevenue.find(
                (item) =>
                  item._id.month ===
                  index + 1
              );

            return {
              month: index + 1,

              name,

              revenue:
                monthData
                  ? monthData.revenue
                  : 0,

              transactions:
                monthData
                  ? monthData.transactions
                  : 0,
            };
          }
        );

      // =================================
      // PAYMENT METHOD BREAKDOWN
      // =================================

      const paymentMethods =
        await Payment.aggregate([
          {
            $match: {
              status: "completed",

              paymentDate: {
                $gte: startOfYear,
                $lt: endOfYear,
              },
            },
          },

          {
            $group: {
              _id: "$method",

              revenue: {
                $sum: "$amount",
              },

              transactions: {
                $sum: 1,
              },
            },
          },

          {
            $sort: {
              revenue: -1,
            },
          },
        ]);

      // =================================
      // CURRENT MONTH
      // =================================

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
          1
        );

      const currentMonthPayments =
        await Payment.find({
          status: "completed",

          paymentDate: {
            $gte: startOfMonth,
            $lt: endOfMonth,
          },
        }).select("amount");

      const currentMonthRevenue =
        currentMonthPayments.reduce(
          (total, payment) =>
            total + payment.amount,
          0
        );

      // =================================
      // PREVIOUS MONTH
      // =================================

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
          1
        );

      const previousMonthPayments =
        await Payment.find({
          status: "completed",

          paymentDate: {
            $gte:
              startOfPreviousMonth,
            $lt:
              endOfPreviousMonth,
          },
        }).select("amount");

      const previousMonthRevenue =
        previousMonthPayments.reduce(
          (total, payment) =>
            total + payment.amount,
          0
        );

      // =================================
      // REVENUE GROWTH
      // =================================

      let revenueGrowth = 0;

      if (
        previousMonthRevenue > 0
      ) {
        revenueGrowth =
          (
            (currentMonthRevenue -
              previousMonthRevenue) /
            previousMonthRevenue
          ) *
          100;
      }

      // =================================
      // RESPONSE
      // =================================

      return res.status(200).json({
        success: true,

        data: {
          year,

          summary: {
            grossRevenue,

            totalRefunds,

            netRevenue,

            transactionCount,

            averagePayment,

            currentMonthRevenue,

            previousMonthRevenue,

            revenueGrowth,
          },

          monthlyRevenue: monthly,

          paymentMethods,
        },
      });
    } catch (error) {
      console.error(
        "Revenue analytics error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to load revenue analytics.",
      });
    }
  };

  // -----------------------------------------
// Attendance Analytics
// -----------------------------------------

export const getAttendanceAnalytics = async (req, res) => {
  try {
    const now = new Date();

    // ---------------------------------
    // Today
    // ---------------------------------

    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date(now);
    endOfToday.setHours(23, 59, 59, 999);

    // ---------------------------------
    // Today's attendance
    // ---------------------------------

    const todayAttendance = await Attendance.find({
      checkIn: {
        $gte: startOfToday,
        $lte: endOfToday,
      },
    }).select(
      "member checkIn checkOut status checkInMethod"
    );

    const todayCheckIns =
      todayAttendance.length;

    const todayCheckedOut =
      todayAttendance.filter(
        (item) => item.checkOut
      ).length;

    const currentlyInside =
      todayAttendance.filter(
        (item) =>
          item.status === "checked_in" &&
          !item.checkOut
      ).length;

    // ---------------------------------
    // Unique visitors today
    // ---------------------------------

    const uniqueMembersToday =
      new Set(
        todayAttendance.map(
          (item) =>
            item.member.toString()
        )
      ).size;

    // ---------------------------------
    // Daily attendance - last 7 days
    // ---------------------------------

    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(
      sevenDaysAgo.getDate() - 6
    );
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const dailyAttendance =
      await Attendance.aggregate([
        {
          $match: {
            checkIn: {
              $gte: sevenDaysAgo,
              $lte: endOfToday,
            },
          },
        },

        {
          $group: {
            _id: {
              year: {
                $year: "$checkIn",
              },

              month: {
                $month: "$checkIn",
              },

              day: {
                $dayOfMonth: "$checkIn",
              },
            },

            visits: {
              $sum: 1,
            },

            uniqueMembers: {
              $addToSet: "$member",
            },
          },
        },

        {
          $project: {
            _id: 0,

            date: {
              $dateFromParts: {
                year: "$_id.year",
                month: "$_id.month",
                day: "$_id.day",
              },
            },

            visits: 1,

            uniqueMembers: {
              $size: "$uniqueMembers",
            },
          },
        },

        {
          $sort: {
            date: 1,
          },
        },
      ]);

    // ---------------------------------
    // Peak hours
    // ---------------------------------

    const peakHours =
      await Attendance.aggregate([
        {
          $match: {
            checkIn: {
              $gte: sevenDaysAgo,
              $lte: endOfToday,
            },
          },
        },

        {
          $group: {
            _id: {
              hour: {
                $hour: "$checkIn",
              },
            },

            visits: {
              $sum: 1,
            },
          },
        },

        {
          $sort: {
            visits: -1,
          },
        },
      ]);

    // ---------------------------------
    // Average visit duration
    // ---------------------------------

    const durationResult =
      await Attendance.aggregate([
        {
          $match: {
            checkIn: {
              $gte: sevenDaysAgo,
              $lte: endOfToday,
            },

            checkOut: {
              $ne: null,
            },
          },
        },

        {
          $project: {
            durationMinutes: {
              $divide: [
                {
                  $subtract: [
                    "$checkOut",
                    "$checkIn",
                  ],
                },
                1000 * 60,
              ],
            },
          },
        },

        {
          $group: {
            _id: null,

            averageMinutes: {
              $avg:
                "$durationMinutes",
            },
          },
        },
      ]);

    const averageVisitMinutes =
      durationResult.length > 0
        ? Math.round(
            durationResult[0]
              .averageMinutes
          )
        : 0;

    // ---------------------------------
    // Check-in methods
    // ---------------------------------

    const checkInMethods =
      await Attendance.aggregate([
        {
          $match: {
            checkIn: {
              $gte: sevenDaysAgo,
              $lte: endOfToday,
            },
          },
        },

        {
          $group: {
            _id: "$checkInMethod",

            visits: {
              $sum: 1,
            },
          },
        },

        {
          $sort: {
            visits: -1,
          },
        },
      ]);

    // ---------------------------------
    // Response
    // ---------------------------------

    return res.status(200).json({
      success: true,

      data: {
        summary: {
          todayCheckIns,
          todayCheckedOut,
          currentlyInside,
          uniqueMembersToday,
          averageVisitMinutes,
        },

        dailyAttendance,

        peakHours,

        checkInMethods,
      },
    });
  } catch (error) {
    console.error(
      "Attendance analytics error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load attendance analytics.",
    });
  }
};

// -----------------------------------------
// Subscription Analytics
// -----------------------------------------

export const getSubscriptionAnalytics =
  async (req, res) => {
    try {
      const now = new Date();

      // ---------------------------------
      // Date ranges
      // ---------------------------------

      const sevenDaysFromNow =
        new Date(now);

      sevenDaysFromNow.setDate(
        sevenDaysFromNow.getDate() + 7
      );

      const thirtyDaysFromNow =
        new Date(now);

      thirtyDaysFromNow.setDate(
        thirtyDaysFromNow.getDate() + 30
      );

      // ---------------------------------
      // Status distribution
      // ---------------------------------

      const statusDistribution =
        await Subscription.aggregate([
          {
            $group: {
              _id: "$status",

              count: {
                $sum: 1,
              },
            },
          },

          {
            $sort: {
              count: -1,
            },
          },
        ]);

      // ---------------------------------
      // Payment status distribution
      // ---------------------------------

      const paymentStatusDistribution =
        await Subscription.aggregate([
          {
            $group: {
              _id: "$paymentStatus",

              count: {
                $sum: 1,
              },
            },
          },

          {
            $sort: {
              count: -1,
            },
          },
        ]);

      // ---------------------------------
      // Active subscriptions
      // ---------------------------------

      const activeSubscriptions =
        await Subscription.countDocuments({
          status: "active",
        });

      // ---------------------------------
      // Expired subscriptions
      // ---------------------------------

      const expiredSubscriptions =
        await Subscription.countDocuments({
          status: "expired",
        });

      // ---------------------------------
      // Cancelled subscriptions
      // ---------------------------------

      const cancelledSubscriptions =
        await Subscription.countDocuments({
          status: "cancelled",
        });

      // ---------------------------------
      // Expiring within 7 days
      // ---------------------------------

      const expiringIn7Days =
        await Subscription.countDocuments({
          status: "active",

          endDate: {
            $gte: now,
            $lte: sevenDaysFromNow,
          },
        });

      // ---------------------------------
      // Expiring within 30 days
      // ---------------------------------

      const expiringIn30Days =
        await Subscription.countDocuments({
          status: "active",

          endDate: {
            $gte: now,
            $lte: thirtyDaysFromNow,
          },
        });

      // ---------------------------------
      // Paid subscriptions
      // ---------------------------------

      const paidSubscriptions =
        await Subscription.countDocuments({
          paymentStatus: "paid",
        });

      // ---------------------------------
      // Unpaid subscriptions
      // ---------------------------------

      const unpaidSubscriptions =
        await Subscription.countDocuments({
          paymentStatus: "unpaid",
        });

      // ---------------------------------
      // Monthly subscriptions
      // ---------------------------------

      const startOfYear =
        new Date(
          now.getFullYear(),
          0,
          1
        );

      const endOfYear =
        new Date(
          now.getFullYear() + 1,
          0,
          1
        );

      const monthlySubscriptions =
        await Subscription.aggregate([
          {
            $match: {
              createdAt: {
                $gte: startOfYear,
                $lt: endOfYear,
              },
            },
          },

          {
            $group: {
              _id: {
                month: {
                  $month: "$createdAt",
                },
              },

              subscriptions: {
                $sum: 1,
              },

              revenue: {
                $sum: "$price",
              },
            },
          },

          {
            $sort: {
              "_id.month": 1,
            },
          },
        ]);

      // ---------------------------------
      // Format months
      // ---------------------------------

      const months = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ];

      const monthly =
        months.map(
          (name, index) => {
            const data =
              monthlySubscriptions.find(
                (item) =>
                  item._id.month ===
                  index + 1
              );

            return {
              month: index + 1,

              name,

              subscriptions:
                data
                  ? data.subscriptions
                  : 0,

              revenue:
                data
                  ? data.revenue
                  : 0,
            };
          }
        );

      // ---------------------------------
      // Popular plans
      // ---------------------------------

      const popularPlans =
        await Subscription.aggregate([
          {
            $group: {
              _id: "$plan",

              subscriptions: {
                $sum: 1,
              },

              revenue: {
                $sum: "$price",
              },
            },
          },

          {
            $sort: {
              subscriptions: -1,
            },
          },

          {
            $limit: 10,
          },
        ]);

      // ---------------------------------
      // Summary
      // ---------------------------------

      const totalSubscriptions =
        await Subscription.countDocuments();

      const totalSubscriptionValue =
        await Subscription.aggregate([
          {
            $group: {
              _id: null,

              total: {
                $sum: "$price",
              },
            },
          },
        ]);

      const subscriptionValue =
        totalSubscriptionValue.length > 0
          ? totalSubscriptionValue[0].total
          : 0;

      // ---------------------------------
      // Response
      // ---------------------------------

      return res.status(200).json({
        success: true,

        data: {
          summary: {
            totalSubscriptions,

            activeSubscriptions,

            expiredSubscriptions,

            cancelledSubscriptions,

            expiringIn7Days,

            expiringIn30Days,

            paidSubscriptions,

            unpaidSubscriptions,

            subscriptionValue,
          },

          statusDistribution,

          paymentStatusDistribution,

          monthlySubscriptions: monthly,

          popularPlans,
        },
      });
    } catch (error) {
      console.error(
        "Subscription analytics error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to load subscription analytics.",
      });
    }
  };

  // -----------------------------------------
// Trainer Analytics
// -----------------------------------------

export const getTrainerAnalytics = async (req, res) => {
  try {
    const now = new Date();

    // ---------------------------------
    // Today
    // ---------------------------------

    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date(now);
    endOfToday.setHours(23, 59, 59, 999);

    // ---------------------------------
    // Trainer counts
    // ---------------------------------

    const totalTrainers =
      await Trainer.countDocuments();

    const activeTrainers =
      await Trainer.countDocuments({
        status: "active",
      });

    const inactiveTrainers =
      await Trainer.countDocuments({
        status: "inactive",
      });

    const suspendedTrainers =
      await Trainer.countDocuments({
        status: "suspended",
      });

    // ---------------------------------
    // Availability
    // ---------------------------------

    const availableTrainers =
      await Trainer.countDocuments({
        status: "active",
        availability: "available",
      });

    const busyTrainers =
      await Trainer.countDocuments({
        status: "active",
        availability: "busy",
      });

    const trainersOnLeave =
      await Trainer.countDocuments({
        availability: "on_leave",
      });

    const trainersOff =
      await Trainer.countDocuments({
        availability: "off",
      });

    // ---------------------------------
    // Today's sessions
    // ---------------------------------

    const todaySessions =
      await TrainingSession.countDocuments({
        date: {
          $gte: startOfToday,
          $lte: endOfToday,
        },
      });

    const todayCompleted =
      await TrainingSession.countDocuments({
        date: {
          $gte: startOfToday,
          $lte: endOfToday,
        },
        status: "completed",
      });

    const todayScheduled =
      await TrainingSession.countDocuments({
        date: {
          $gte: startOfToday,
          $lte: endOfToday,
        },
        status: {
          $in: [
            "scheduled",
            "confirmed",
          ],
        },
      });

    // ---------------------------------
    // All session status counts
    // ---------------------------------

    const sessionStatusDistribution =
      await TrainingSession.aggregate([
        {
          $group: {
            _id: "$status",

            count: {
              $sum: 1,
            },
          },
        },

        {
          $sort: {
            count: -1,
          },
        },
      ]);

    // ---------------------------------
    // Total sessions
    // ---------------------------------

    const totalSessions =
      await TrainingSession.countDocuments();

    const completedSessions =
      await TrainingSession.countDocuments({
        status: "completed",
      });

    const scheduledSessions =
      await TrainingSession.countDocuments({
        status: {
          $in: [
            "scheduled",
            "confirmed",
          ],
        },
      });

    const cancelledSessions =
      await TrainingSession.countDocuments({
        status: "cancelled",
      });

    const noShowSessions =
      await TrainingSession.countDocuments({
        status: "no_show",
      });

    // ---------------------------------
    // Sessions by trainer
    // ---------------------------------

    const sessionsByTrainer =
      await TrainingSession.aggregate([
        {
          $group: {
            _id: "$trainer",

            totalSessions: {
              $sum: 1,
            },

            completedSessions: {
              $sum: {
                $cond: [
                  {
                    $eq: [
                      "$status",
                      "completed",
                    ],
                  },
                  1,
                  0,
                ],
              },
            },

            scheduledSessions: {
              $sum: {
                $cond: [
                  {
                    $in: [
                      "$status",
                      [
                        "scheduled",
                        "confirmed",
                      ],
                    ],
                  },
                  1,
                  0,
                ],
              },
            },

            cancelledSessions: {
              $sum: {
                $cond: [
                  {
                    $eq: [
                      "$status",
                      "cancelled",
                    ],
                  },
                  1,
                  0,
                ],
              },
            },

            totalMinutes: {
              $sum: "$durationMinutes",
            },
          },
        },

        {
          $sort: {
            totalSessions: -1,
          },
        },

        {
          $limit: 20,
        },

        {
          $lookup: {
            from: "trainers",

            localField: "_id",

            foreignField: "_id",

            as: "trainer",
          },
        },

        {
          $unwind: {
            path: "$trainer",

            preserveNullAndEmptyArrays: true,
          },
        },

        {
          $lookup: {
            from: "users",

            localField: "trainer.user",

            foreignField: "_id",

            as: "user",
          },
        },

        {
          $unwind: {
            path: "$user",

            preserveNullAndEmptyArrays: true,
          },
        },

        {
          $project: {
            _id: 0,

            trainerId: "$trainer._id",

            trainerNumber:
              "$trainer.trainerNumber",

            firstName:
              "$user.firstName",

            lastName:
              "$user.lastName",

            specialization:
              "$trainer.specialization",

            availability:
              "$trainer.availability",

            status:
              "$trainer.status",

            totalSessions: 1,

            completedSessions: 1,

            scheduledSessions: 1,

            cancelledSessions: 1,

            totalMinutes: 1,
          },
        },
      ]);

    // ---------------------------------
    // Average session duration
    // ---------------------------------

    const durationResult =
      await TrainingSession.aggregate([
        {
          $match: {
            status: "completed",
          },
        },

        {
          $group: {
            _id: null,

            averageDuration: {
              $avg: "$durationMinutes",
            },
          },
        },
      ]);

    const averageSessionDuration =
      durationResult.length > 0
        ? Math.round(
            durationResult[0]
              .averageDuration
          )
        : 0;

    // ---------------------------------
    // Session types
    // ---------------------------------

    const sessionTypes =
      await TrainingSession.aggregate([
        {
          $group: {
            _id: "$sessionType",

            count: {
              $sum: 1,
            },
          },
        },

        {
          $sort: {
            count: -1,
          },
        },
      ]);

    // ---------------------------------
    // Response
    // ---------------------------------

    return res.status(200).json({
      success: true,

      data: {
        summary: {
          totalTrainers,

          activeTrainers,

          inactiveTrainers,

          suspendedTrainers,

          availableTrainers,

          busyTrainers,

          trainersOnLeave,

          trainersOff,

          totalSessions,

          completedSessions,

          scheduledSessions,

          cancelledSessions,

          noShowSessions,

          todaySessions,

          todayCompleted,

          todayScheduled,

          averageSessionDuration,
        },

        sessionStatusDistribution,

        sessionsByTrainer,

        sessionTypes,
      },
    });
  } catch (error) {
    console.error(
      "Trainer analytics error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load trainer analytics.",
    });
  }
};

// -----------------------------------------
// Expiring Memberships
// -----------------------------------------

export const getExpiringMemberships = async (
  req,
  res
) => {
  try {
    const now = new Date();

    const thirtyDaysFromNow = new Date(now);

    thirtyDaysFromNow.setDate(
      thirtyDaysFromNow.getDate() + 30
    );

    // ---------------------------------
    // Find expiring subscriptions
    // ---------------------------------

    const subscriptions =
      await Subscription.find({
        status: "active",

        endDate: {
          $gte: now,
          $lte: thirtyDaysFromNow,
        },
      })
        .populate({
          path: "member",
          populate: {
            path: "user",
            select:
              "firstName lastName email phone profileImage",
          },
        })
        .populate({
          path: "plan",
          select:
            "name durationDays price currency",
        })
        .sort({
          endDate: 1,
        });

    // ---------------------------------
    // Calculate days remaining
    // ---------------------------------

    const data = subscriptions.map(
      (subscription) => {
        const difference =
          subscription.endDate.getTime() -
          now.getTime();

        const daysRemaining = Math.ceil(
          difference /
            (1000 * 60 * 60 * 24)
        );

        return {
          subscriptionId:
            subscription._id,

          member:
            subscription.member,

          plan:
            subscription.plan,

          startDate:
            subscription.startDate,

          endDate:
            subscription.endDate,

          daysRemaining,

          price:
            subscription.price,

          currency:
            subscription.currency,

          paymentStatus:
            subscription.paymentStatus,

          autoRenew:
            subscription.autoRenew,

          status:
            subscription.status,
        };
      }
    );

    // ---------------------------------
    // Categories
    // ---------------------------------

    const expiringIn7Days =
      data.filter(
        (item) =>
          item.daysRemaining <= 7
      );

    const expiringIn30Days =
      data.filter(
        (item) =>
          item.daysRemaining <= 30
      );

    // ---------------------------------
    // Response
    // ---------------------------------

    return res.status(200).json({
      success: true,

      data: {
        summary: {
          expiringIn7Days:
            expiringIn7Days.length,

          expiringIn30Days:
            expiringIn30Days.length,
        },

        memberships: data,
      },
    });
  } catch (error) {
    console.error(
      "Expiring memberships error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load expiring memberships.",
    });
  }
};

// -----------------------------------------
// Expired Memberships
// -----------------------------------------

export const getExpiredMemberships = async (
  req,
  res
) => {
  try {
    const subscriptions =
      await Subscription.find({
        $or: [
          {
            status: "expired",
          },

          {
            status: "active",

            endDate: {
              $lt: new Date(),
            },
          },
        ],
      })
        .populate({
          path: "member",
          populate: {
            path: "user",
            select:
              "firstName lastName email phone profileImage",
          },
        })
        .populate({
          path: "plan",
          select:
            "name durationDays price currency",
        })
        .sort({
          endDate: -1,
        });

    const data = subscriptions.map(
      (subscription) => {
        const difference =
          new Date().getTime() -
          subscription.endDate.getTime();

        const daysExpired = Math.floor(
          difference /
            (1000 * 60 * 60 * 24)
        );

        return {
          subscriptionId:
            subscription._id,

          member:
            subscription.member,

          plan:
            subscription.plan,

          startDate:
            subscription.startDate,

          endDate:
            subscription.endDate,

          daysExpired,

          price:
            subscription.price,

          currency:
            subscription.currency,

          paymentStatus:
            subscription.paymentStatus,

          status:
            subscription.status,
        };
      }
    );

    return res.status(200).json({
      success: true,

      data: {
        total:
          data.length,

        memberships:
          data,
      },
    });
  } catch (error) {
    console.error(
      "Expired memberships error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load expired memberships.",
    });
  }
};

// -----------------------------------------
// Recent Activity
// -----------------------------------------

export const getRecentActivity = async (
  req,
  res
) => {
  try {
    const limit = Math.min(
      Number(req.query.limit) || 20,
      100
    );

    // ---------------------------------
    // Recent payments
    // ---------------------------------

    const payments =
      await Payment.find()
        .populate({
          path: "member",
          populate: {
            path: "user",
            select:
              "firstName lastName",
          },
        })
        .sort({
          createdAt: -1,
        })
        .limit(limit)
        .lean();

    // ---------------------------------
    // Recent attendance
    // ---------------------------------

    const attendance =
      await Attendance.find()
        .populate({
          path: "member",
          populate: {
            path: "user",
            select:
              "firstName lastName",
          },
        })
        .sort({
          createdAt: -1,
        })
        .limit(limit)
        .lean();

    // ---------------------------------
    // Recent members
    // ---------------------------------

    const members =
      await Member.find()
        .populate({
          path: "user",
          select:
            "firstName lastName email",
        })
        .sort({
          createdAt: -1,
        })
        .limit(limit)
        .lean();

    // ---------------------------------
    // Recent subscriptions
    // ---------------------------------

    const subscriptions =
      await Subscription.find()
        .populate({
          path: "member",
          populate: {
            path: "user",
            select:
              "firstName lastName",
          },
        })
        .populate({
          path: "plan",
          select: "name",
        })
        .sort({
          createdAt: -1,
        })
        .limit(limit)
        .lean();

    // ---------------------------------
    // Recent training sessions
    // ---------------------------------

    const trainingSessions =
      await TrainingSession.find()
        .populate({
          path: "member",
          populate: {
            path: "user",
            select:
              "firstName lastName",
          },
        })
        .populate({
          path: "trainer",
          populate: {
            path: "user",
            select:
              "firstName lastName",
          },
        })
        .sort({
          createdAt: -1,
        })
        .limit(limit)
        .lean();

    // ---------------------------------
    // Build activity list
    // ---------------------------------

    const activities = [];

    // ---------------------------------
    // Member activities
    // ---------------------------------

    for (const member of members) {
      const firstName =
        member.user?.firstName || "";

      const lastName =
        member.user?.lastName || "";

      activities.push({
        type: "member_created",

        title: "New member registered",

        description:
          `${firstName} ${lastName}`.trim(),

        entityId: member._id,

        timestamp:
          member.createdAt,

        data: {
          memberNumber:
            member.memberNumber,
        },
      });
    }

    // ---------------------------------
    // Payment activities
    // ---------------------------------

    for (const payment of payments) {
      const firstName =
        payment.member?.user?.firstName ||
        "";

      const lastName =
        payment.member?.user?.lastName ||
        "";

      activities.push({
        type: "payment_received",

        title: "Payment received",

        description:
          `${firstName} ${lastName}`.trim(),

        entityId: payment._id,

        timestamp:
          payment.createdAt,

        data: {
          amount:
            payment.amount,

          currency:
            payment.currency,

          method:
            payment.method,

          status:
            payment.status,
        },
      });
    }

    // ---------------------------------
    // Attendance activities
    // ---------------------------------

    for (const item of attendance) {
      const firstName =
        item.member?.user?.firstName ||
        "";

      const lastName =
        item.member?.user?.lastName ||
        "";

      activities.push({
        type:
          item.status ===
          "checked_out"
            ? "member_checkout"
            : "member_checkin",

        title:
          item.status ===
          "checked_out"
            ? "Member checked out"
            : "Member checked in",

        description:
          `${firstName} ${lastName}`.trim(),

        entityId: item._id,

        timestamp:
          item.status ===
          "checked_out"
            ? item.checkOut ||
              item.updatedAt
            : item.checkIn,

        data: {
          checkInMethod:
            item.checkInMethod,

          status:
            item.status,
        },
      });
    }

    // ---------------------------------
    // Subscription activities
    // ---------------------------------

    for (
      const subscription of subscriptions
    ) {
      const firstName =
        subscription.member?.user
          ?.firstName || "";

      const lastName =
        subscription.member?.user
          ?.lastName || "";

      activities.push({
        type: "subscription_created",

        title:
          "New subscription created",

        description:
          `${firstName} ${lastName}`.trim(),

        entityId:
          subscription._id,

        timestamp:
          subscription.createdAt,

        data: {
          plan:
            subscription.plan?.name ||
            null,

          price:
            subscription.price,

          currency:
            subscription.currency,

          status:
            subscription.status,

          paymentStatus:
            subscription.paymentStatus,
        },
      });
    }

    // ---------------------------------
    // Training activities
    // ---------------------------------

    for (
      const session of trainingSessions
    ) {
      const memberName =
        `${session.member?.user?.firstName || ""} ${
          session.member?.user?.lastName || ""
        }`.trim();

      const trainerName =
        `${session.trainer?.user?.firstName || ""} ${
          session.trainer?.user?.lastName || ""
        }`.trim();

      activities.push({
        type: "training_session",

        title:
          "Training session " +
          session.status,

        description:
          `${memberName} with ${trainerName}`,

        entityId:
          session._id,

        timestamp:
          session.updatedAt ||
          session.createdAt,

        data: {
          sessionType:
            session.sessionType,

          status:
            session.status,

          durationMinutes:
            session.durationMinutes,
        },
      });
    }

    // ---------------------------------
    // Sort all activities
    // ---------------------------------

    activities.sort(
      (a, b) =>
        new Date(b.timestamp) -
        new Date(a.timestamp)
    );

    // ---------------------------------
    // Limit final result
    // ---------------------------------

    const recentActivities =
      activities.slice(0, limit);

    // ---------------------------------
    // Response
    // ---------------------------------

    return res.status(200).json({
      success: true,

      data: {
        activities:
          recentActivities,

        count:
          recentActivities.length,
      },
    });
  } catch (error) {
    console.error(
      "Recent activity error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load recent activity.",
    });
  }
};