import axios from "axios";

const BASE_URL = "https://student-activity-portal-7.onrender.com/api";

const apiClient = axios.create({
  baseURL: BASE_URL,
});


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
      return response.data; 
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
 getAll: async () => {
      const response = await apiClient.get("/content/all");
      return response.data; 
   }
   },
    upload: {
    
    certificate: async (formData: FormData) => {
      const response = await apiClient.post("/upload/certificate", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      return response.data; 
    }
  },

  
  post: (url: string, data: any) => apiClient.post(url, data),
  get: (url: string) => apiClient.get(url),
  patch: (url: string, data: any) => apiClient.patch(url, data),
  delete: (url: string) => apiClient.delete(url),
};