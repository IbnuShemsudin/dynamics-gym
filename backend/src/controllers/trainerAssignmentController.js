import TrainerAssignment from "../models/TrainerAssignment.js";
import Member from "../models/Member.js";
import Trainer from "../models/Trainer.js";


// -----------------------------------------
// Assign Trainer
// -----------------------------------------

export const assignTrainer =
  async (req, res) => {
    try {
      const {
        member,
        trainer,
        goal,
        startDate,
        notes,
      } = req.body;

      if (!member || !trainer) {
        return res.status(400).json({
          success: false,
          message:
            "Member and trainer are required.",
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
          message:
            "Member not found.",
        });
      }

      if (memberRecord.isArchived) {
        return res.status(400).json({
          success: false,
          message:
            "Cannot assign a trainer to an archived member.",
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
          message:
            "Trainer not found.",
        });
      }

      if (
        trainerRecord.status !==
        "active"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Trainer is not active.",
        });
      }

      // ---------------------------------
      // Check existing active assignment
      // ---------------------------------

      const existingAssignment =
        await TrainerAssignment.findOne({
          member,
          status: "active",
        });

      if (existingAssignment) {
        return res.status(409).json({
          success: false,
          message:
            "Member already has an active trainer assignment.",
        });
      }

      // ---------------------------------
      // Create assignment
      // ---------------------------------

      const assignment =
        await TrainerAssignment.create({
          member,
          trainer,
          goal,
          startDate:
            startDate || new Date(),
          notes,
          assignedBy:
            req.user._id,
        });

      const populatedAssignment =
        await TrainerAssignment.findById(
          assignment._id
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
          .populate(
            "assignedBy",
            "firstName lastName email"
          );

      return res.status(201).json({
        success: true,
        message:
          "Trainer assigned successfully.",
        data: {
          assignment:
            populatedAssignment,
        },
      });
    } catch (error) {
      console.error(
        "Assign trainer error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to assign trainer.",
      });
    }
  };


// -----------------------------------------
// Get All Assignments
// -----------------------------------------

export const getAssignments =
  async (req, res) => {
    try {
      const {
        member,
        trainer,
        status,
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

      const assignments =
        await TrainerAssignment.find(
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
          .populate(
            "assignedBy",
            "firstName lastName email"
          )
          .sort({
            createdAt: -1,
          });

      return res.status(200).json({
        success: true,
        data: {
          assignments,
          total:
            assignments.length,
        },
      });
    } catch (error) {
      console.error(
        "Get assignments error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to fetch trainer assignments.",
      });
    }
  };


// -----------------------------------------
// Get Member's Current Trainer
// -----------------------------------------

export const getMemberTrainer =
  async (req, res) => {
    try {
      const assignment =
        await TrainerAssignment.findOne({
          member: req.params.memberId,
          status: "active",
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
            path: "trainer",
            populate: {
              path: "user",
              select:
                "firstName lastName email phone profileImage",
            },
          });

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message:
            "Member has no active trainer.",
        });
      }

      return res.status(200).json({
        success: true,
        data: {
          assignment,
        },
      });
    } catch (error) {
      console.error(
        "Get member trainer error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to fetch member trainer.",
      });
    }
  };


// -----------------------------------------
// Complete Assignment
// -----------------------------------------

export const completeAssignment =
  async (req, res) => {
    try {
      const assignment =
        await TrainerAssignment.findById(
          req.params.id
        );

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message:
            "Trainer assignment not found.",
        });
      }

      if (
        assignment.status !==
        "active"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Only active assignments can be completed.",
        });
      }

      assignment.status =
        "completed";

      assignment.endDate =
        new Date();

      await assignment.save();

      return res.status(200).json({
        success: true,
        message:
          "Trainer assignment completed.",
        data: {
          assignment,
        },
      });
    } catch (error) {
      console.error(
        "Complete assignment error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to complete trainer assignment.",
      });
    }
  };