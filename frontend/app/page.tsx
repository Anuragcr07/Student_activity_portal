import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export default async function RootPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  const onboardingComplete = cookieStore.get("onboarding_complete")?.value;

  if (!token) redirect("/login");
  if (!onboardingComplete) redirect("/onboarding");
  redirect("/dashboard");
}
