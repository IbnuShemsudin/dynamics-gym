import api from "./client";

// -----------------------------------------
// Main Admin Dashboard
// -----------------------------------------

export const getDashboard = async () => {
  const response = await api.get("/dashboard");
  return response.data;
};

// -----------------------------------------
// Recent activity
// -----------------------------------------

export const getRecentActivity = async (limit = 20) => {
  const response = await api.get(
    `/analytics/activity?limit=${limit}`
  );

  return response.data;
};

// -----------------------------------------
// Expiring memberships
// -----------------------------------------

export const getExpiringMemberships = async () => {
  const response = await api.get(
    "/analytics/memberships/expiring"
  );

  return response.data;
};

// -----------------------------------------
// Expired memberships
// -----------------------------------------

export const getExpiredMemberships = async () => {
  const response = await api.get(
    "/analytics/memberships/expired"
  );

  return response.data;
};