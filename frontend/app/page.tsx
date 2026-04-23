import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export default async function RootPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  const role = cookieStore.get("user_role")?.value;

  // 1. If no token exists, always go to login
  if (!token) {
    redirect("/login");
  }

  // 2. If user is an Admin, go to Admin panel
  if (role === "ADMIN") {
    redirect("/admin");
  }

  // 3. If user is a Student, go to Dashboard
  // The Dashboard or Middleware will handle if they need to go to Onboarding
  redirect("/dashboard");
}