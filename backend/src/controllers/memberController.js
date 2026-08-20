import mongoose from "mongoose";
import Member from "../models/Member.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import { generateMemberNumber } from "../utils/memberNumber.js";


export const createMember = async (
  req,
  res
) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      password,
      dateOfBirth,
      gender,
      address,
      city,
      emergencyContact,
      fitnessProfile,
      notes,
    } = req.body;


    // ---------------------------------
    // Required fields
    // ---------------------------------

    if (
      !firstName ||
      !lastName ||
      !email
    ) {
      return res.status(400).json({
        success: false,
        message:
          "First name, last name and email are required.",
      });
    }


    // ---------------------------------
    // Normalize email
    // ---------------------------------

    const normalizedEmail =
      email.trim().toLowerCase();


    // ---------------------------------
    // Check existing user
    // ---------------------------------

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


    // ---------------------------------
    // Generate temporary password
    // ---------------------------------

    const finalPassword =
      password || "ChangeMe@123";


    const hashedPassword =
      await bcrypt.hash(
        finalPassword,
        12
      );


    // ---------------------------------
    // Create User
    // ---------------------------------

    const user = await User.create({
      firstName:
        firstName.trim(),

      lastName:
        lastName.trim(),

      email:
        normalizedEmail,

      phone:
        phone?.trim() || "",

      password:
        hashedPassword,

      role: "member",

      isActive: true,
    });


    try {
      // ---------------------------------
      // Generate member number
      // ---------------------------------

      const memberNumber =
        await generateMemberNumber();


      // ---------------------------------
      // Create Member
      // ---------------------------------

     const member =
  await Member.create({
    user: user._id,

    memberNumber,

    dateOfBirth,
    gender,
    address,
    city,
    emergencyContact,
    fitnessProfile,
    notes,

    status: "active",
  });


      return res.status(201).json({
        success: true,

        message:
          "Member created successfully.",

        data: {
          member: {
            id: member._id,

            memberNumber:
              member.memberNumber,

            firstName:
              user.firstName,

            lastName:
              user.lastName,

            email:
              user.email,

            phone:
              user.phone,

            status:
              member.status,

            joinedAt:
              member.joinedAt,
          },

          temporaryPassword:
            password
              ? undefined
              : finalPassword,
        },
      });
    } catch (memberError) {
      // ---------------------------------
      // Roll back User if Member fails
      // ---------------------------------

      await User.findByIdAndDelete(
        user._id
      );

      throw memberError;
    }
  } catch (error) {
    console.error(
      "Create member error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to create member.",
    });
  }
};

export const getMembers = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search,
      status,
      gender,
    } = req.query;

    const currentPage = Math.max(
      parseInt(page, 10) || 1,
      1
    );

    const perPage = Math.min(
      Math.max(
        parseInt(limit, 10) || 20,
        1
      ),
      100
    );

    const skip =
      (currentPage - 1) * perPage;

    // ---------------------------------
    // Build member filters
    // ---------------------------------

    const memberFilter = {
      isArchived: false,
    };

    if (status) {
      memberFilter.status = status;
    }

    if (gender) {
      memberFilter.gender = gender;
    }

    // ---------------------------------
    // Search users
    // ---------------------------------

    let userIds;

    if (search?.trim()) {
      const searchRegex = new RegExp(
        search.trim(),
        "i"
      );

      const users = await User.find({
        $or: [
          {
            firstName: searchRegex,
          },
          {
            lastName: searchRegex,
          },
          {
            email: searchRegex,
          },
          {
            phone: searchRegex,
          },
        ],
      }).select("_id");

      userIds = users.map(
        (user) => user._id
      );

      memberFilter.user = {
        $in: userIds,
      };
    }

    // ---------------------------------
    // Count
    // ---------------------------------

    const total =
      await Member.countDocuments(
        memberFilter
      );

    // ---------------------------------
    // Fetch members
    // ---------------------------------

    const members =
      await Member.find(memberFilter)
        .populate({
          path: "user",
          select:
            "firstName lastName email phone profileImage role isActive",
        })
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(perPage);

    const totalPages = Math.ceil(
      total / perPage
    );

    return res.status(200).json({
      success: true,

      data: {
        members,

        pagination: {
          page: currentPage,

          limit: perPage,

          total,

          totalPages,

          hasNextPage:
            currentPage < totalPages,

          hasPreviousPage:
            currentPage > 1,
        },
      },
    });
  } catch (error) {
    console.error(
      "Get members error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to fetch members.",
    });
  }
};

