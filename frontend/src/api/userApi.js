import api from "./api";

/*
|--------------------------------------------------------------------------
| GET CURRENT USER PROFILE
|--------------------------------------------------------------------------
| Backend:
| GET /api/users/profile
*/

export const getProfile = async () => {
  const response = await api.get("/users/profile");

  return response.data;
};

/*
|--------------------------------------------------------------------------
| CHANGE PASSWORD
|--------------------------------------------------------------------------
| Backend:
| PATCH /api/auth/change-password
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

/*
|--------------------------------------------------------------------------
| LOGOUT
|--------------------------------------------------------------------------
| Backend:
| POST /api/auth/logout
*/

export const logoutUser = async () => {
  const response = await api.post(
    "/auth/logout"
  );

  return response.data;
};