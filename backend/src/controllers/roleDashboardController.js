import Member from "../models/Member.js";
import Trainer from "../models/Trainer.js";
import Subscription from "../models/Subscription.js";
import Payment from "../models/Payment.js";
import Attendance from "../models/Attendance.js";
import TrainingSession from "../models/TrainingSession.js";

export const getRoleDashboard = async (req, res) => {
  try {
    const user = req.user;
    const role = user.role;

    const now = new Date();

    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date(now);
    endOfToday.setHours(23, 59, 59, 999);

    const data = {
      role,
      sections: {},
    };

    // ===============================
    // ADMIN / MANAGER
    // ===============================

    if (role === "admin" || role === "manager") {
      const totalMembers =
        await Member.countDocuments({
          isArchived: false,
        });

      const activeMembers =
        await Member.countDocuments({
          status: "active",
          isArchived: false,
        });

      const activeSubscriptions =
        await Subscription.countDocuments({
          status: "active",
        });

      const todayCheckIns =
        await Attendance.countDocuments({
          checkIn: {
            $gte: startOfToday,
            $lte: endOfToday,
          },
        });

      const revenueResult =
        await Payment.aggregate([
          {
            $match: {
              status: "completed",
            },
          },
          {
            $group: {
              _id: null,
              revenue: {
                $sum: "$amount",
              },
            },
          },
        ]);

      const totalRevenue =
        revenueResult.length > 0
          ? revenueResult[0].revenue
          : 0;

      data.sections.overview = {
        totalMembers,
        activeMembers,
        activeSubscriptions,
        todayCheckIns,
        totalRevenue,
      };
    }

    // ===============================
    // RECEPTIONIST
    // ===============================

    if (role === "receptionist") {
      const todayCheckIns =
        await Attendance.countDocuments({
          checkIn: {
            $gte: startOfToday,
            $lte: endOfToday,
          },
        });

      const currentlyInside =
        await Attendance.countDocuments({
          status: "checked_in",
          checkOut: null,
        });

      const expiringSoon =
        await Subscription.countDocuments({
          status: "active",
          endDate: {
            $gte: now,
            $lte: new Date(
              now.getTime() +
                7 * 24 * 60 * 60 * 1000
            ),
          },
        });

      data.sections.reception = {
        todayCheckIns,
        currentlyInside,
        expiringSoon,
      };
    }

    // ===============================
    // TRAINER
    // ===============================

    if (role === "trainer") {
      const trainer =
        await Trainer.findOne({
          user: user._id,
        });

      if (trainer) {
        const todaySessions =
          await TrainingSession.find({
            trainer: trainer._id,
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
            .sort({
              startTime: 1,
            });

        const totalSessions =
          await TrainingSession.countDocuments({
            trainer: trainer._id,
          });

        data.sections.trainer = {
          totalSessions,
          todaySessions,
        };
      }
    }

    // ===============================
    // MEMBER
    // ===============================

    if (role === "member") {
      const member =
        await Member.findOne({
          user: user._id,
        });

      if (member) {
        const subscription =
          await Subscription.findOne({
            member: member._id,
            status: "active",
          })
            .populate("plan");

        const recentAttendance =
          await Attendance.find({
            member: member._id,
          })
            .sort({
              checkIn: -1,
            })
            .limit(5);

        data.sections.member = {
          subscription,
          recentAttendance,
        };
      }
    }

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error(
      "Role dashboard error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to load dashboard.",
    });
  }
};