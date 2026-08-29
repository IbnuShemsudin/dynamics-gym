import User from "../models/User.js";

/*
|--------------------------------------------------------------------------
| GET MY PROFILE
|--------------------------------------------------------------------------
*/

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password -refreshToken");

    res.json({
      success: true,
      data: {
        ...user.toObject(),
        notificationPreferences: user.notificationPreferences || {
          push: true,
          membershipExpiry: true,
          payment: true,
          attendance: false,
          training: true,
          announcements: true,
        },
        appearance: user.appearance || "dark",
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load profile.",
    });
  }
};

/*
|--------------------------------------------------------------------------
| UPDATE MY PROFILE
|--------------------------------------------------------------------------
*/

export const updateProfile = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      phone,
      profileImage,
      notificationPreferences,
      appearance,
    } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (firstName !== undefined) user.firstName = String(firstName).trim();
    if (lastName !== undefined) user.lastName = String(lastName).trim();
    if (phone !== undefined) user.phone = String(phone || "").trim();
    if (profileImage !== undefined) user.profileImage = profileImage;

    if (notificationPreferences) {
      user.notificationPreferences = {
        push: true,
        membershipExpiry: true,
        payment: true,
        attendance: false,
        training: true,
        announcements: true,
        ...user.notificationPreferences,
        ...notificationPreferences,
      };
    }

    if (appearance) {
      user.appearance = ["dark", "light", "system"].includes(appearance)
        ? appearance
        : user.appearance;
    }

    await user.save();

    const updatedUser = await User.findById(user._id).select(
      "-password -refreshToken"
    );

    res.json({
      success: true,
      message: "Profile updated successfully.",
      data: {
        ...updatedUser.toObject(),
        notificationPreferences: updatedUser.notificationPreferences || {
          push: true,
          membershipExpiry: true,
          payment: true,
          attendance: false,
          training: true,
          announcements: true,
        },
        appearance: updatedUser.appearance || "dark",
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update profile.",
    });
  }
};