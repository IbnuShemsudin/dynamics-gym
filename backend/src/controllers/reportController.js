import mongoose from "mongoose";

import Member from "../models/Member.js";
import Subscription from "../models/Subscription.js";
import Payment from "../models/Payment.js";
import Attendance from "../models/Attendance.js";
import TrainingSession from "../models/TrainingSession.js";
import Trainer from "../models/Trainer.js";


// ============================================================
// Helpers
// ============================================================

const getDateRange = (range) => {
  const end = new Date();
  const start = new Date();

  end.setHours(23, 59, 59, 999);

  switch (range) {
    case "7d":
      start.setDate(start.getDate() - 6);
      break;

    case "30d":
      start.setDate(start.getDate() - 29);
      break;

    case "3m":
      start.setMonth(start.getMonth() - 3);
      start.setDate(1);
      break;

    case "6m":
      start.setMonth(start.getMonth() - 6);
      start.setDate(1);
      break;

    case "8m":
      start.setMonth(start.getMonth() - 7);
      start.setDate(1);
      break;

    case "year":
      start.setMonth(0);
      start.setDate(1);
      break;

    default:
      start.setMonth(start.getMonth() - 7);
      start.setDate(1);
  }

  start.setHours(0, 0, 0, 0);

  return { start, end };
};


// ============================================================
// GET REPORT OVERVIEW
// ============================================================

