import axios from "axios";

const BASE_URL = "http://localhost:5000/api";

export const api = {
  // Authentication methods
  auth: {
    // 1. Sends the Name, Email, etc. to the backend to generate a link
    sendMagicLink: async (data: { name: string; email: string; branch: string; rollNo: string }) => {
      const response = await axios.post(`${BASE_URL}/auth/magic-link`, data);
      return response.data;
    },

    // 2. Verifies the token when the student clicks the email link
    verifyMagicToken: async (token: string) => {
      const response = await axios.get(`${BASE_URL}/auth/verify?token=${token}`);
      return response.data; // Should return { token, isProfileComplete }
    },
  },

  // Student methods
  students: {
    submitOnboarding: async (data: any) => {
      const token = localStorage.getItem("token");
      const response = await axios.post(`${BASE_URL}/students/onboarding`, data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    },
    
    // To fetch student data for the dashboard
    getProfile: async () => {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${BASE_URL}/students/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    }
  },
};