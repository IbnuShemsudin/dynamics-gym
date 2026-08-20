import api from "./api";

// -----------------------------------------
// Get training sessions
// -----------------------------------------

export const getTrainingSessions = async (params = {}) => {
  const response = await api.get("/training-sessions", {
    params,
  });

  return response.data;
};

// -----------------------------------------
// Get single training session
// -----------------------------------------

export const getTrainingSession = async (sessionId) => {
  if (!sessionId) {
    throw new Error("Session ID is required.");
  }

  const response = await api.get(
    `/training-sessions/${sessionId}`
  );

  return response.data;
};

// -----------------------------------------
// Create training session
// -----------------------------------------

export const createTrainingSession = async (sessionData) => {
  if (!sessionData) {
    throw new Error("Session data is required.");
  }

  const response = await api.post(
    "/training-sessions",
    sessionData
  );

  return response.data;
};

// -----------------------------------------
// Update training session
// -----------------------------------------

export const updateTrainingSession = async (
  sessionId,
  sessionData
) => {
  if (!sessionId) {
    throw new Error("Session ID is required.");
  }

  const response = await api.put(
    `/training-sessions/${sessionId}`,
    sessionData
  );

  return response.data;
};

// -----------------------------------------
// Complete training session
// -----------------------------------------

export const completeTrainingSession = async (
  sessionId,
  trainerFeedback = ""
) => {
  if (!sessionId) {
    throw new Error("Session ID is required.");
  }

  const response = await api.patch(
    `/training-sessions/${sessionId}/complete`,
    {
      trainerFeedback,
    }
  );

  return response.data;
};