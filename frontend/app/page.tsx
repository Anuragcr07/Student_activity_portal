import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export default async function RootPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  const role = cookieStore.get("user_role")?.value;

  
  if (!token) {
    redirect("/login");
  }

  
  if (role === "ADMIN") {
    redirect("/admin");
  }

  
  
  redirect("/dashboard");
}