export const getMemberById = async (req, res) => {
  try {
    const { id } = req.params;

    // ---------------------------------
    // Find member
    // ---------------------------------

    const member = await Member.findOne({
      _id: id,
      isArchived: false,
    }).populate({
      path: "user",
      select:
        "firstName lastName email phone profileImage role isActive isEmailVerified lastLogin createdAt",
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        member,
      },
    });
  } catch (error) {
    console.error(
      "Get member by ID error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to fetch member.",
    });
  }
};

export const updateMember = async (req, res) => {
  try {
    const { id } = req.params;

    // ---------------------------------
    // Validate MongoDB ID
    // ---------------------------------

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID.",
      });
    }

    // ---------------------------------
    // Find member
    // ---------------------------------

    const member = await Member.findOne({
      _id: id,
      isArchived: false,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    // ---------------------------------
    // Allowed member fields
    // ---------------------------------

    const {
      firstName,
      lastName,
      phone,
      dateOfBirth,
      gender,
      address,
      city,
      emergencyContact,
      fitnessProfile,
      notes,
    } = req.body;

    // ---------------------------------
    // Update User information
    // ---------------------------------

    const userUpdates = {};

    if (firstName !== undefined) {
      userUpdates.firstName =
        firstName.trim();
    }

    if (lastName !== undefined) {
      userUpdates.lastName =
        lastName.trim();
    }

    if (phone !== undefined) {
      userUpdates.phone =
        phone.trim();
    }

    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(
        member.user,
        userUpdates,
        {
          new: true,
          runValidators: true,
        }
      );
    }

    // ---------------------------------
    // Update Member information
    // ---------------------------------

    const memberUpdates = {};

    if (dateOfBirth !== undefined) {
      memberUpdates.dateOfBirth =
        dateOfBirth;
    }

    if (gender !== undefined) {
      memberUpdates.gender =
        gender;
    }

    if (address !== undefined) {
      memberUpdates.address =
        address.trim();
    }

    if (city !== undefined) {
      memberUpdates.city =
        city.trim();
    }

    if (
      emergencyContact !== undefined
    ) {
      memberUpdates.emergencyContact =
        emergencyContact;
    }

    if (
      fitnessProfile !== undefined
    ) {
      memberUpdates.fitnessProfile =
        fitnessProfile;
    }

    if (notes !== undefined) {
      memberUpdates.notes =
        notes.trim();
    }

    const updatedMember =
      await Member.findByIdAndUpdate(
        id,
        memberUpdates,
        {
          new: true,
          runValidators: true,
        }
      ).populate({
        path: "user",
        select:
          "firstName lastName email phone profileImage role isActive isEmailVerified lastLogin",
      });

    return res.status(200).json({
      success: true,
      message:
        "Member updated successfully.",
      data: {
        member: updatedMember,
      },
    });
  } catch (error) {
    console.error(
      "Update member error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to update member.",
    });
  }
};

export const deleteMember = async (req, res) => {
  try {
    const { id } = req.params;

    // ---------------------------------
    // Validate ID
    // ---------------------------------

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID.",
      });
    }

    // ---------------------------------
    // Find member
    // ---------------------------------

    const member = await Member.findOne({
      _id: id,
      isArchived: false,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    // ---------------------------------
    // Archive member
    // ---------------------------------

    member.isArchived = true;
    member.archivedAt = new Date();

    await member.save();

    // ---------------------------------
    // Disable associated user account
    // ---------------------------------

    await User.findByIdAndUpdate(
      member.user,
      {
        isActive: false,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Member archived successfully.",
      data: {
        memberId: member._id,
        memberNumber: member.memberNumber,
        archivedAt: member.archivedAt,
      },
    });
  } catch (error) {
    console.error(
      "Delete member error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to archive member.",
    });
  }
};