
import api from "./client";

// -----------------------------------------
// Get Payments
// -----------------------------------------

export const getPayments = async (params = {}) => {
  const response = await api.get("/payments", {
    params,
  });

  return response.data;
};

// -----------------------------------------
// Get Payment By ID
// -----------------------------------------

export const getPayment = async (id) => {
  const response = await api.get(`/payments/${id}`);

  return response.data;
};

// -----------------------------------------
// Create Payment
// -----------------------------------------

export const createPayment = async (paymentData) => {
  const response = await api.post(
    "/payments",
    paymentData
  );

  return response.data;
};

export const submitCustomerPayment = async (
  paymentData
) => {
  const response = await api.post(
    "/payments/submit",
    paymentData
  );

  return response.data;
};

export const approvePayment = async (
  id
) => {
  const response = await api.patch(
    `/payments/${id}/approve`
  );

  return response.data;
};

export const rejectPayment = async (
  id,
  reason = ""
) => {
  const response = await api.patch(
    `/payments/${id}/reject`,
    {
      reason,
    }
  );

  return response.data;
};

// -----------------------------------------
// Refund Payment
// -----------------------------------------

export const refundPayment = async (
  id,
  reason = ""
) => {
  const response = await api.patch(
    `/payments/${id}/refund`,
    {
      reason,
    }
  );

  return response.data;
};
