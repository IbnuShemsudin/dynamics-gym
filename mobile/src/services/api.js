import axios from "axios";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";

const getDefaultBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  if (Platform.OS === "android") {
    return "http://10.0.2.2:5000/api";
  }
  return "http://localhost:5000/api";
};

export const API_BASE_URL = getDefaultBaseUrl();

const TOKEN_KEY = "dynamics_access_token";

export const tokenStorage = {
  async get() {
    if (Platform.OS === "web") {
      return AsyncStorage.getItem(TOKEN_KEY);
    }
    return SecureStore.getItemAsync(TOKEN_KEY);
  },
  async set(token) {
    if (Platform.OS === "web") {
      return AsyncStorage.setItem(TOKEN_KEY, token);
    }
    return SecureStore.setItemAsync(TOKEN_KEY, token);
  },
  async remove() {
    if (Platform.OS === "web") {
      return AsyncStorage.removeItem(TOKEN_KEY);
    }
    return SecureStore.deleteItemAsync(TOKEN_KEY);
  },
};

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use(async (config) => {
  const token = await tokenStorage.get();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  login: async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    return res.data;
  },
  register: async (payload) => {
    const res = await api.post("/auth/register", payload);
    return res.data;
  },
  getMe: async () => {
    const res = await api.get("/auth/me");
    return res.data;
  },
  logout: async () => {
    const res = await api.post("/auth/logout");
    return res.data;
  },
};

export const gymService = {
  getMyDashboard: async () => {
    const res = await api.get("/my-dashboard");
    return res.data;
  },
  getPlans: async () => {
    const res = await api.get("/membership-plans");
    return res.data;
  },
};

export default api;
