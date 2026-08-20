import api from "./api";

// -----------------------------------------
// Get Attendance
// -----------------------------------------

export const getAttendance = async (params = {}) => {
  return api.get("/attendance", {
    params,
  });
};

// -----------------------------------------
// Get Today's Attendance
// -----------------------------------------

export const getTodayAttendance = async () => {
  return api.get("/attendance/today");
};

// -----------------------------------------
// Get Attendance Statistics
// -----------------------------------------

export const getAttendanceStats = async () => {
  return api.get("/attendance/stats");
};

// -----------------------------------------
// Get Currently Inside
// -----------------------------------------

export const getCurrentlyInside = async () => {
  return api.get("/attendance/currently-inside");
};

// -----------------------------------------
// Get Member Attendance
// -----------------------------------------

export const getMemberAttendance = async (
  memberId
) => {
  return api.get(
    `/attendance/member/${memberId}`
  );
};

// -----------------------------------------
// Check In Member
// -----------------------------------------

export const checkInMember = async ({
  memberId,
  method = "reception",
  notes = "",
}) => {
  return api.post(
    "/attendance/check-in",
    {
      memberId,
      method,
      notes,
    }
  );
};

// -----------------------------------------
// Check Out Member
// -----------------------------------------

export const checkOutMember = async (
  memberId
) => {
  return api.post(
    "/attendance/check-out",
    {
      memberId,
    }
  );
};

// -----------------------------------------
// QR Check In
// -----------------------------------------

export const qrCheckIn = async (
  qrCode
) => {
  return api.post(
    "/attendance/qr-check-in",
    {
      qrCode,
    }
  );
};