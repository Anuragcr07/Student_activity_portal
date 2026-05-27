import axios from "axios";
<<<<<<< HEAD

const BASE_URL = "http://localhost:5001/api";
=======
const BASE_URL = process.env.NEXT_PUBLIC_API_URL;;
>>>>>>> 4aa8db71aa9a145cb80eecaad0225e37a803bc3d

const apiClient = axios.create({
  baseURL: BASE_URL,
});

// Automatically attach token from localStorage for all requests
apiClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export const api = {
  auth: {
    requestAccess: async (data: { name: string; email: string; year: string; rollNo: string; branch: string }) => {
      const response = await apiClient.post("/auth/request-access", data);
      return response.data;
    },
    setupPassword: async (data: { token: string | null; password: string; email?: string | null }) => {
      const response = await apiClient.post("/auth/setup-password", data);
      return response.data;
    },
    login: async (data: any) => {
      const response = await apiClient.post("/auth/login", data);
      return response.data; // Returns { token, user }
    },
    forgotPassword: async (email: string) => {
      const response = await apiClient.post("/auth/forgot-password", { email });
      return response.data;
    }
  },

  students: {
    submitOnboarding: async (data: any) => {
      const response = await apiClient.post("/students/onboarding", data);
      return response.data;
    },
    getProfile: async () => {
      const response = await apiClient.get("/students/me");
      return response.data;
    },
    getAllStudents: async (params?: string) => {
      const response = await apiClient.get(`/students?${params || ""}`);
      return response.data;
    }
  },
  content: {
    getAll: () => apiClient.get("/content/all"),
  },
  

  // Generic helpers
  post: (url: string, data: any) => apiClient.post(url, data),
  get: (url: string) => apiClient.get(url),
  patch: (url: string, data: any) => apiClient.patch(url, data),
  delete: (url: string) => apiClient.delete(url),
};