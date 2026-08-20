import Trainer from "../models/Trainer.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";


// -----------------------------------------
// Generate Trainer Number
// -----------------------------------------

const generateTrainerNumber =
  async () => {
    const lastTrainer =
      await Trainer.findOne()
        .sort({
          createdAt: -1,
        })
        .select("trainerNumber");

    let nextNumber = 1;

    if (lastTrainer?.trainerNumber) {
      const number = parseInt(
        lastTrainer.trainerNumber.replace(
          "TRN-",
          ""
        ),
        10
      );

      if (!isNaN(number)) {
        nextNumber = number + 1;
      }
    }

    return `TRN-${String(
      nextNumber
    ).padStart(6, "0")}`;
  };


// -----------------------------------------
// Create Trainer
// -----------------------------------------

export const createTrainer =
  async (req, res) => {
    try {
      const {
        firstName,
        lastName,
        email,
        password,
        phone,
        specialization,
        certifications,
        experienceYears,
        bio,
        employmentType,
        compensationType,
        hireDate,
        notes,
      } = req.body;

      if (
        !firstName ||
        !lastName ||
        !email ||
        !password
      ) {
        return res.status(400).json({
          success: false,
          message:
            "First name, last name, email and password are required.",
        });
      }

      const normalizedEmail =
        email.toLowerCase().trim();

      const existingUser =
        await User.findOne({
          email: normalizedEmail,
        });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message:
            "An account with this email already exists.",
        });
      }

      const hashedPassword =
        await bcrypt.hash(
          password,
          12
        );

      const user = await User.create({
        firstName,
        lastName,
        email: normalizedEmail,
        phone,
        password: hashedPassword,
        role: "trainer",
      });

      const trainerNumber =
        await generateTrainerNumber();

      const trainer =
        await Trainer.create({
          user: user._id,

          trainerNumber,

          specialization,

          certifications:
            certifications || [],

          experienceYears:
            experienceYears || 0,

          bio,

          phone,

          email:
            normalizedEmail,

          employmentType,

          compensationType,

          hireDate,

          notes,
        });

      const populatedTrainer =
        await Trainer.findById(
          trainer._id
        ).populate(
          "user",
          "firstName lastName email phone profileImage role"
        );

      return res.status(201).json({
        success: true,
        message:
          "Trainer created successfully.",
        data: {
          trainer:
            populatedTrainer,
        },
      });
    } catch (error) {
      console.error(
        "Create trainer error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to create trainer.",
      });
    }
  };


// -----------------------------------------
// Get All Trainers
// -----------------------------------------

export const getTrainers =
  async (req, res) => {
    try {
      const {
        status,
        availability,
      } = req.query;

      const filter = {};

      if (status) {
        filter.status = status;
      }

      if (availability) {
        filter.availability =
          availability;
      }

      const trainers =
        await Trainer.find(filter)
          .populate(
            "user",
            "firstName lastName email phone profileImage role"
          )
          .sort({
            createdAt: -1,
          });

      return res.status(200).json({
        success: true,
        data: {
          trainers,
          total: trainers.length,
        },
      });
    } catch (error) {
      console.error(
        "Get trainers error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to fetch trainers.",
      });
    }
  };


// -----------------------------------------
// Get Single Trainer
// -----------------------------------------

export const getTrainer =
  async (req, res) => {
    try {
      const trainer =
        await Trainer.findById(
          req.params.id
        ).populate(
          "user",
          "firstName lastName email phone profileImage role"
        );

      if (!trainer) {
        return res.status(404).json({
          success: false,
          message:
            "Trainer not found.",
        });
      }

      return res.status(200).json({
        success: true,
        data: {
          trainer,
        },
      });
    } catch (error) {
      console.error(
        "Get trainer error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to fetch trainer.",
      });
    }
  };


// -----------------------------------------
// Update Trainer
// -----------------------------------------

export const updateTrainer =
  async (req, res) => {
    try {
      const trainer =
        await Trainer.findById(
          req.params.id
        );

      if (!trainer) {
        return res.status(404).json({
          success: false,
          message:
            "Trainer not found.",
        });
      }

      const allowedFields = [
        "specialization",
        "certifications",
        "experienceYears",
        "bio",
        "phone",
        "availability",
        "employmentType",
        "compensationType",
        "hireDate",
        "profileImage",
        "status",
        "notes",
      ];

      allowedFields.forEach(
        (field) => {
          if (
            req.body[field] !==
            undefined
          ) {
            trainer[field] =
              req.body[field];
          }
        }
      );

      await trainer.save();

      const updatedTrainer =
        await Trainer.findById(
          trainer._id
        ).populate(
          "user",
          "firstName lastName email phone profileImage role"
        );

      return res.status(200).json({
        success: true,
        message:
          "Trainer updated successfully.",
        data: {
          trainer:
            updatedTrainer,
        },
      });
    } catch (error) {
      console.error(
        "Update trainer error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to update trainer.",
      });
    }
  };


// -----------------------------------------
// Delete Trainer
// -----------------------------------------

export const deleteTrainer =
  async (req, res) => {
    try {
      const trainer =
        await Trainer.findById(
          req.params.id
        );

      if (!trainer) {
        return res.status(404).json({
          success: false,
          message:
            "Trainer not found.",
        });
      }

      const userId =
        trainer.user;

      await Trainer.findByIdAndDelete(
        trainer._id
      );

      await User.findByIdAndDelete(
        userId
      );

      return res.status(200).json({
        success: true,
        message:
          "Trainer deleted successfully.",
      });
    } catch (error) {
      console.error(
        "Delete trainer error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to delete trainer.",
      });
    }
  };

  // -----------------------------------------
// Update Trainer Schedule
// -----------------------------------------

export const updateTrainerSchedule =
  async (req, res) => {
    try {
      const { schedule } = req.body;

      if (!Array.isArray(schedule)) {
        return res.status(400).json({
          success: false,
          message:
            "Schedule must be an array.",
        });
      }

      const validDays = [
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
        "sunday",
      ];

      for (const day of schedule) {
        if (!validDays.includes(day.day)) {
          return res.status(400).json({
            success: false,
            message:
              `Invalid day: ${day.day}`,
          });
        }

        if (
          day.enabled &&
          (!day.startTime ||
            !day.endTime)
        ) {
          return res.status(400).json({
            success: false,
            message:
              `${day.day} requires start and end time.`,
          });
        }
      }

      const trainer =
        await Trainer.findById(
          req.params.id
        );

      if (!trainer) {
        return res.status(404).json({
          success: false,
          message:
            "Trainer not found.",
        });
      }

      trainer.schedule = schedule;

      await trainer.save();

      const updatedTrainer =
        await Trainer.findById(
          trainer._id
        ).populate(
          "user",
          "firstName lastName email phone profileImage role"
        );

      return res.status(200).json({
        success: true,
        message:
          "Trainer schedule updated successfully.",
        data: {
          trainer:
            updatedTrainer,
        },
      });
    } catch (error) {
      console.error(
        "Update trainer schedule error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to update trainer schedule.",
      });
    }
  };