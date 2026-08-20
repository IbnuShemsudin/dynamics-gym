import TrainingSession from "../models/TrainingSession.js";
import TrainerAssignment from "../models/TrainerAssignment.js";
import Member from "../models/Member.js";
import Trainer from "../models/Trainer.js";
import {
  isTrainerAvailable,
} from "../utils/trainerSchedule.js";


// -----------------------------------------
// Create Training Session
// -----------------------------------------

export const createTrainingSession =
  async (req, res) => {
    try {
      const {
        member,
        trainer,
        assignment,
        sessionType,
        title,
        description,
        date,
        startTime,
        endTime,
        durationMinutes,
        notes,
      } = req.body;

      if (
        !member ||
        !trainer ||
        !assignment ||
        !date ||
        !startTime ||
        !endTime
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Member, trainer, assignment, date, start time and end time are required.",
        });
      }

      // ---------------------------------
      // Verify member
      // ---------------------------------

      const memberRecord =
        await Member.findById(member);

      if (!memberRecord) {
        return res.status(404).json({
          success: false,
          message: "Member not found.",
        });
      }

      if (
        memberRecord.isArchived ||
        memberRecord.status !== "active"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Member is not active.",
        });
      }

      // ---------------------------------
      // Verify trainer
      // ---------------------------------

      const trainerRecord =
        await Trainer.findById(trainer);

      if (!trainerRecord) {
        return res.status(404).json({
          success: false,
          message: "Trainer not found.",
        });
      }

      if (
        trainerRecord.status !== "active"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Trainer is not active.",
        });
      }
      
      // ---------------------------------
// Validate Trainer Schedule
// ---------------------------------

const scheduleCheck =
  isTrainerAvailable(
    trainerRecord,
    date,
    startTime,
    endTime
  );

if (!scheduleCheck.available) {
  return res.status(400).json({
    success: false,
    message:
      scheduleCheck.reason,
  });
}
      // ---------------------------------
      // Verify assignment
      // ---------------------------------

      const assignmentRecord =
        await TrainerAssignment.findOne({
          _id: assignment,
          member,
          trainer,
          status: "active",
        });

      if (!assignmentRecord) {
        return res.status(400).json({
          success: false,
          message:
            "Active trainer assignment not found.",
        });
      }

      // ---------------------------------
      // Prevent trainer schedule conflict
      // ---------------------------------

      const trainerConflict =
        await TrainingSession.findOne({
          trainer,
          date: new Date(date),
          status: {
            $in: [
              "scheduled",
              "confirmed",
            ],
          },
          startTime: {
            $lt: endTime,
          },
          endTime: {
            $gt: startTime,
          },
        });

      if (trainerConflict) {
        return res.status(409).json({
          success: false,
          message:
            "Trainer already has a session during this time.",
        });
      }

      // ---------------------------------
      // Prevent member schedule conflict
      // ---------------------------------

      const memberConflict =
        await TrainingSession.findOne({
          member,
          date: new Date(date),
          status: {
            $in: [
              "scheduled",
              "confirmed",
            ],
          },
          startTime: {
            $lt: endTime,
          },
          endTime: {
            $gt: startTime,
          },
        });

      if (memberConflict) {
        return res.status(409).json({
          success: false,
          message:
            "Member already has a session during this time.",
        });
      }

      // ---------------------------------
      // Create session
      // ---------------------------------

      const session =
        await TrainingSession.create({
          member,
          trainer,
          assignment,
          sessionType,
          title,
          description,
          date: new Date(date),
          startTime,
          endTime,
          durationMinutes:
            durationMinutes || 60,
          notes,
          createdBy: req.user._id,
        });

      const populatedSession =
        await TrainingSession.findById(
          session._id
        )
          .populate({
            path: "member",
            populate: {
              path: "user",
              select:
                "firstName lastName email phone profileImage",
            },
          })
          .populate({
            path: "trainer",
            populate: {
              path: "user",
              select:
                "firstName lastName email phone profileImage",
            },
          })
          .populate("assignment")
          .populate(
            "createdBy",
            "firstName lastName email"
          );

      return res.status(201).json({
        success: true,
        message:
          "Training session scheduled successfully.",
        data: {
          session:
            populatedSession,
        },
      });
    } catch (error) {
      console.error(
        "Create training session error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to create training session.",
      });
    }
  };


// -----------------------------------------
// Get Sessions
// -----------------------------------------

