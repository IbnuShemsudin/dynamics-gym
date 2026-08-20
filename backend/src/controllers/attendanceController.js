import mongoose from "mongoose";

import Attendance from "../models/Attendance.js";
import Member from "../models/Member.js";
import Subscription from "../models/Subscription.js";


// -----------------------------------------
// Check In Member
// -----------------------------------------

export const checkInMember = async (
  req,
  res
) => {
  try {
    const {
      memberId,
      method,
      notes,
    } = req.body;

    if (!memberId) {
      return res.status(400).json({
        success: false,
        message: "Member ID is required.",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(
        memberId
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID.",
      });
    }

    // ---------------------------------
    // Find member
    // ---------------------------------

    const member = await Member.findOne({
      _id: memberId,
      isArchived: false,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    // ---------------------------------
    // Find active subscription
    // ---------------------------------

    const subscription =
      await Subscription.findOne({
        member: member._id,
        status: "active",
        paymentStatus: "paid",
        startDate: {
          $lte: new Date(),
        },
        endDate: {
          $gte: new Date(),
        },
      }).sort({
        endDate: -1,
      });

    if (!subscription) {
      return res.status(403).json({
        success: false,
        message:
          "Member does not have an active membership.",
      });
    }

    // ---------------------------------
    // Check existing active attendance
    // ---------------------------------

    const existingAttendance =
      await Attendance.findOne({
        member: member._id,
        status: "checked_in",
      });

    if (existingAttendance) {
      return res.status(409).json({
        success: false,
        message:
          "Member is already checked in.",
        data: {
          attendance:
            existingAttendance,
        },
      });
    }

    // ---------------------------------
    // Create attendance
    // ---------------------------------

    const attendance =
      await Attendance.create({
        member: member._id,

        subscription:
          subscription._id,

        checkIn: new Date(),

        status: "checked_in",

        checkInMethod:
          method || "reception",

        checkInBy:
          req.user._id,

        notes:
          notes?.trim() || "",
      });

    const populatedAttendance =
      await Attendance.findById(
        attendance._id
      )
        .populate({
          path: "member",
          populate: {
            path: "user",
            select:
              "firstName lastName email phone profileImage",
          },
        })
        .populate("subscription");

    return res.status(201).json({
      success: true,
      message:
        "Member checked in successfully.",
      data: {
        attendance:
          populatedAttendance,
      },
    });
  } catch (error) {
    console.error(
      "Check-in error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to check in member.",
    });
  }
};

// -----------------------------------------
// Check Out Member
// -----------------------------------------

export const checkOutMember = async (req, res) => {
  try {
    const { memberId } = req.body;

    if (!memberId) {
      return res.status(400).json({
        success: false,
        message: "Member ID is required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID.",
      });
    }

    const attendance = await Attendance.findOne({
      member: memberId,
      status: "checked_in",
    }).sort({
      checkIn: -1,
    });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Member is not currently checked in.",
      });
    }

    const checkOutTime = new Date();

    attendance.checkOut = checkOutTime;
    attendance.status = "checked_out";
    attendance.checkOutBy = req.user._id;

    await attendance.save();

    // Calculate visit duration in minutes
    const durationMinutes = Math.max(
      0,
      Math.round(
        (checkOutTime - attendance.checkIn) / 60000
      )
    );

    const populatedAttendance =
      await Attendance.findById(attendance._id)
        .populate({
          path: "member",
          populate: {
            path: "user",
            select:
              "firstName lastName email phone profileImage",
          },
        })
        .populate("subscription");

    return res.status(200).json({
      success: true,
      message: "Member checked out successfully.",
      data: {
        attendance: populatedAttendance,
        durationMinutes,
      },
    });
  } catch (error) {
    console.error("Check-out error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to check out member.",
    });
  }
};


// -----------------------------------------
// Get Attendance History
// -----------------------------------------

export const getAttendance = async (req, res) => {
  try {
    const {
      memberId,
      status,
      startDate,
      endDate,
      page = 1,
      limit = 20,
    } = req.query;

    const filter = {};

    // Filter by member
    if (memberId) {
      if (!mongoose.Types.ObjectId.isValid(memberId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid member ID.",
        });
      }

      filter.member = memberId;
    }

    // Filter by status
    if (status) {
      filter.status = status;
    }

    // Filter by date range
    if (startDate || endDate) {
      filter.checkIn = {};

      if (startDate) {
        filter.checkIn.$gte = new Date(startDate);
      }

      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);

        filter.checkIn.$lte = end;
      }
    }

    const pageNumber = Math.max(
      Number(page),
      1
    );

    const limitNumber = Math.min(
      Math.max(Number(limit), 1),
      100
    );

    const skip =
      (pageNumber - 1) * limitNumber;

    const [attendance, total] =
      await Promise.all([
        Attendance.find(filter)
          .populate({
            path: "member",
            populate: {
              path: "user",
              select:
                "firstName lastName email phone profileImage",
            },
          })
          .populate({
            path: "subscription",
            populate: {
              path: "plan",
              select:
                "name price duration",
            },
          })
          .populate(
            "checkInBy",
            "firstName lastName email"
          )
          .populate(
            "checkOutBy",
            "firstName lastName email"
          )
          .sort({
            checkIn: -1,
          })
          .skip(skip)
          .limit(limitNumber),

        Attendance.countDocuments(filter),
      ]);

    return res.status(200).json({
      success: true,
      data: {
        attendance,
        pagination: {
          total,
          page: pageNumber,
          limit: limitNumber,
          pages: Math.ceil(
            total / limitNumber
          ),
        },
      },
    });
  } catch (error) {
    console.error(
      "Get attendance error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to fetch attendance history.",
    });
  }
};


