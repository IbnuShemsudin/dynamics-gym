import "../models/User.js";
import "../models/MembershipPlan.js";
import Member from "../models/Member.js";
import Trainer from "../models/Trainer.js";
import Subscription from "../models/Subscription.js";
import Payment from "../models/Payment.js";
import Attendance from "../models/Attendance.js";
import TrainingSession from "../models/TrainingSession.js";

const buildMonthBuckets = (now, count = 6) => {
  const buckets = [];

  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const start = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const key = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}`;
    const label = start.toLocaleString("en-US", { month: "short" });
    buckets.push({ key, label, start, revenue: 0, count: 0 });
  }

  return buckets;
};

const buildDayBuckets = (now, count = 7) => {
  const buckets = [];

  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const label = date.toLocaleString("en-US", { weekday: "short" });
    buckets.push({ key, label, checkIns: 0 });
  }

  return buckets;
};

export const getDashboard = async (req, res) => {
  try {
    const now = new Date();

    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date(now);
    endOfToday.setHours(23, 59, 59, 999);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const startOfPreviousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfPreviousMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    const sevenDaysFromNow = new Date(now);
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

    const startOfTrendMonths = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const startOfTrendDays = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
    startOfTrendDays.setHours(0, 0, 0, 0);

    const [
      memberStatsAgg,
      todayCheckIns,
      todayCheckedOut,
      currentlyInside,
      trainerStatsAgg,
      activeSubscriptions,
      expiringSoon,
      pendingPayments,
      paymentTotalsAgg,
      revenueTrendAgg,
      attendanceTrendAgg,
      todayTrainingSessions,
      recentPayments,
      recentCheckIns,
      recentMembers,
      expiringMemberships,
    ] = await Promise.all([
      Member.aggregate([
        { $match: { isArchived: false } },
        {
          $group: {
            _id: null,
            totalMembers: { $sum: 1 },
            activeMembers: {
              $sum: { $cond: [{ $eq: ["$status", "active"] }, 1, 0] },
            },
            inactiveMembers: {
              $sum: { $cond: [{ $eq: ["$status", "inactive"] }, 1, 0] },
            },
            suspendedMembers: {
              $sum: { $cond: [{ $eq: ["$status", "suspended"] }, 1, 0] },
            },
            expiredMembers: {
              $sum: { $cond: [{ $eq: ["$status", "expired"] }, 1, 0] },
            },
            newMembersThisMonth: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $gte: ["$joinedAt", startOfMonth] },
                      { $lte: ["$joinedAt", endOfMonth] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
            newMembersPreviousMonth: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $gte: ["$joinedAt", startOfPreviousMonth] },
                      { $lte: ["$joinedAt", endOfPreviousMonth] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]),

      Attendance.countDocuments({
        checkIn: { $gte: startOfToday, $lte: endOfToday },
      }),

      Attendance.countDocuments({
        checkOut: { $gte: startOfToday, $lte: endOfToday },
      }),

      Attendance.countDocuments({
        checkIn: { $gte: startOfToday, $lte: endOfToday },
        checkOut: null,
        status: "checked_in",
      }),

      Trainer.aggregate([
        {
          $group: {
            _id: null,
            totalTrainers: { $sum: 1 },
            activeTrainers: {
              $sum: { $cond: [{ $eq: ["$status", "active"] }, 1, 0] },
            },
            availableTrainers: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ["$status", "active"] },
                      { $eq: ["$availability", "available"] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]),

      Subscription.countDocuments({ status: "active" }),

      Subscription.countDocuments({
        status: "active",
        endDate: { $gte: now, $lte: sevenDaysFromNow },
      }),

      Payment.countDocuments({ status: "pending" }),

      Payment.aggregate([
        {
          $match: {
            status: "completed",
            paymentDate: { $gte: startOfPreviousMonth, $lte: endOfMonth },
          },
        },
        {
          $group: {
            _id: null,
            revenueThisMonth: {
              $sum: {
                $cond: [{ $gte: ["$paymentDate", startOfMonth] }, "$amount", 0],
              },
            },
            revenuePreviousMonth: {
              $sum: {
                $cond: [{ $lt: ["$paymentDate", startOfMonth] }, "$amount", 0],
              },
            },
          },
        },
      ]),

      Payment.aggregate([
        {
          $match: {
            status: "completed",
            paymentDate: { $gte: startOfTrendMonths, $lte: endOfMonth },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$paymentDate" },
              month: { $month: "$paymentDate" },
            },
            revenue: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
      ]),

      Attendance.aggregate([
        {
          $match: {
            checkIn: { $gte: startOfTrendDays, $lte: endOfToday },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$checkIn" },
              month: { $month: "$checkIn" },
              day: { $dayOfMonth: "$checkIn" },
            },
            checkIns: { $sum: 1 },
          },
        },
      ]),

      TrainingSession.find({
        date: { $gte: startOfToday, $lte: endOfToday },
      })
        .populate({
          path: "member",
          populate: { path: "user", select: "firstName lastName profileImage" },
        })
        .populate({
          path: "trainer",
          populate: { path: "user", select: "firstName lastName profileImage" },
        })
        .sort({ startTime: 1 })
        .limit(8)
        .lean(),

      Payment.find({ status: "completed" })
        .populate({
          path: "member",
          populate: { path: "user", select: "firstName lastName" },
        })
        .sort({ paymentDate: -1 })
        .limit(6)
        .lean(),

      Attendance.find()
        .populate({
          path: "member",
          populate: { path: "user", select: "firstName lastName profileImage" },
        })
        .sort({ checkIn: -1 })
        .limit(6)
        .lean(),

      Member.find({ isArchived: false })
        .populate({ path: "user", select: "firstName lastName email profileImage" })
        .sort({ joinedAt: -1 })
        .limit(5)
        .lean(),

      Subscription.find({
        status: "active",
        endDate: { $gte: now, $lte: sevenDaysFromNow },
      })
        .populate({
          path: "member",
          populate: { path: "user", select: "firstName lastName" },
        })
        .populate({ path: "plan", select: "name" })
        .sort({ endDate: 1 })
        .limit(5)
        .lean(),
    ]);

    const memberStats = memberStatsAgg[0] || {};
    const trainerStats = trainerStatsAgg[0] || {};
    const paymentTotals = paymentTotalsAgg[0] || {};

    const monthBuckets = buildMonthBuckets(now, 6);
    const monthMap = new Map(monthBuckets.map((b) => [b.key, b]));

    for (const row of revenueTrendAgg) {
      const key = `${row._id.year}-${String(row._id.month).padStart(2, "0")}`;
      const bucket = monthMap.get(key);
      if (bucket) {
        bucket.revenue = row.revenue;
        bucket.count = row.count;
      }
    }

    const revenueTrend = monthBuckets.map(({ label, revenue, count }) => ({
      label,
      revenue,
      count,
    }));

    const dayBuckets = buildDayBuckets(now, 7);
    const dayMap = new Map(dayBuckets.map((b) => [b.key, b]));

    for (const row of attendanceTrendAgg) {
      const key = `${row._id.year}-${String(row._id.month).padStart(2, "0")}-${String(row._id.day).padStart(2, "0")}`;
      const bucket = dayMap.get(key);
      if (bucket) {
        bucket.checkIns = row.checkIns;
      }
    }

    const attendanceTrend = dayBuckets.map(({ label, checkIns }) => ({
      label,
      checkIns,
    }));

    return res.status(200).json({
      success: true,
      data: {
        overview: {
          totalMembers: memberStats.totalMembers || 0,
          activeMembers: memberStats.activeMembers || 0,
          inactiveMembers: memberStats.inactiveMembers || 0,
          suspendedMembers: memberStats.suspendedMembers || 0,
          expiredMembers: memberStats.expiredMembers || 0,

          newMembersThisMonth: memberStats.newMembersThisMonth || 0,
          newMembersPreviousMonth: memberStats.newMembersPreviousMonth || 0,

          todayCheckIns,
          todayCheckedOut,
          currentlyInside,

          totalTrainers: trainerStats.totalTrainers || 0,
          activeTrainers: trainerStats.activeTrainers || 0,
          availableTrainers: trainerStats.availableTrainers || 0,

          activeSubscriptions,
          expiringSoon,
          pendingPayments,

          revenueThisMonth: paymentTotals.revenueThisMonth || 0,
          revenuePreviousMonth: paymentTotals.revenuePreviousMonth || 0,
        },
        revenueTrend,
        attendanceTrend,
        todayTrainingSessions,
        recentPayments,
        recentCheckIns,
        recentMembers,
        expiringMemberships,
        generatedAt: now.toISOString(),
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard.",
    });
  }
};
