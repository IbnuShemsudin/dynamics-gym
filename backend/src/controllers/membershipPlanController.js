import MembershipPlan from "../models/MembershipPlan.js";


// -----------------------------------------
// Create Membership Plan
// -----------------------------------------

export const createMembershipPlan = async (
  req,
  res
) => {
  try {
    const {
      name,
      description,
      duration,
      durationUnit,
      price,
      currency,
      features,
    } = req.body;

    if (
      !name ||
      !duration ||
      price === undefined
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Name, duration and price are required.",
      });
    }

    const existingPlan =
      await MembershipPlan.findOne({
        name: name.trim(),
        isArchived: false,
      });

    if (existingPlan) {
      return res.status(409).json({
        success: false,
        message:
          "A membership plan with this name already exists.",
      });
    }

    const plan =
      await MembershipPlan.create({
        name: name.trim(),
        description:
          description?.trim() || "",
        duration,
        durationUnit:
          durationUnit || "month",
        price,
        currency:
          currency || "ETB",
        features:
          Array.isArray(features)
            ? features
            : [],
      });

    return res.status(201).json({
      success: true,
      message:
        "Membership plan created successfully.",
      data: {
        plan,
      },
    });
  } catch (error) {
    console.error(
      "Create membership plan error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to create membership plan.",
    });
  }
};


// -----------------------------------------
// Get Membership Plans
// -----------------------------------------

export const getMembershipPlans = async (
  req,
  res
) => {
  try {
    const plans =
      await MembershipPlan.find({
        isArchived: false,
      }).sort({
        price: 1,
      });

    return res.status(200).json({
      success: true,
      data: {
        plans,
      },
    });
  } catch (error) {
    console.error(
      "Get membership plans error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to fetch membership plans.",
    });
  }
};