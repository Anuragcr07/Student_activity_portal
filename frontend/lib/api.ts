const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("auth_token");
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error || "Request failed");
  }
  return res.json();
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const api = {
  auth: {
    sendMagicLink: (email: string) =>
      apiFetch("/auth/send-magic-link", { method: "POST", body: JSON.stringify({ email }) }),

    verifyMagicToken: (token: string) =>
      apiFetch<{ token: string; student: Student }>("/auth/verify-magic-token", {
        method: "POST",
        body: JSON.stringify({ token }),
      }),

    adminLogin: (email: string, password: string) =>
      apiFetch<{ token: string; admin: Admin }>("/auth/admin/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
  },

  // ── Students ───────────────────────────────────────────────────────────────
  students: {
    getAll: (params?: Record<string, string>) => {
      const qs = params ? "?" + new URLSearchParams(params).toString() : "";
      return apiFetch<Student[]>(`/students${qs}`);
    },
    getOne: (id: string) => apiFetch<Student>(`/students/${id}`),
    bulkCreate: (students: Pick<Student, "name" | "email" | "class">[]) =>
      apiFetch<{ created: number }>("/students/bulk", {
        method: "POST",
        body: JSON.stringify({ students }),
      }),
    submitOnboarding: (data: OnboardingPayload) =>
      apiFetch("/students/onboarding", { method: "POST", body: JSON.stringify(data) }),
  },

  // ── Content (dashboard sections managed by admin) ──────────────────────────
  content: {
    getPublic: (type?: string) => {
      const qs = type ? `?type=${type}` : "";
      return apiFetch<DashboardContent[]>(`/content${qs}`);
    },
    getAll: () => apiFetch<DashboardContent[]>("/content/all"),
    create: (data: Partial<DashboardContent>) =>
      apiFetch<DashboardContent>("/content", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: Partial<DashboardContent>) =>
      apiFetch<DashboardContent>(`/content/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    delete: (id: string) => apiFetch(`/content/${id}`, { method: "DELETE" }),
    toggle: (id: string) => apiFetch(`/content/${id}/toggle`, { method: "PATCH" }),
  },

  // ── Reports ────────────────────────────────────────────────────────────────
  reports: {
    generate: async (title: string, filters: ReportFilters) => {
      const token = getToken();
      const res = await fetch(`${BASE}/reports/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ title, filters }),
      });
      if (!res.ok) throw new Error("Report generation failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${title.replace(/\s+/g, "_")}.docx`;
      a.click();
      URL.revokeObjectURL(url);
    },
  },

  // ── Chatbot ────────────────────────────────────────────────────────────────
  chatbot: {
    send: (message: string, history: ChatMessage[]) =>
      apiFetch<{ reply: string }>("/chatbot", {
        method: "POST",
        body: JSON.stringify({ message, history }),
      }),
  },
};

// ── Types ─────────────────────────────────────────────────────────────────────
export interface Student {
  id: string;
  name: string;
  email: string;
  class: string;
  rollNo?: string;
  phone?: string;
  onboardingDone: boolean;
  professional?: Professional;
  achievements?: Achievement[];
  certifications?: Certification[];
  techEvents?: TechEvent[];
  nonTechEvents?: NonTechEvent[];
  organizedEvents?: OrganizedEvent[];
}

export interface Admin {
  id: string;
  name: string;
  email: string;
}

export interface Professional {
  cgpa?: number;
  skills?: string[];
  linkedin?: string;
  github?: string;
  portfolio?: string;
  resumeUrl?: string;
}

export interface Achievement { id: string; title: string; description?: string; date?: string; }
export interface Certification { id: string; name: string; issuer?: string; issueDate?: string; }
export interface TechEvent { id: string; eventName: string; role?: string; position?: string; }
export interface NonTechEvent { id: string; eventName: string; category?: string; role?: string; }
export interface OrganizedEvent { id: string; eventName: string; role?: string; participants?: number; }

export interface DashboardContent {
  id: string;
  type: "SEMINAR" | "WEBINAR" | "HACKATHON" | "PLACEMENT" | "FACULTY" | "ANNOUNCEMENT";
  title: string;
  subtitle?: string;
  body?: string;
  imageUrl?: string;
  date?: string;
  tags: string[];
  visible: boolean;
}

export interface OnboardingPayload {
  personal: { phone?: string; rollNo?: string };
  professional: Professional;
  achievements: Omit<Achievement, "id">[];
  certifications: Omit<Certification, "id">[];
  techEvents: Omit<TechEvent, "id">[];
  nonTechEvents: Omit<NonTechEvent, "id">[];
  organizedEvents: Omit<OrganizedEvent, "id">[];
}

export interface ReportFilters {
  cgpaMin?: number;
  class?: string;
  hackathonWinner?: boolean;
  hasAchievement?: boolean;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}