// -----------------------------------------
// Get Member Attendance
// -----------------------------------------

export const getMemberAttendance = async (
  req,
  res
) => {
  try {
    const { memberId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(
        memberId
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID.",
      });
    }

    const attendance =
      await Attendance.find({
        member: memberId,
      })
        .populate({
          path: "member",
          populate: {
            path: "user",
            select:
              "firstName lastName email phone profileImage",
          },
        })
        .populate("subscription")
        .sort({
          checkIn: -1,
        });

    return res.status(200).json({
      success: true,
      data: {
        attendance,
        totalVisits: attendance.length,
      },
    });
  } catch (error) {
    console.error(
      "Get member attendance error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to fetch member attendance.",
    });
  }
};


// -----------------------------------------
// Get Today's Attendance
// -----------------------------------------

export const getTodayAttendance = async (
  req,
  res
) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(
      0,
      0,
      0,
      0
    );

    const endOfDay = new Date();
    endOfDay.setHours(
      23,
      59,
      59,
      999
    );

    const attendance =
      await Attendance.find({
        checkIn: {
          $gte: startOfDay,
          $lte: endOfDay,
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
        .sort({
          checkIn: -1,
        });

    const totalCheckIns =
      attendance.length;

    const currentlyInside =
      attendance.filter(
        (item) =>
          item.status === "checked_in"
      ).length;

    const completedVisits =
      attendance.filter(
        (item) =>
          item.status === "checked_out"
      ).length;

    return res.status(200).json({
      success: true,
      data: {
        attendance,
        statistics: {
          totalCheckIns,
          currentlyInside,
          completedVisits,
        },
      },
    });
  } catch (error) {
    console.error(
      "Get today's attendance error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to fetch today's attendance.",
    });
  }
};

// -----------------------------------------
// Attendance Statistics
// -----------------------------------------

export const getAttendanceStats = async (
  req,
  res
) => {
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
    // Last 7 days
    // ---------------------------------

    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(
      sevenDaysAgo.getDate() - 6
    );
    sevenDaysAgo.setHours(0, 0, 0, 0);

    // ---------------------------------
    // Last 30 days
    // ---------------------------------

    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(
      thirtyDaysAgo.getDate() - 29
    );
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    // ---------------------------------
    // Today attendance
    // ---------------------------------

    const todayAttendance =
      await Attendance.find({
        checkIn: {
          $gte: startOfToday,
          $lte: endOfToday,
        },
      }).lean();

    const todayCheckIns =
      todayAttendance.length;

    const currentlyInside =
      todayAttendance.filter(
        (item) =>
          item.status === "checked_in"
      ).length;

    const completedVisits =
      todayAttendance.filter(
        (item) =>
          item.status === "checked_out"
      ).length;

    // ---------------------------------
    // Average visit duration
    // ---------------------------------

    const completedToday =
      todayAttendance.filter(
        (item) =>
          item.checkOut
      );

    let averageVisitMinutes = 0;

    if (completedToday.length > 0) {
      const totalMinutes =
        completedToday.reduce(
          (total, item) => {
            const duration =
              (
                new Date(item.checkOut) -
                new Date(item.checkIn)
              ) / 60000;

            return total + duration;
          },
          0
        );

      averageVisitMinutes = Math.round(
        totalMinutes /
          completedToday.length
      );
    }

    // ---------------------------------
    // Unique members today
    // ---------------------------------

    const uniqueMembersToday =
      new Set(
        todayAttendance.map(
          (item) =>
            item.member.toString()
        )
      ).size;

    // ---------------------------------
    // Last 7 days
    // ---------------------------------

    const last7Days =
      await Attendance.find({
        checkIn: {
          $gte: sevenDaysAgo,
          $lte: endOfToday,
        },
      }).lean();

    // ---------------------------------
    // Last 30 days
    // ---------------------------------

    const last30Days =
      await Attendance.find({
        checkIn: {
          $gte: thirtyDaysAgo,
          $lte: endOfToday,
        },
      }).lean();

    // ---------------------------------
    // Peak hour
    // ---------------------------------

    const hourCounts = {};

    last30Days.forEach((item) => {
      const hour =
        new Date(
          item.checkIn
        ).getHours();

      hourCounts[hour] =
        (hourCounts[hour] || 0) + 1;
    });

    let peakHour = null;
    let peakHourCount = 0;

    Object.entries(
      hourCounts
    ).forEach(
      ([hour, count]) => {
        if (count > peakHourCount) {
          peakHour = Number(hour);
          peakHourCount = count;
        }
      }
    );

    // ---------------------------------
    // Daily attendance
    // ---------------------------------

    const dailyAttendance = {};

    last30Days.forEach((item) => {
      const date =
        new Date(
          item.checkIn
        )
          .toISOString()
          .split("T")[0];

      dailyAttendance[date] =
        (dailyAttendance[date] || 0) +
        1;
    });

    // ---------------------------------
    // Unique members last 30 days
    // ---------------------------------

    const uniqueMembers30Days =
      new Set(
        last30Days.map(
          (item) =>
            item.member.toString()
        )
      ).size;

    // ---------------------------------
    // Response
    // ---------------------------------

    return res.status(200).json({
      success: true,

      data: {
        today: {
          checkIns: todayCheckIns,
          currentlyInside,
          completedVisits,
          uniqueMembers:
            uniqueMembersToday,
          averageVisitMinutes,
        },

        last7Days: {
          totalVisits:
            last7Days.length,
          uniqueMembers:
            new Set(
              last7Days.map(
                (item) =>
                  item.member.toString()
              )
            ).size,
        },

        last30Days: {
          totalVisits:
            last30Days.length,
          uniqueMembers:
            uniqueMembers30Days,
        },

        peakHour: {
          hour: peakHour,
          visits: peakHourCount,
        },

        dailyAttendance,
      },
    });
  } catch (error) {
    console.error(
      "Attendance statistics error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to calculate attendance statistics.",
    });
  }
};

