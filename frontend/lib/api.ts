// src/lib/api.ts
import axios from "axios";

const BASE_URL = "http://localhost:5000/api";

// Helper to get token from cookies or localStorage
const getAuthHeader = () => {
  const token = localStorage.getItem("token"); // Or however you store your JWT
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const api = {
  students: {
    submitOnboarding: async (data: any) => {
      const response = await axios.post(`${BASE_URL}/students/onboarding`, data, {
        headers: getAuthHeader(),
      });
      return response.data;
    },
  },
};