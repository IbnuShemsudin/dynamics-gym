import axios from "axios";

const baseURL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

const refreshClient = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

let refreshPromise = null;

const AUTH_EXCLUDED_PATHS = [
  "/auth/login",
  "/auth/register",
  "/auth/refresh-token",
  "/auth/logout",
];

api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("accessToken");

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const url = originalRequest?.url || "";

    const isAuthExcluded =
      AUTH_EXCLUDED_PATHS.some((path) =>
        url.includes(path)
      );

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthExcluded &&
      localStorage.getItem("accessToken")
    ) {
      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = refreshClient
            .post("/auth/refresh-token")
            .then((res) => {
              const newToken =
                res.data?.data?.accessToken;

              if (!newToken) {
                throw new Error(
                  "No access token returned."
                );
              }

              localStorage.setItem(
                "accessToken",
                newToken
              );

              return newToken;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }

        const newAccessToken =
          await refreshPromise;

        originalRequest.headers =
          originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("user");
        localStorage.removeItem("member");
        localStorage.removeItem("memberId");

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
