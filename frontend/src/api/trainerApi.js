
import api from "./api";

// -----------------------------------------
// Get all trainers
// -----------------------------------------

export const getTrainers = async (params = {}) => {
  const response = await api.get("/trainers", {
    params,
  });

  return response.data;
};

// -----------------------------------------
// Get single trainer
// -----------------------------------------

export const getTrainer = async (trainerId) => {
  if (!trainerId) {
    throw new Error("Trainer ID is required.");
  }

  const response = await api.get(
    `/trainers/${trainerId}`
  );

  return response.data;
};

// -----------------------------------------
// Create trainer
// -----------------------------------------

export const createTrainer = async (trainerData) => {
  if (!trainerData) {
    throw new Error("Trainer data is required.");
  }

  const response = await api.post(
    "/trainers",
    trainerData
  );

  return response.data;
};

// -----------------------------------------
// Update trainer
// -----------------------------------------

export const updateTrainer = async (
  trainerId,
  trainerData
) => {
  if (!trainerId) {
    throw new Error("Trainer ID is required.");
  }

  if (!trainerData) {
    throw new Error("Trainer data is required.");
  }

  const response = await api.put(
    `/trainers/${trainerId}`,
    trainerData
  );

  return response.data;
};

// -----------------------------------------
// Delete trainer
// -----------------------------------------

export const deleteTrainer = async (trainerId) => {
  if (!trainerId) {
    throw new Error("Trainer ID is required.");
  }

  const response = await api.delete(
    `/trainers/${trainerId}`
  );

  return response.data;
};

// -----------------------------------------
// Update trainer schedule
// -----------------------------------------

export const updateTrainerSchedule = async (
  trainerId,
  schedule
) => {
  if (!trainerId) {
    throw new Error("Trainer ID is required.");
  }

  if (!Array.isArray(schedule)) {
    throw new Error(
      "Schedule must be an array."
    );
  }

  const response = await api.put(
    `/trainers/${trainerId}/schedule`,
    {
      schedule,
    }
  );

  return response.data;
};

// -----------------------------------------
// Get trainer dashboard
// -----------------------------------------

export const getTrainerDashboard = async (
  trainerId
) => {
  if (!trainerId) {
    throw new Error("Trainer ID is required.");
  }

  const response = await api.get(
    `/trainers/${trainerId}/dashboard`
  );

  return response.data;
};

