import api from "./api";

// -----------------------------------------
// Get assignments
// -----------------------------------------

export const getAssignments = async (params = {}) => {
  const response = await api.get(
    "/trainer-assignments",
    {
      params,
    }
  );

  return response.data;
};

// -----------------------------------------
// Get member's active trainer
// -----------------------------------------

export const getMemberTrainer = async (memberId) => {
  if (!memberId) {
    throw new Error("Member ID is required.");
  }

  const response = await api.get(
    `/trainer-assignments/member/${memberId}`
  );

  return response.data;
};

// -----------------------------------------
// Assign trainer
// -----------------------------------------

export const assignTrainer = async (data) => {
  if (!data) {
    throw new Error("Assignment data is required.");
  }

  const response = await api.post(
    "/trainer-assignments",
    data
  );

  return response.data;
};

// -----------------------------------------
// Complete assignment
// -----------------------------------------

export const completeAssignment = async (
  assignmentId
) => {
  if (!assignmentId) {
    throw new Error(
      "Assignment ID is required."
    );
  }

  const response = await api.patch(
    `/trainer-assignments/${assignmentId}/complete`
  );

  return response.data;
};