// -----------------------------------------
// Get Members Currently Inside
// -----------------------------------------

export const getCurrentlyInside = async (
  req,
  res
) => {
  try {
    const attendance =
      await Attendance.find({
        status: "checked_in",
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
          path: "subscription",
          populate: {
            path: "plan",
            select:
              "name price duration",
          },
        })
        .populate(
          "checkInBy",
          "firstName lastName"
        )
        .sort({
          checkIn: 1,
        });

    const now = new Date();

    const members = attendance.map(
      (item) => {
        const durationMinutes =
          Math.max(
            0,
            Math.round(
              (now - item.checkIn) /
                60000
            )
          );

        return {
          attendanceId: item._id,

          member: item.member,

          subscription:
            item.subscription,

          checkIn:
            item.checkIn,

          durationMinutes,

          checkInMethod:
            item.checkInMethod,

          checkInBy:
            item.checkInBy,

          notes:
            item.notes,
        };
      }
    );

    return res.status(200).json({
      success: true,

      data: {
        currentlyInside:
          members.length,

        members,
      },
    });
  } catch (error) {
    console.error(
      "Currently inside error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to fetch current gym occupancy.",
    });
  }
};

// -----------------------------------------
// QR Code Check-In
// -----------------------------------------

export const qrCheckIn = async (req, res) => {
  try {
    const { qrCode } = req.body;

    if (!qrCode) {
      return res.status(400).json({
        success: false,
        message: "QR code is required.",
      });
    }

    const member = await Member.findOne({
      qrCode: qrCode.trim(),
      isArchived: false,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Invalid member QR code.",
      });
    }

    // Find active paid subscription
    const subscription =
      await Subscription.findOne({
        member: member._id,
        status: "active",
        paymentStatus: "paid",
        startDate: {
          $lte: new Date(),
        },
        endDate: {
          $gte: new Date(),
        },
      }).sort({
        endDate: -1,
      });

    if (!subscription) {
      return res.status(403).json({
        success: false,
        message:
          "Member does not have an active membership.",
      });
    }

    // Prevent duplicate check-in
    const existingAttendance =
      await Attendance.findOne({
        member: member._id,
        status: "checked_in",
      });

    if (existingAttendance) {
      return res.status(409).json({
        success: false,
        message: "Member is already checked in.",
        data: {
          attendance: existingAttendance,
        },
      });
    }

    const attendance =
      await Attendance.create({
        member: member._id,
        subscription: subscription._id,
        checkIn: new Date(),
        status: "checked_in",
        checkInMethod: "qr_code",
        checkInBy: req.user?._id || null,
      });

    const populatedAttendance =
      await Attendance.findById(
        attendance._id
      )
        .populate({
          path: "member",
          populate: {
            path: "user",
            select:
              "firstName lastName email phone profileImage",
          },
        })
        .populate("subscription");

    return res.status(201).json({
      success: true,
      message:
        "QR check-in successful. Welcome to Dynamics Gym!",
      data: {
        attendance:
          populatedAttendance,
      },
    });
  } catch (error) {
    console.error(
      "QR check-in error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to process QR check-in.",
    });
  }
};