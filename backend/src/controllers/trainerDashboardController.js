import Trainer from "../models/Trainer.js";
import TrainerAssignment from "../models/TrainerAssignment.js";
import TrainingSession from "../models/TrainingSession.js";


// -----------------------------------------
// Get Trainer Dashboard
// -----------------------------------------

export const getTrainerDashboard =
  async (req, res) => {
    try {
      const { trainerId } = req.params;

      // ---------------------------------
      // Find trainer
      // ---------------------------------

      const trainer =
        await Trainer.findById(
          trainerId
        ).populate(
          "user",
          "firstName lastName email phone profileImage"
        );

      if (!trainer) {
        return res.status(404).json({
          success: false,
          message:
            "Trainer not found.",
        });
      }

      // ---------------------------------
      // Date boundaries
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
      // Active members
      // ---------------------------------

      const activeAssignments =
        await TrainerAssignment.find({
          trainer: trainerId,
          status: "active",
        }).populate({
          path: "member",
          populate: {
            path: "user",
            select:
              "firstName lastName email phone profileImage",
          },
        });

      const activeMembers =
        activeAssignments.map(
          (assignment) =>
            assignment.member
        );

      // ---------------------------------
      // Today's sessions
      // ---------------------------------

      const todaySessions =
        await TrainingSession.find({
          trainer: trainerId,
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

      // ---------------------------------
      // Upcoming sessions
      // ---------------------------------

      const upcomingSessions =
        await TrainingSession.find({
          trainer: trainerId,
          date: {
            $gte: startOfToday,
          },
          status: {
            $in: [
              "scheduled",
              "confirmed",
            ],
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
            date: 1,
            startTime: 1,
          })
          .limit(10);

      // ---------------------------------
      // Completed sessions this month
      // ---------------------------------

      const completedThisMonth =
        await TrainingSession.countDocuments(
          {
            trainer: trainerId,
            status: "completed",
            date: {
              $gte: startOfMonth,
              $lte: endOfMonth,
            },
          }
        );

      // ---------------------------------
      // Total sessions this month
      // ---------------------------------

      const totalThisMonth =
        await TrainingSession.countDocuments(
          {
            trainer: trainerId,
            date: {
              $gte: startOfMonth,
              $lte: endOfMonth,
            },
          }
        );

      // ---------------------------------
      // Cancelled sessions this month
      // ---------------------------------

      const cancelledThisMonth =
        await TrainingSession.countDocuments(
          {
            trainer: trainerId,
            status: "cancelled",
            date: {
              $gte: startOfMonth,
              $lte: endOfMonth,
            },
          }
        );

      // ---------------------------------
      // No-show sessions this month
      // ---------------------------------

      const noShowThisMonth =
        await TrainingSession.countDocuments(
          {
            trainer: trainerId,
            status: "no_show",
            date: {
              $gte: startOfMonth,
              $lte: endOfMonth,
            },
          }
        );

      // ---------------------------------
      // Response
      // ---------------------------------

      return res.status(200).json({
        success: true,

        data: {
          trainer,

          summary: {
            activeMembers:
              activeMembers.length,

            todaySessions:
              todaySessions.length,

            upcomingSessions:
              upcomingSessions.length,

            completedThisMonth,

            totalThisMonth,

            cancelledThisMonth,

            noShowThisMonth,
          },

          todaySessions,

          upcomingSessions,

          activeMembers,
        },
      });
    } catch (error) {
      console.error(
        "Trainer dashboard error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to load trainer dashboard.",
      });
    }
  };