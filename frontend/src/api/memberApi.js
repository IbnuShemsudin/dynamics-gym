import api from "./client";

// -----------------------------------------
// Get all members
// -----------------------------------------

export const getMembers = async (params = {}) => {
  const response = await api.get("/members", {
    params,
  });

  return response.data;
};

// -----------------------------------------
// Get single member
// -----------------------------------------

export const getMember = async (id) => {
  const response = await api.get(
    `/members/${id}`
  );

  return response.data;
};

// -----------------------------------------
// Create member
// -----------------------------------------

export const createMember = async (data) => {
  const response = await api.post(
    "/members",
    data
  );

  return response.data;
};

// -----------------------------------------
// Update member
// -----------------------------------------

export const updateMember = async (
  id,
  data
) => {
  const response = await api.patch(
    `/members/${id}`,
    data
  );

  return response.data;
};

// -----------------------------------------
// Archive member
// -----------------------------------------

export const archiveMember = async (id) => {
  const response = await api.delete(
    `/members/${id}`
  );

  return response.data;
};