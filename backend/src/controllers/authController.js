import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Member from "../models/Member.js";

const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "15m",
    }
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: "7d",
    }
  );
};

const getMemberIdForUser = async (userId) => {
  const member = await Member.findOne({
    user: userId,
    isArchived: false,
  }).select("_id");

  return member?._id?.toString() || null;
};

export const register = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      password,
    } = req.body;

    // ============================================================
    // VALIDATION
    // ============================================================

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

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message:
          "Password must contain at least 8 characters.",
      });
    }

    // ============================================================
    // NORMALIZE INPUT
    // ============================================================

    const normalizedEmail = email
      .trim()
      .toLowerCase();

    const cleanFirstName = firstName.trim();
    const cleanLastName = lastName.trim();
    const cleanPhone = phone?.trim() || "";

    // ============================================================
    // CHECK EXISTING ACCOUNT
    // ============================================================

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message:
          "An account with this email already exists.",
      });
    }

    // ============================================================
    // HASH PASSWORD
    // ============================================================

    const hashedPassword = await bcrypt.hash(
      password,
      12
    );

    // ============================================================
    // CREATE USER
    // PUBLIC REGISTRATION = MEMBER ONLY
    // ============================================================

    const user = await User.create({
      firstName: cleanFirstName,
      lastName: cleanLastName,
      email: normalizedEmail,
      phone: cleanPhone,
      password: hashedPassword,

      // VERY IMPORTANT
      role: "member",

      isActive: true,
      isEmailVerified: false,
      loginAttempts: 0,
      lockedUntil: null,
    });

    // ============================================================
    // GENERATE MEMBER NUMBER
    // ============================================================

    const generateMemberNumber = () => {
      const timestamp = Date.now()
        .toString()
        .slice(-6);

      const random = Math.floor(
        100 + Math.random() * 900
      );

      return `DYN-${timestamp}-${random}`;
    };

    // ============================================================
    // CREATE MEMBER PROFILE
    // ============================================================

    let member;

    try {
      member = await Member.create({
        user: user._id,

        memberNumber:
          generateMemberNumber(),

        status: "active",

        joinedAt: new Date(),

        profileImage: "",

        isArchived: false,
      });
    } catch (memberError) {
      // ----------------------------------------------------------
      // ROLLBACK USER IF MEMBER CREATION FAILS
      // ----------------------------------------------------------

      await User.findByIdAndDelete(
        user._id
      );

      throw memberError;
    }

    // ============================================================
    // AUTO LOGIN AFTER REGISTRATION
    // ============================================================

    const accessToken =
      generateAccessToken(user);

    const refreshToken =
      generateRefreshToken(user);

    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    await user.save();

    res.cookie(
      "refreshToken",
      refreshToken,
      {
        httpOnly: true,
        secure:
          process.env.NODE_ENV ===
          "production",
        sameSite:
          process.env.NODE_ENV ===
          "production"
            ? "none"
            : "lax",
        maxAge:
          7 *
          24 *
          60 *
          60 *
          1000,
        path: "/",
      }
    );

    // ============================================================
    // RESPONSE
    // ============================================================

    return res.status(201).json({
      success: true,

      message:
        "Account and member profile created successfully.",

      data: {
        accessToken,
        refreshToken,

        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phone: user.phone,
          role: user.role,
          memberId: member._id.toString(),
          profileImage: user.profileImage,
          isEmailVerified:
            user.isEmailVerified,
          lastLogin: user.lastLogin,
        },

        member: {
          id: member._id,
          memberNumber:
            member.memberNumber,
          status: member.status,
          joinedAt: member.joinedAt,
        },
      },
    });
  } catch (error) {
    console.error(
      "Registration error:",
      error
    );

    // ==========================================================
    // DUPLICATE KEY
    // ==========================================================

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "An account or member with this information already exists.",
      });
    }

    // ==========================================================
    // SERVER ERROR
    // ==========================================================

    return res.status(500).json({
      success: false,
      message:
        "Unable to create account.",
    });
  }
};