export const getReportOverview = async (req, res) => {
  try {
    const range = req.query.range || "8m";

    const { start, end } = getDateRange(range);

    // --------------------------------------------------------
    // BASIC COUNTS
    // --------------------------------------------------------

    const [
      totalMembers,
      newMembers,
      activeMembers,
      totalRevenueResult,
      attendanceCount,
      uniqueAttendanceMembers,
      totalSessions,
      completedSessions,
      scheduledSessions,
      cancelledSessions,
    ] = await Promise.all([
      Member.countDocuments({
        isArchived: false,
      }),

      Member.countDocuments({
        isArchived: false,
        joinedAt: {
          $gte: start,
          $lte: end,
        },
      }),

      Member.countDocuments({
        isArchived: false,
        status: "active",
      }),

      Payment.aggregate([
        {
          $match: {
            status: "completed",
            paymentDate: {
              $gte: start,
              $lte: end,
            },
          },
        },
        {
          $group: {
            _id: null,
            total: {
              $sum: "$amount",
            },
          },
        },
      ]),

      Attendance.countDocuments({
        checkIn: {
          $gte: start,
          $lte: end,
        },
      }),

      Attendance.distinct("member", {
        checkIn: {
          $gte: start,
          $lte: end,
        },
      }),

      TrainingSession.countDocuments({
        date: {
          $gte: start,
          $lte: end,
        },
      }),

      TrainingSession.countDocuments({
        date: {
          $gte: start,
          $lte: end,
        },
        status: "completed",
      }),

      TrainingSession.countDocuments({
        date: {
          $gte: start,
          $lte: end,
        },
        status: {
          $in: ["scheduled", "confirmed"],
        },
      }),

      TrainingSession.countDocuments({
        date: {
          $gte: start,
          $lte: end,
        },
        status: "cancelled",
      }),
    ]);


    // --------------------------------------------------------
    // REVENUE
    // --------------------------------------------------------

    const totalRevenue =
      totalRevenueResult[0]?.total || 0;


    // --------------------------------------------------------
    // MEMBERSHIP STATUS
    // --------------------------------------------------------

    const membershipStatus =
      await Subscription.aggregate([
        {
          $match: {
            createdAt: {
              $lte: end,
            },
          },
        },

        {
          $group: {
            _id: "$status",
            value: {
              $sum: 1,
            },
          },
        },
      ]);


    const membershipMap = {
      active: 0,
      pending: 0,
      expired: 0,
      cancelled: 0,
      suspended: 0,
    };

    membershipStatus.forEach((item) => {
      membershipMap[item._id] = item.value;
    });


    const membershipTotal =
      Object.values(membershipMap).reduce(
        (sum, value) => sum + value,
        0
      );


    // --------------------------------------------------------
    // MONTHLY REVENUE
    // --------------------------------------------------------

    const monthlyRevenue =
      await Payment.aggregate([
        {
          $match: {
            status: "completed",
            paymentDate: {
              $gte: start,
              $lte: end,
            },
          },
        },

        {
          $group: {
            _id: {
              year: {
                $year: "$paymentDate",
              },

              month: {
                $month: "$paymentDate",
              },
            },

            value: {
              $sum: "$amount",
            },
          },
        },

        {
          $sort: {
            "_id.year": 1,
            "_id.month": 1,
          },
        },
      ]);


    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];


    const revenueData = monthlyRevenue.map(
      (item) => ({
        month:
          monthNames[item._id.month - 1],

        value: item.value,

        year: item._id.year,

        monthNumber: item._id.month,
      })
    );


    // --------------------------------------------------------
    // ATTENDANCE
    // --------------------------------------------------------

    const currentlyInside =
      await Attendance.countDocuments({
        status: "checked_in",
      });


    const attendanceCoverage =
      activeMembers > 0
        ? Math.min(
            100,
            Number(
              (
                (uniqueAttendanceMembers.length /
                  activeMembers) *
                100
              ).toFixed(1)
            )
          )
        : 0;


    // --------------------------------------------------------
    // TRAINING COMPLETION
    // --------------------------------------------------------

    const completionRate =
      totalSessions > 0
        ? Number(
            (
              (completedSessions /
                totalSessions) *
              100
            ).toFixed(1)
          )
        : 0;


    // --------------------------------------------------------
    // TRAINER PERFORMANCE
    // --------------------------------------------------------

    const trainerPerformance =
      await TrainingSession.aggregate([
        {
          $match: {
            date: {
              $gte: start,
              $lte: end,
            },
          },
        },

        {
          $group: {
            _id: "$trainer",

            sessions: {
              $sum: 1,
            },

            completed: {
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
          },
        },

        {
          $sort: {
            completed: -1,
          },
        },

        {
          $limit: 10,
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
            _id: 1,

            sessions: 1,

            completed: 1,

            rate: {
              $cond: [
                {
                  $gt: ["$sessions", 0],
                },

                {
                  $round: [
                    {
                      $multiply: [
                        {
                          $divide: [
                            "$completed",
                            "$sessions",
                          ],
                        },

                        100,
                      ],
                    },

                    1,
                  ],
                },

                0,
              ],
            },

            name: {
              $trim: {
                input: {
                  $concat: [
                    {
                      $ifNull: [
                        "$user.firstName",
                        "",
                      ],
                    },

                    " ",

                    {
                      $ifNull: [
                        "$user.lastName",
                        "",
                      ],
                    },
                  ],
                },
              },
            },
          },
        },
      ]);


    // --------------------------------------------------------
    // RESPONSE
    // --------------------------------------------------------

    res.json({
      success: true,

      data: {
        range,

        period: {
          start,
          end,
        },

        overview: {
          totalRevenue,

          totalMembers,

          activeMembers,

          newMembers,

          attendanceCount,

          attendanceCoverage,

          currentlyInside,
        },

        membership: {
          active: membershipMap.active,

          pending: membershipMap.pending,

          expired: membershipMap.expired,

          cancelled: membershipMap.cancelled,

          suspended: membershipMap.suspended,

          total: membershipTotal,
        },

        revenue: revenueData,

        attendance: {
          totalCheckIns: attendanceCount,

          uniqueMembers:
            uniqueAttendanceMembers.length,

          currentlyInside,

          coverage: attendanceCoverage,
        },

        sessions: {
          total: totalSessions,

          completed: completedSessions,

          scheduled: scheduledSessions,

          cancelled: cancelledSessions,

          completionRate,
        },

        trainerPerformance,
      },
    });
  } catch (error) {
    console.error(
      "REPORT OVERVIEW ERROR:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Failed to generate report",
      error: error.message,
    });
  }
};