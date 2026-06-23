"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    const getCookie = (name: string) => {
      if (typeof document === "undefined") return null;
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) return parts.pop()?.split(";").shift();
      return null;
    };

  
    const token = getCookie("auth_token");
    const role = getCookie("user_role");
    const onboardingComplete = getCookie("onboarding_complete");

  
    if (!token) {
      
      router.replace("/login");
    } else if (role === "ADMIN") {
      router.replace("/admin");
    } else if (onboardingComplete !== "true") {
      router.replace("/onboarding");
    } else {
   
      router.replace("/dashboard");
    }
  }, [router]);

  return (
    <div style={{ 
      height: "100vh", 
      display: "grid", 
      placeItems: "center", 
      background: "#f0f4ff",
      fontFamily: "Sora, sans-serif" 
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ 
          width: '40px', 
          height: '40px', 
          border: '3px solid #e2e8f0', 
          borderTop: '3px solid #2563eb', 
          borderRadius: '50%', 
          margin: '0 auto 16px',
          animation: 'spin 1s linear infinite'
        }}></div>
        <p style={{ color: "#64748b", fontSize: "14px", fontWeight: 600 }}>
          Synchronizing session...
        </p>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}