export const getTrainingSessions =
  async (req, res) => {
    try {
      const {
        member,
        trainer,
        status,
        date,
      } = req.query;

      const filter = {};

      if (member) {
        filter.member = member;
      }

      if (trainer) {
        filter.trainer = trainer;
      }

      if (status) {
        filter.status = status;
      }

      if (date) {
        filter.date = new Date(date);
      }

      const sessions =
        await TrainingSession.find(
          filter
        )
          .populate({
            path: "member",
            populate: {
              path: "user",
              select:
                "firstName lastName email phone profileImage",
            },
          })
          .populate({
            path: "trainer",
            populate: {
              path: "user",
              select:
                "firstName lastName email phone profileImage",
            },
          })
          .populate("assignment")
          .populate(
            "createdBy",
            "firstName lastName email"
          )
          .sort({
            date: 1,
            startTime: 1,
          });

      return res.status(200).json({
        success: true,
        data: {
          sessions,
          total: sessions.length,
        },
      });
    } catch (error) {
      console.error(
        "Get training sessions error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to fetch training sessions.",
      });
    }
  };


// -----------------------------------------
// Get Single Session
// -----------------------------------------

export const getTrainingSession =
  async (req, res) => {
    try {
      const session =
        await TrainingSession.findById(
          req.params.id
        )
          .populate({
            path: "member",
            populate: {
              path: "user",
              select:
                "firstName lastName email phone profileImage",
            },
          })
          .populate({
            path: "trainer",
            populate: {
              path: "user",
              select:
                "firstName lastName email phone profileImage",
            },
          })
          .populate("assignment")
          .populate(
            "createdBy",
            "firstName lastName email"
          );

      if (!session) {
        return res.status(404).json({
          success: false,
          message:
            "Training session not found.",
        });
      }

      return res.status(200).json({
        success: true,
        data: {
          session,
        },
      });
    } catch (error) {
      console.error(
        "Get training session error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to fetch training session.",
      });
    }
  };


// -----------------------------------------
// Update Session
// -----------------------------------------

export const updateTrainingSession =
  async (req, res) => {
    try {
      const session =
        await TrainingSession.findById(
          req.params.id
        );

      if (!session) {
        return res.status(404).json({
          success: false,
          message:
            "Training session not found.",
        });
      }

      const allowedFields = [
        "sessionType",
        "title",
        "description",
        "date",
        "startTime",
        "endTime",
        "durationMinutes",
        "status",
        "notes",
        "trainerFeedback",
      ];

      allowedFields.forEach(
        (field) => {
          if (
            req.body[field] !==
            undefined
          ) {
            session[field] =
              field === "date"
                ? new Date(req.body[field])
                : req.body[field];
          }
        }
      );

      if (
        session.status ===
        "cancelled" &&
        !session.cancelledAt
      ) {
        session.cancelledAt =
          new Date();

        session.cancellationReason =
          req.body.cancellationReason ||
          "";
      }

      await session.save();

      const updatedSession =
        await TrainingSession.findById(
          session._id
        )
          .populate({
            path: "member",
            populate: {
              path: "user",
              select:
                "firstName lastName email phone profileImage",
            },
          })
          .populate({
            path: "trainer",
            populate: {
              path: "user",
              select:
                "firstName lastName email phone profileImage",
            },
          })
          .populate("assignment");

      return res.status(200).json({
        success: true,
        message:
          "Training session updated successfully.",
        data: {
          session:
            updatedSession,
        },
      });
    } catch (error) {
      console.error(
        "Update training session error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to update training session.",
      });
    }
  };


// -----------------------------------------
// Complete Session
// -----------------------------------------

export const completeTrainingSession =
  async (req, res) => {
    try {
      const session =
        await TrainingSession.findById(
          req.params.id
        );

      if (!session) {
        return res.status(404).json({
          success: false,
          message:
            "Training session not found.",
        });
      }

      if (
        session.status ===
        "cancelled"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Cancelled sessions cannot be completed.",
        });
      }

      session.status =
        "completed";

      if (req.body.trainerFeedback) {
        session.trainerFeedback =
          req.body.trainerFeedback;
      }

      await session.save();

      return res.status(200).json({
        success: true,
        message:
          "Training session completed successfully.",
        data: {
          session,
        },
      });
    } catch (error) {
      console.error(
        "Complete training session error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to complete training session.",
      });
    }
  };