export const login = async (req, res) => {
  try {
    const {
      email,
      password,
    } = req.body;

    // -----------------------------
    // Validate input
    // -----------------------------
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message:
          "Email and password are required.",
      });
    }

    const normalizedEmail = email
      .trim()
      .toLowerCase();

    // -----------------------------
    // Find user
    // -----------------------------
    const user = await User.findOne({
      email: normalizedEmail,
    }).select(
      "+password +refreshToken"
    );

    // Don't reveal whether account exists
    if (!user) {
      return res.status(401).json({
        success: false,
        message:
          "Invalid email or password.",
      });
    }

    // -----------------------------
    // Check account status
    // -----------------------------
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message:
          "This account has been disabled.",
      });
    }

    // -----------------------------
    // Check temporary lock
    // -----------------------------
    if (
      user.lockedUntil &&
      user.lockedUntil > new Date()
    ) {
      const remainingMinutes = Math.ceil(
        (user.lockedUntil.getTime() -
          Date.now()) /
          (1000 * 60)
      );

      return res.status(423).json({
        success: false,
        message:
          `Account temporarily locked. ` +
          `Please try again in ${remainingMinutes} minute(s).`,
        code: "ACCOUNT_LOCKED",
      });
    }

    // -----------------------------
    // Compare password
    // -----------------------------
    const passwordMatch =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!passwordMatch) {
      user.loginAttempts =
        (user.loginAttempts || 0) + 1;

      // Lock after 5 failed attempts
      if (user.loginAttempts >= 5) {
        user.lockedUntil = new Date(
          Date.now() +
            15 * 60 * 1000
        );

        user.loginAttempts = 0;

        await user.save();

        return res.status(423).json({
          success: false,
          message:
            "Too many failed login attempts. Your account has been temporarily locked for 15 minutes.",
          code: "ACCOUNT_LOCKED",
        });
      }

      await user.save();

      return res.status(401).json({
        success: false,
        message:
          "Invalid email or password.",
      });
    }

    // -----------------------------
    // Generate tokens
    // -----------------------------
    const accessToken =
      generateAccessToken(user);

    const refreshToken =
      generateRefreshToken(user);

    // -----------------------------
    // Update login information
    // -----------------------------
    user.refreshToken =
      refreshToken;

    user.lastLogin = new Date();

    user.loginAttempts = 0;

    user.lockedUntil = null;

    await user.save();

    // -----------------------------
    // Store refresh token securely
    // -----------------------------
    res.cookie(
      "refreshToken",
      refreshToken,
      {
        httpOnly: true,

        secure:
          process.env.NODE_ENV ===
          "production",

        sameSite:
          process.env.NODE_ENV ===
          "production"
            ? "none"
            : "lax",

        maxAge:
          7 *
          24 *
          60 *
          60 *
          1000,

        path: "/",
      }
    );

    // -----------------------------
    // Response
    // -----------------------------
    const memberId = await getMemberIdForUser(user._id);

    return res.json({
      success: true,
      message: "Login successful.",

      data: {
        accessToken,

        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phone: user.phone,
          role: user.role,
          memberId,
          profileImage:
            user.profileImage,
          isEmailVerified:
            user.isEmailVerified,
          lastLogin:
            user.lastLogin,
        },
      },
    });
  } catch (error) {
    console.error(
      "Login error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to login.",
    });
  }
};

export const getMe = async (req, res) => {
  try {
    const memberId = await getMemberIdForUser(req.user._id);

    res.json({
      success: true,
      data: {
        id: req.user._id,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        email: req.user.email,
        phone: req.user.phone,
        role: req.user.role,
        memberId,
        profileImage: req.user.profileImage,
        isEmailVerified: req.user.isEmailVerified,
        lastLogin: req.user.lastLogin,
      },
    });
  } catch (error) {
    console.error("Get current user error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve account information.",
    });
  }
};

export const logout = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      const user = await User.findOne({
        refreshToken,
      });

      if (user) {
        user.refreshToken = null;
        await user.save();
      }
    }

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite:
        process.env.NODE_ENV === "production"
          ? "none"
          : "lax",
    });

    return res.json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (error) {
    console.error("Logout error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to logout.",
    });
  }
};

export const refreshAccessToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token not found.",
        code: "REFRESH_TOKEN_MISSING",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(
        refreshToken,
        process.env.JWT_REFRESH_SECRET
      );
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired refresh token.",
        code: "REFRESH_TOKEN_INVALID",
      });
    }

    const user = await User.findById(decoded.id).select(
      "+refreshToken"
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "This account has been disabled.",
      });
    }

    if (
      !user.refreshToken ||
      user.refreshToken !== refreshToken
    ) {
      return res.status(401).json({
        success: false,
        message: "Refresh token has been revoked.",
        code: "REFRESH_TOKEN_REVOKED",
      });
    }

    const newAccessToken = generateAccessToken(user);

    return res.json({
      success: true,
      message: "Access token refreshed.",
      data: {
        accessToken: newAccessToken,
      },
    });
  } catch (error) {
    console.error(
      "Refresh token error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Unable to refresh access token.",
    });
  }
};


export const changePassword = async (req, res) => {
  try {
    const {
      currentPassword,
      newPassword,
    } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message:
          "Current password and new password are required.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message:
          "New password must contain at least 8 characters.",
      });
    }

    const user = await User.findById(
      req.user._id
    ).select("+password +refreshToken");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const passwordCorrect =
      await bcrypt.compare(
        currentPassword,
        user.password
      );

    if (!passwordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    const samePassword =
      await bcrypt.compare(
        newPassword,
        user.password
      );

    if (samePassword) {
      return res.status(400).json({
        success: false,
        message:
          "New password must be different from the current password.",
      });
    }

    user.password = await bcrypt.hash(
      newPassword,
      12
    );

    user.passwordChangedAt = new Date();

    // Force existing refresh sessions to become invalid.
    user.refreshToken = null;

    await user.save();

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure:
        process.env.NODE_ENV === "production",
      sameSite:
        process.env.NODE_ENV === "production"
          ? "none"
          : "lax",
    });

    return res.json({
      success: true,
      message:
        "Password changed successfully. Please log in again.",
    });
  } catch (error) {
    console.error(
      "Change password error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to change password.",
    });
  }
};