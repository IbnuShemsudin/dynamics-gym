import api from "./api";

/*
|--------------------------------------------------------------------------
| GET CURRENT USER PROFILE
|--------------------------------------------------------------------------
*/

export const getProfile = async () => {
  const response = await api.get("/users/profile");

  return response.data;
};

/*
|--------------------------------------------------------------------------
| CHANGE PASSWORD
|--------------------------------------------------------------------------
*/

export const changePassword = async ({
  currentPassword,
  newPassword,
}) => {
  const response = await api.patch(
    "/auth/change-password",
    {
      currentPassword,
      newPassword,
    }
  );

  return response.data;
};

export const updateProfileSettings = async ({
  firstName,
  lastName,
  phone,
  notificationPreferences,
  appearance,
}) => {
  const response = await api.patch(
    "/users/profile",
    {
      firstName,
      lastName,
      phone,
      notificationPreferences,
      appearance,
    }
  );

  return response.data;
};

/*
|--------------------------------------------------------------------------
| LOGOUT
|--------------------------------------------------------------------------
*/

export const logoutUser = async () => {
  const response = await api.post("/auth/logout");

  return response.data;
};