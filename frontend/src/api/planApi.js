import api from "./client";

// -----------------------------------------
// Get all membership plans
// -----------------------------------------

export const getMembershipPlans = async () => {
  const response = await api.get(
    "/membership-plans"
  );

  return response.data;
};

// -----------------------------------------
// Create membership plan
// -----------------------------------------

export const createMembershipPlan = async (
  data
) => {
  const response = await api.post(
    "/membership-plans",
    data
  );

  return response.data;
};