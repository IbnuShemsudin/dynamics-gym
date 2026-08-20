import api from "./client";

// -----------------------------------------
// Get all subscriptions
// -----------------------------------------

export const getSubscriptions = async (params = {}) => {
  const response = await api.get("/subscriptions", {
    params,
  });

  return response.data;
};

// -----------------------------------------
// Get single subscription
// -----------------------------------------

export const getSubscription = async (id) => {
  const response = await api.get(
    `/subscriptions/${id}`
  );

  return response.data;
};

// -----------------------------------------
// Create subscription
// -----------------------------------------

export const createSubscription = async (data) => {
  const response = await api.post(
    "/subscriptions",
    data
  );

  return response.data;
};

// -----------------------------------------
// Update subscription
// -----------------------------------------

export const updateSubscription = async (
  id,
  data
) => {
  const response = await api.patch(
    `/subscriptions/${id}`,
    data
  );

  return response.data;
};

// -----------------------------------------
// Cancel subscription
// -----------------------------------------

export const cancelSubscription = async (
  id,
  reason
) => {
  const response = await api.patch(
    `/subscriptions/${id}/cancel`,
    {
      reason,
    }
  );

  return response.data;
};