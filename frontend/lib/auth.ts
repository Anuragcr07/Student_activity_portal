


export function saveSession(token: string, onboardingDone: boolean, role: "student" | "admin") {
  
  localStorage.setItem("auth_token", token);
  localStorage.setItem("user_role", role);

  
  document.cookie = `auth_token=${token}; path=/; max-age=${7 * 24 * 3600}; SameSite=Lax`;
  document.cookie = `onboarding_complete=${onboardingDone}; path=/; max-age=${7 * 24 * 3600}; SameSite=Lax`;
}

export function markOnboardingComplete() {
  document.cookie = `onboarding_complete=true; path=/; max-age=${7 * 24 * 3600}; SameSite=Lax`;
}

export function clearSession() {
  localStorage.removeItem("auth_token");
  localStorage.removeItem("user_role");
  document.cookie = "auth_token=; path=/; max-age=0";
  document.cookie = "onboarding_complete=; path=/; max-age=0";
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("auth_token");
}

export function getRole(): "student" | "admin" | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("user_role") as "student" | "admin" | null;
}
